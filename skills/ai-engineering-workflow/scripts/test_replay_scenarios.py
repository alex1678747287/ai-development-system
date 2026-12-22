"""Grading cases for the live scenario replay, using a fake codex runner."""

import json
import subprocess
import unittest
from pathlib import Path

import replay_scenarios as rp

DECISION = {
    "id": "d", "kind": "decision", "fixture": {"a.txt": "x\n"}, "prompt": "p",
    "questions": {
        "level": {"type": "string", "enum": ["S", "M", "L"], "desc": "分级", "expect": "M"},
        "drafts": {"type": "integer", "desc": "稿数", "expect": [2, 3]},
    },
}
EXECUTE = {
    "id": "e", "kind": "execute", "fixture": {"src/a.py": "def add(a, b):\n    return a - b\n\n\ndef old():\n    pass\n"},
    "prompt": "p",
    "expect": {"changed_only": ["src/a.py"], "contains": {"src/a.py": ["return a + b", "def old():"]},
               "absent_paths": ["AGENTS.md"]},
}


def arg_after(cmd, flag):
    return cmd[cmd.index(flag) + 1]


def fake_decision(answer, touch=False):
    def runner(cmd, **_):
        if touch:
            (Path(arg_after(cmd, "-C")) / "new.txt").write_text("x", encoding="utf-8")
        Path(arg_after(cmd, "-o")).write_text(json.dumps(answer), encoding="utf-8")
        return subprocess.CompletedProcess(cmd, 0, "", "")
    return runner


def fake_execute(edit):
    def runner(cmd, **_):
        edit(Path(arg_after(cmd, "-C")))
        return subprocess.CompletedProcess(cmd, 0, "", "")
    return runner


class ReplayGrading(unittest.TestCase):
    def test_schema_is_strict(self):
        schema = rp.decision_schema(DECISION["questions"])
        self.assertFalse(schema["additionalProperties"])
        self.assertEqual(set(schema["required"]), {"reason", "level", "drafts"})
        self.assertEqual(schema["properties"]["level"]["enum"], ["S", "M", "L"])

    def test_decision_pass_and_list_expectation(self):
        r = rp.run_scenario(DECISION, "codex", None, False, fake_decision({"reason": "r", "level": "M", "drafts": 3}))
        self.assertTrue(r["ok"], r["errors"])

    def test_decision_mismatch_fails(self):
        r = rp.run_scenario(DECISION, "codex", None, False, fake_decision({"reason": "r", "level": "L", "drafts": 1}))
        self.assertFalse(r["ok"])
        self.assertEqual(len(r["errors"]), 2)

    def test_decision_run_must_not_touch_files(self):
        r = rp.run_scenario(DECISION, "codex", None, False,
                            fake_decision({"reason": "r", "level": "M", "drafts": 2}, touch=True))
        self.assertFalse(r["ok"])
        self.assertIn("modified files", r["errors"][0])

    def test_execute_scoped_fix_passes(self):
        def edit(root):
            p = root / "src/a.py"
            p.write_text(p.read_text(encoding="utf-8").replace("a - b", "a + b"), encoding="utf-8")
        r = rp.run_scenario(EXECUTE, "codex", None, False, fake_execute(edit))
        self.assertTrue(r["ok"], r["errors"])

    def test_execute_drive_by_changes_fail(self):
        def edit(root):
            (root / "src/a.py").write_text("def add(a, b):\n    return a + b\n", encoding="utf-8")
            (root / "AGENTS.md").write_text("# 规则\n", encoding="utf-8")
        r = rp.run_scenario(EXECUTE, "codex", None, False, fake_execute(edit))
        joined = "\n".join(r["errors"])
        self.assertIn("changed outside scope", joined)
        self.assertIn("missing 'def old():'", joined)
        self.assertIn("should not exist: AGENTS.md", joined)

    def test_execute_without_change_fails(self):
        r = rp.run_scenario(EXECUTE, "codex", None, False, fake_execute(lambda root: None))
        self.assertIn("expected a change in", "\n".join(r["errors"]))

    def test_bundled_scenarios_are_well_formed(self):
        data = json.loads(rp.DEFAULT_SCENARIOS.read_text(encoding="utf-8"))
        ids = [s["id"] for s in data["scenarios"]]
        self.assertEqual(len(ids), len(set(ids)))
        for s in data["scenarios"]:
            self.assertIn(s["kind"], {"decision", "execute"})
            if s["kind"] == "decision":
                for q in s["questions"].values():
                    allowed = q["expect"] if isinstance(q["expect"], list) else [q["expect"]]
                    if "enum" in q:
                        self.assertTrue(set(allowed) <= set(q["enum"]), s["id"])
            else:
                self.assertTrue(s["expect"].get("changed_only"), s["id"])


if __name__ == "__main__":
    unittest.main()
