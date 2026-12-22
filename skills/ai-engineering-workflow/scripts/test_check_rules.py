"""Regression cases for the cross-host rule health check."""

import contextlib
import io
import os
import tempfile
import unittest
from pathlib import Path

import check_rules

FM_CLAUDE = '---\npaths:\n  - "**/*.tsx"\n---\n'
FM_AGY = '---\ntrigger: glob\nglobs: "**/*.tsx"\n---\n'
BODY = "\n# 客户可见前端\n\n- 规则正文\n"


class RuleHealthChecks(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.home = Path(tmp.name)
        h = self.home
        self.write(".agents/AGENTS.md", "# 全局规则\n")
        self.write(".agents/rules/memory-guardrails.md", "# 记忆\n")
        self.write(".claude/CLAUDE.md", "@AGENTS.md\n\n## Claude Code 专属差异\n")
        self.write(".dsh/AGENTS.md", "# DSH 专属差异\n")
        rules = ".gemini/config/plugins/migrated-settings/rules"
        for link, target in [
            (".codex/AGENTS.md", ".agents/AGENTS.md"),
            (".claude/AGENTS.md", ".agents/AGENTS.md"),
            (f"{rules}/AGENTS.md", ".agents/AGENTS.md"),
            (".claude/rules/memory-guardrails.md", ".agents/rules/memory-guardrails.md"),
            (f"{rules}/memory-guardrails.md", ".agents/rules/memory-guardrails.md"),
        ]:
            self.link(link, h / target)
        self.write(".claude/rules/frontend-product.md", FM_CLAUDE + BODY)
        self.write(f"{rules}/frontend-product.md", FM_AGY + BODY)
        (h / ".gemini/config/skills").mkdir(parents=True)
        for skill in check_rules.REQUIRED_SKILLS:
            self.write(f".agents/skills/{skill}/SKILL.md", f"---\nname: {skill}\n---\n")
            self.link(f".claude/skills/{skill}", h / f".agents/skills/{skill}")
        self.write(".agents/skills/ai-engineering-workflow/references/a.md", "[b](b.md)\n")
        self.write(".agents/skills/ai-engineering-workflow/references/b.md", "```\n[示意](missing.md)\n```\n")

    def write(self, rel, text):
        path = self.home / rel
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, encoding="utf-8")

    def link(self, rel, target):
        path = self.home / rel
        path.parent.mkdir(parents=True, exist_ok=True)
        path.symlink_to(target)

    def run_check(self, *extra):
        with contextlib.redirect_stdout(io.StringIO()) as out:
            code = check_rules.main(["--home", str(self.home), *extra])
        return code, out.getvalue()

    def test_consistent_setup_passes(self):
        code, out = self.run_check()
        self.assertEqual(code, 0, out)

    def test_host_not_linked_to_shared_rules_fails(self):
        (self.home / ".codex/AGENTS.md").unlink()
        self.write(".codex/AGENTS.md", "# 一份独立副本\n")
        code, out = self.run_check()
        self.assertEqual(code, 1)
        self.assertIn("codex", out)

    def test_claude_md_without_import_fails(self):
        self.write(".claude/CLAUDE.md", "# 没有导入\n")
        self.assertEqual(self.run_check()[0], 1)

    def test_dsh_missing_home_rules_fails(self):
        (self.home / ".dsh/AGENTS.md").unlink()
        code, out = self.run_check()
        self.assertEqual(code, 1)
        self.assertIn("dsh: missing", out)

    def test_dsh_reverse_preset_hiding_default_roots_fails(self):
        self.write(
            ".dsh/local-plugins/dsh-reverse-mode/cordis.patch.yml",
            "- id: skill-filesystem\n  config:\n    includeDefaultRoots: false\n",
        )
        code, out = self.run_check()
        self.assertEqual(code, 1)
        self.assertIn("dsh-reverse-mode", out)

    def test_agents_over_budget_fails(self):
        self.write(".agents/AGENTS.md", "规" * 2000)
        code, out = self.run_check("--max-agents-bytes", "4096")
        self.assertEqual(code, 1)
        self.assertIn("budget", out)

    def test_workflow_entry_over_budget_fails(self):
        self.write(".agents/skills/ai-engineering-workflow/SKILL.md", "x" * 8000)
        code, out = self.run_check()
        self.assertEqual(code, 1)
        self.assertIn("SKILL.md is 8000 bytes", out)

    def test_frontend_bodies_must_match(self):
        self.write(".claude/rules/frontend-product.md", FM_CLAUDE + BODY + "- 只改了一份\n")
        code, out = self.run_check()
        self.assertEqual(code, 1)
        self.assertIn("frontend rule bodies differ", out)

    def test_bak_inside_skill_dir_fails(self):
        self.write(".agents/skills/grilling/SKILL.md.bak-20261025d", "old\n")
        code, out = self.run_check()
        self.assertEqual(code, 1)
        self.assertIn("SKILL.md.bak-20261025d", out)

    def test_skill_missing_for_one_host_fails(self):
        os.unlink(self.home / ".claude/skills/ui-check")
        code, out = self.run_check()
        self.assertEqual(code, 1)
        self.assertIn("claude: skill 'ui-check' not found", out)

    def test_diverging_skill_copies_fail(self):
        os.unlink(self.home / ".claude/skills/ui-check")
        self.write(".claude/skills/ui-check/SKILL.md", "---\nname: ui-check\n---\n独立副本\n")
        code, out = self.run_check()
        self.assertEqual(code, 1)
        self.assertIn("diverging copies", out)

    def test_broken_and_cross_skill_links_fail(self):
        self.write(".agents/skills/ai-engineering-workflow/SKILL.md",
                   "[缺失](references/none.md)\n[跨技能](../ui-check/SKILL.md)\n")
        code, out = self.run_check()
        self.assertEqual(code, 1)
        self.assertIn("broken link references/none.md", out)
        self.assertIn("refer to other skills by name", out)


if __name__ == "__main__":
    unittest.main()
