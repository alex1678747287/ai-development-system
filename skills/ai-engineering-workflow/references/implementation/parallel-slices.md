# Parallel Slices

Use when an authorized M/L task splits into two or more slices that can be built at the same time by separate agents. This is the only pattern for parallel writers. S work and tightly coupled changes stay serial.

## Split only when all hold

- Every slice has its own `owned_files`, and no two slices overlap: not the same file, and not one path inside another.
- No slice needs another slice's unmerged result to build or test.
- Shared contracts (types, API schema, database migration, config keys, i18n bundles, lockfiles, generated code) are untouched, or are settled first in a serial **contract slice** owned by the main session.
- The session permits delegation, and running in parallel saves real time over doing the slices one after another.

If any condition fails, run serially. A split that needs constant coordination costs more than it saves.

## Slice contract

Record each slice under `slices` in [task state](../task-state.md) and brief the worker with exactly this contract:

- `slice_id`, `objective`, `success_criteria`
- `owned_files`: the only paths the worker may edit
- `read_only`: paths it may read for context but not edit
- `verify`: the slice's focused check plus `scripts/verify --quick` (or the registered equivalent)
- `base`: the shared base revision; `branch` / `worktree`

Workers edit only within `owned_files` and report a blocker instead of widening scope. A slice that needs a new dependency, lockfile or shared contract change stops and returns; that work becomes a contract slice.

## Isolation

- Each writer uses its own Git worktree and branch created from the same `base`, named per the global branch convention (for example `<username>/<slug>-<slice_id>`). Reuse an existing worktree from `git worktree list` when one fits.
- Workers do not push, open MRs, merge, deploy or install dependencies unless the task authorizes that effect.

## Gate each slice

Before accepting a slice, the main session:

1. Runs the [scope checker](../../scripts/check_scope.py) on the slice worktree: `check_scope.py <worktree> --base <base> --owned <slice owned files...>`. An out-of-scope result means returning the slice or re-scoping with authorization, never silent acceptance.
2. Reruns the slice's focused check itself. The worker's completion message is evidence input, not proof.
3. Reviews the slice diff.

## Integrate

Merge accepted slices onto one integration branch in dependency order, contract slice first. Resolve conflicts in the main session; a conflict means the split was wrong, so record the cause. Then:

- run the full verify entry on the integrated tree;
- check the cross-slice behavior end to end (the path no single slice could test);
- review the combined diff.

Only then does the task move to `verifying`. When an [independent review](independent-review.md) applies, it reviews the integrated diff, not individual slices.

## Clean up

Follow [Git safety](git-safety.md) for ownership, release and cleanup. Abandonment alone never proves a branch can be removed. Report retained resources and why.
