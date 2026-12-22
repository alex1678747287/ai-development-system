"""Regression cases for the skill's read-only documentation checker."""

import hashlib
import tempfile
import unittest
from pathlib import Path

from check_aidoc import REQUIRED, check


class DocumentationChecks(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name) / "project"
        self.root.mkdir()
        for name in REQUIRED:
            path = self.root / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text("# Fixture document\n", encoding="utf-8")
        self.write("AGENTS.md", "# Rules\n[Context](aiDoc/README.md)\n")
        self.index = "# Context\n" + "\n".join(
            f"[Guide]({name.removeprefix('aiDoc/')})" for name in REQUIRED[2:]
        )
        self.write("aiDoc/README.md", self.index)

    def write(self, name, text):
        path = self.root / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, encoding="utf-8")

    def codes(self):
        return {item["code"] for item in check(self.root)["issues"]}

    def snapshot(self):
        return {
            str(path.relative_to(self.root)): hashlib.sha256(path.read_bytes()).hexdigest()
            for path in self.root.rglob("*") if path.is_file()
        }

    def test_valid_and_repeatable_without_writes(self):
        before = self.snapshot()
        first = check(self.root)
        self.assertTrue(first["ok"], first)
        self.assertEqual(first, check(self.root))
        self.assertEqual(before, self.snapshot())

    def test_missing_required_document(self):
        (self.root / REQUIRED[-1]).unlink()
        self.assertIn("missing_or_symlinked_required_file", self.codes())
        self.assertIn("missing_link_target", self.codes())

    def test_existing_but_unreachable_document(self):
        self.write("aiDoc/README.md", self.index.replace("[Guide](memory/README.md)", ""))
        self.assertIn("not_reachable_from_agents", self.codes())

    def test_broken_local_link(self):
        self.write("aiDoc/README.md", self.index + "\n[Missing](modules/missing.md)")
        self.assertIn("missing_link_target", self.codes())

    def test_absolute_local_link_is_not_repository_relative(self):
        self.write("aiDoc/README.md", self.index + "\n[Rules](/AGENTS.md)")
        self.assertIn("absolute_local_link", self.codes())

    def test_missing_source_with_line_number_is_local(self):
        self.write("aiDoc/README.md", self.index + "\n[Source](missing.py:12#details)")
        result = check(self.root)
        self.assertIn("missing_link_target", {i["code"] for i in result["issues"]})
        self.assertEqual(result["external_links_skipped"], 0)

    def test_existing_docs_can_bridge_navigation(self):
        self.write("AGENTS.md", "# Rules\n[Existing guide](docs/development.md)\n")
        self.write("docs/development.md", "# Development\n[Context](../aiDoc/README.md)\n")
        result = check(self.root)
        self.assertTrue(result["ok"], result)
        self.write("docs/development.md", "# Development\n[Broken](missing.md)\n")
        self.assertIn("missing_link_target", self.codes())
        self.assertIn("not_reachable_from_agents", self.codes())

    def test_linked_docs_cycle_is_read_once_without_writes(self):
        self.write("aiDoc/README.md", self.index + "\n[Guide](../docs/guide.md)")
        self.write("docs/guide.md", "# Guide\n[Back](../aiDoc/README.md)\n")
        before = self.snapshot()
        result = check(self.root)
        self.assertTrue(result["ok"], result)
        self.assertEqual(result["documents_checked"], len(REQUIRED) + 1)
        self.assertEqual(before, self.snapshot())

    def test_dependency_document_is_not_read(self):
        dependency = self.root / "aiDoc/node_modules/package/guide.md"
        dependency.parent.mkdir(parents=True)
        dependency.write_bytes(b"\xff")
        self.write("aiDoc/README.md", self.index + "\n[Dependency](node_modules/package/guide.md)")
        result = check(self.root)
        self.assertEqual(result["documents_checked"], len(REQUIRED))
        self.assertEqual({i["code"] for i in result["issues"]}, {"link_to_excluded_directory"})

    def test_code_examples_and_external_links_are_not_opened(self):
        self.write("aiDoc/README.md", self.index + '''
```sh
[Not a link](missing.md)
```
`[Not a link](missing.md)`
[Remote](https://example.invalid/never-fetch)
''')
        result = check(self.root)
        self.assertTrue(result["ok"], result)
        self.assertEqual(result["external_links_skipped"], 1)

    def test_reference_links_spaces_and_source_line(self):
        self.write("source.py", "value = 1\n")
        self.write("docs/guide with spaces.md", "# Guide\n")
        self.write("AGENTS.md", '''# Rules
[Context][context]
[context]: aiDoc/README.md
[Source](source.py:1)
[Guide](<docs/guide with spaces.md>)
''')
        self.assertTrue(check(self.root)["ok"])

    def test_outside_path_and_symlink_are_rejected(self):
        outside = Path(self.tmp.name) / "outside.md"
        outside.write_text("Do not read", encoding="utf-8")
        (self.root / "outside-link.md").symlink_to(outside)
        self.write("aiDoc/README.md", self.index + "\n[Outside](../../outside.md)\n[Symlink](../outside-link.md)")
        issues = check(self.root)["issues"]
        self.assertEqual(sum(i["code"] == "link_outside_repository_or_symlink" for i in issues), 2)

    def test_no_aidoc_cannot_pass(self):
        with tempfile.TemporaryDirectory() as empty:
            result = check(Path(empty))
        self.assertFalse(result["ok"])
        self.assertEqual(len(result["issues"]), len(REQUIRED))


if __name__ == "__main__":
    unittest.main()
