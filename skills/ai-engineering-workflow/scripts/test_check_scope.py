"""Regression cases for the read-only Git scope checker."""

import copy
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

from check_scope import capture_baseline, check


def git(repo: Path, *args: str) -> str:
    result = subprocess.run(["git", "-C", str(repo), *args], check=True, capture_output=True, text=True)
    return result.stdout.strip()


class ScopeCheckTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.repo = Path(self.temp.name) / "repo"
        self.repo.mkdir()
        git(self.repo, "init", "-q")
        (self.repo / "app").mkdir()
        (self.repo / "app/main.py").write_text("one\n", encoding="utf-8")
        (self.repo / "outside").mkdir()
        (self.repo / "outside/original.txt").write_text("original\n" * 20, encoding="utf-8")
        git(self.repo, "add", ".")
        # A tree is enough to test diffs; do not create commits even in fixtures.
        self.base = git(self.repo, "write-tree")

    def tearDown(self):
        self.temp.cleanup()

    def check(self, owned=None, ignored=None, baseline=None):
        return check(self.repo, owned or ["app"], ignored or [], self.base, baseline)

    def baseline(self):
        return capture_baseline(self.repo, self.base)

    def test_owned_directory_passes_tracked_and_untracked_changes(self):
        (self.repo / "app/main.py").write_text("two\n", encoding="utf-8")
        (self.repo / "app/new.py").write_text("three\n", encoding="utf-8")
        result = self.check()
        self.assertTrue(result["ok"])
        self.assertEqual(result["out_of_scope"], [])

    def test_out_of_scope_file_fails(self):
        (self.repo / "README.md").write_text("outside\n", encoding="utf-8")
        result = self.check()
        self.assertFalse(result["ok"])
        self.assertEqual(result["out_of_scope"], ["README.md"])

    def test_rename_reports_source_and_destination(self):
        (self.repo / "outside/original.txt").rename(self.repo / "app/moved.txt")
        git(self.repo, "add", "-A")
        result = self.check()
        self.assertEqual(result["changed_files"], ["app/moved.txt", "outside/original.txt"])
        self.assertEqual(result["out_of_scope"], ["outside/original.txt"])

    def test_ignore_requires_pre_task_baseline(self):
        with self.assertRaisesRegex(ValueError, "requires a baseline"):
            self.check(ignored=["README.md"])

    def test_unchanged_preexisting_dirty_file_can_be_ignored(self):
        (self.repo / "README.md").write_text("preexisting content\n", encoding="utf-8")
        baseline = self.baseline()
        self.assertNotIn("preexisting content", json.dumps(baseline))
        result = self.check(ignored=["README.md"], baseline=baseline)
        self.assertTrue(result["ok"])
        self.assertEqual(result["ignored_files"], ["README.md"])

    def test_new_edit_to_preexisting_dirty_file_is_not_ignored(self):
        path = self.repo / "README.md"
        path.write_text("preexisting\n", encoding="utf-8")
        baseline = self.baseline()
        path.write_text("new task edit\n", encoding="utf-8")
        result = self.check(ignored=["README.md"], baseline=baseline)
        self.assertEqual(result["out_of_scope"], ["README.md"])
        self.assertEqual(result["ignored_files"], [])

    def test_directory_ignore_does_not_hide_new_file(self):
        (self.repo / "outside/old.txt").write_text("preexisting\n", encoding="utf-8")
        baseline = self.baseline()
        (self.repo / "outside/new.txt").write_text("new task file\n", encoding="utf-8")
        result = self.check(ignored=["outside"], baseline=baseline)
        self.assertEqual(result["ignored_files"], ["outside/old.txt"])
        self.assertEqual(result["out_of_scope"], ["outside/new.txt"])

    def test_deleted_preexisting_untracked_file_is_detected(self):
        path = self.repo / "README.md"
        path.write_text("preexisting\n", encoding="utf-8")
        baseline = self.baseline()
        path.unlink()
        result = self.check(ignored=["README.md"], baseline=baseline)
        self.assertEqual(result["out_of_scope"], ["README.md"])

    def test_dirty_tracked_file_restored_to_base_is_detected(self):
        path = self.repo / "outside/original.txt"
        original = path.read_text()
        path.write_text("preexisting edits\n", encoding="utf-8")
        baseline = self.baseline()
        path.write_text(original, encoding="utf-8")
        result = self.check(ignored=["outside"], baseline=baseline)
        self.assertEqual(result["out_of_scope"], ["outside/original.txt"])

    def test_staged_change_is_detected_when_worktree_matches_base(self):
        path = self.repo / "outside/original.txt"
        original = path.read_text()
        path.write_text("staged\n", encoding="utf-8")
        git(self.repo, "add", "outside/original.txt")
        path.write_text(original, encoding="utf-8")
        self.assertEqual(self.check()["out_of_scope"], ["outside/original.txt"])

    def test_staging_preexisting_file_changes_its_fingerprint(self):
        path = self.repo / "outside/original.txt"
        path.write_text("preexisting\n", encoding="utf-8")
        baseline = self.baseline()
        git(self.repo, "add", "outside/original.txt")
        result = self.check(ignored=["outside"], baseline=baseline)
        self.assertEqual(result["out_of_scope"], ["outside/original.txt"])

    def test_execute_bit_change_is_not_ignored(self):
        path = self.repo / "outside/original.txt"
        path.write_text("preexisting\n", encoding="utf-8")
        path.chmod(0o644)
        baseline = self.baseline()
        path.chmod(0o755)
        result = self.check(ignored=["outside"], baseline=baseline)
        self.assertEqual(result["out_of_scope"], ["outside/original.txt"])

    def test_file_type_change_is_not_ignored(self):
        path = self.repo / "README.md"
        path.write_text("preexisting\n", encoding="utf-8")
        baseline = self.baseline()
        path.unlink()
        path.symlink_to("missing-target")
        result = self.check(ignored=["README.md"], baseline=baseline)
        self.assertEqual(result["out_of_scope"], ["README.md"])

    def test_unchanged_symlink_can_be_ignored_without_reading_target(self):
        (self.repo / "README.md").symlink_to("missing-target")
        result = self.check(ignored=["README.md"], baseline=self.baseline())
        self.assertTrue(result["ok"])

    def test_root_owned_rule_matches_all_files(self):
        (self.repo / "README.md").write_text("inside\n", encoding="utf-8")
        self.assertTrue(self.check(owned=["."])["ok"])

    def test_unicode_and_newline_path_is_not_split_or_quoted(self):
        path = self.repo / "docs" / "说明\n换行.md"
        path.parent.mkdir()
        path.write_text("unicode\n", encoding="utf-8")
        self.assertEqual(self.check()["out_of_scope"], ["docs/说明\n换行.md"])

    def test_wrong_repository_or_base_is_rejected(self):
        baseline = self.baseline()
        for field, value in [("repo", "/another/repository"), ("base_oid", "0" * 40)]:
            with self.subTest(field=field):
                changed = copy.deepcopy(baseline)
                changed[field] = value
                with self.assertRaisesRegex(ValueError, "does not match"):
                    self.check(baseline=changed)

    def test_invalid_snapshot_path_is_rejected(self):
        baseline = self.baseline()
        baseline["files"]["../escape"] = {"worktree": {"kind": "missing"}, "index": []}
        with self.assertRaisesRegex(ValueError, "stay inside"):
            self.check(baseline=baseline)

    def test_cli_capture_and_check_round_trip(self):
        path = self.repo / "README.md"
        path.write_text("preexisting\n", encoding="utf-8")
        script = str(Path(__file__).with_name("check_scope.py"))
        command = [sys.executable, "-B", script, str(self.repo), "--base", self.base]
        captured = subprocess.run([*command, "--capture-baseline"], check=True, capture_output=True, text=True)
        baseline_file = Path(self.temp.name) / "before.json"
        baseline_file.write_text(captured.stdout, encoding="utf-8")
        checking = [*command, "--owned", "app", "--ignore", "README.md", "--baseline", str(baseline_file)]
        passed = subprocess.run(checking, capture_output=True, text=True)
        self.assertEqual(passed.returncode, 0, passed.stderr)
        self.assertTrue(json.loads(passed.stdout)["ok"])
        path.write_text("changed during task\n", encoding="utf-8")
        failed = subprocess.run(checking, capture_output=True, text=True)
        self.assertEqual(failed.returncode, 1, failed.stderr)
        self.assertEqual(json.loads(failed.stdout)["out_of_scope"], ["README.md"])


if __name__ == "__main__":
    unittest.main()
