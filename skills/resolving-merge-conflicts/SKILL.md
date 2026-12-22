---
name: resolving-merge-conflicts
description: "Resolve an existing Git merge or rebase conflict while preserving both intended behaviors and unrelated work."
---

# Resolve Merge Conflicts

Read `git status`, the merge/rebase state, conflicted paths and relevant commits. Establish what each side intended from code and available context; fetch issue history only when it resolves a material ambiguity.

Resolve the smallest conflicted scope while preserving unrelated staged, unstaged and untracked work. Do not choose ours/theirs mechanically. If the two behaviors cannot coexist, explain the concrete decision and continue independent resolutions while awaiting it.

Inspect the resolved diff and use the affected existing check. Stage only explicitly resolved paths when staging is part of the requested operation; never use `git add .` or `git add -A` as a shortcut.

Finishing a merge/rebase can create commits. Continue, commit or abort only within the user's authorization for that operation; previously granted authorization does not need another confirmation. Without it, leave reviewable resolutions and state the remaining operation. Do not impose an unconditional “always resolve” or “never abort” rule. For an authorized GitLab commit/continuation, use the GitLab delivery skill.
