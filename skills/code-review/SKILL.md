---
name: code-review
description: "Review a specified working-tree, staged, commit, or branch diff for concrete correctness and requirement gaps."
---

# Code Review

Determine the requested review scope from the message and current Git state. Preserve the files; a review is read-only unless fixes were requested.

| Scope | Starting comparison |
|---|---|
| All tracked uncommitted work | `git diff HEAD` (when HEAD exists), plus inspect relevant untracked files from `git status` |
| Staged changes | `git diff --cached` |
| Unstaged changes | `git diff` |
| Branch changes | `git diff <verified-base>...HEAD` |
| One commit | `git show <verified-commit>` |

For an unborn branch, use the staged/unstaged diffs and relevant new files; do not invent HEAD. A branch comparison excludes working-tree changes: include them only when they are in the requested scope. Verify the base and report an empty scope honestly. Infer the base from repository context where unambiguous; ask only if different choices materially change the review.

Read changed code, necessary callers and applicable project rules. Check concrete success/failure behavior, changed contracts and requirements supplied by the user or repository. Missing PRD/spec/issue-tracker setup does not block correctness review or authorize scaffolding. Use GitNexus CLI for useful cross-file navigation under its freshness policy; verify findings against current code.

For a changed dependency or ownership boundary, use `software-architecture` to check actual imports and writers. Check substantive logic with `clean-code`, equivalence claims with `safe-refactoring` and changed retry or recovery semantics with `reliability-engineering`. Select only relevant evidence within this diff. Do not apply fixes or create project checks as part of a review.

Review with the main agent by default, respecting session delegation limits. Do not start fixed reviewer pairs or delegate checking your own implementation. If independent review was explicitly authorized, the main agent still checks each reported finding against evidence.

Report all grounded findings with affected file/line, trigger, impact and the violated behavior or requirement. Separate confirmed defects from maintainability suggestions and uncertain inferences. Prioritize and consolidate duplicates without suppressing findings to fit an arbitrary word count. Do not repeat linter-only complaints or require a fixed catalog of code smells. If none are found, say so and state material coverage limits; do not equate no findings with proven correctness.
