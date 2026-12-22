
# Implementation Workflow

Complete the requested engineering outcome using the smallest suitable process. A question or read-only review does not authorize implementation. The global rules define task levels, external-operation authorization and model/delegation limits.

The main `ai-engineering-workflow` skill owns governance fields when M/L work needs them. This mode owns repository implementation: code navigation, edits, focused checks, and final diff review. Do not create a second planning system.

## Start from the current task

Read applicable instructions and inspect the branch, status and relevant diff before editing. Preserve unrelated user changes. Adopt only under the “When to Adopt” rule in the main `SKILL.md`: an explicit invocation of this skill converts an unadopted Git code repository before the task; otherwise an S task adds no guidance files and mentions the gap in one line at delivery. Identify the desired behavior, completion evidence and files/modules that own it; find a nearby implementation before inventing a pattern. Inspect callers, manifests, tests and deployment contracts only where the change needs them.

If the scope check will exclude pre-existing dirty files, capture their baseline before the first edit using [task state](task-state.md). An ignore path alone cannot distinguish pre-existing work from this task's new changes.

Use the [task levels](implementation/task-levels.md) to choose how much design and confirmation are needed. Resolve material design choices before dependent implementation and carry forward existing authorization for the same operations. During long work, maintain goal, success criteria, non-goals, current phase and remaining work in conversation; resume from actual state after interruption or compaction.

For a behavior change, derive the expected result from the accepted requirement and existing contract before implementing it. Identify the normal outcome and the most consequential plausible counterexample. Inspect existing product/code evidence for missing rules; ask only when an unresolved assumption would change the implementation or acceptance. Keep this in the current task or existing specification, not a new checklist document.

## Understand and implement

For code changes that can expand beyond the request, read [understanding and minimality](implementation/minimality-and-understanding.md). Apply the smallest suitable path only after tracing the real flow; minimality does not waive security, correctness, accessibility or operational safeguards.

When call-chain or cross-module understanding needs a graph, read the installed `gitnexus-cli` skill and follow [repository navigation](implementation/repository-navigation.md). If the local CLI is available, create a missing index or refresh a stale one under that skill's freshness procedure before querying. Use `rg` for a known local question, unsupported source, an unavailable CLI or a failed analysis/query. Verify graph findings in current code and include uncommitted changes in reasoning.

Select by the change, without adding a stage or escalating the tier. For system boundaries, dependency direction or coupling use `software-architecture`. For a changed contract or state owner use `api-and-interface-design`. Apply `clean-code` to substantive logic. When replacing behavior that must remain equivalent, use `safe-refactoring`. For concurrency, retries, recovery or version skew use `reliability-engineering`. Follow only the relevant portions of overlapping skills. Copy and simple local edits stay local.

Put changes in the owning layer and preserve explicit contracts between modules. When a contract changes, update affected producers, consumers and relevant error paths together. Diagnose the cause before fixing a bug; a clear code/log explanation can suffice without a new reproduction harness. Do not add dependencies, migrations, documentation sets or refactors merely because a skill lists them.

For work spanning UI, API and persistence or asynchronous execution, complete one usable path through the affected layers and verify its business result before expanding to the remaining slices. For an asynchronous result, record the original operation ID and query it within the agreed time and limits. If it is still pending or unknown, report the last observed state and what is unverified. Retry only when the original attempt had no effect or the retry is verified to reuse the same operation without repeating its effect. Use the existing authorized test environment; do not build all screens first and defer integration to the end.

Read [domain gates](implementation/domain-gates.md) when the change affects product behavior, a customer-facing flow, a backend contract or an operational side effect. Apply only the relevant gate.

Resolve the project's specification source before editing. When the repository contains PRD/RPD, OpenSpec, aiDoc or multiple rule files, read [spec source routing](implementation/spec-source-routing.md) and choose one authoritative source per question or contract; do not create a parallel spec or copy the whole PRD into another document. An existing applicable OpenSpec change is used for implementation scope and tasks, but OpenSpec is not required for every task. TDD, multi-variant prototypes and deep interviews are specialist modes selected by the user's requested outcome, not automatic stages of development.

## Verify and finish

Select checks that can falsify the changed behavior: existing focused tests, type/build checks, direct invocation, or the affected browser flow. For M/L work, also run the project's registered verify entry (`scripts/verify --quick` or its equivalent) as the shared baseline when one exists; see [quality gates](implementation/quality-gates.md). Distinguish pre-existing failures from introduced failures, repair regressions and rerun affected checks. No fixed full-suite, all-viewport or repeated-review requirement applies.

Check whether the assertions ask the right question before trusting their results: expected values come from the requirement, not a copy of the implementation or whatever the system returned. Exercise the most credible affected failure boundary, such as re-entry after saving, repeated submission, denied access or retry after a partial failure; select what applies rather than running a universal matrix. Do not invent new business behavior to make a counterexample pass.

Inspect the final scoped diff, including relevant new files: every changed line should trace to the request, and only orphans created by this change (unused imports, variables, functions) are removed; pre-existing dead code is mentioned, not deleted. Check the likely affected contract/failure boundary and make one bounded search for confirmed same-cause bugs. Do not hand your own conclusions to another agent for confirmation; when the task meets the trigger in [independent review](implementation/independent-review.md), run that diff-only review after this inspection. If GitNexus was used and this batch changed indexed source, refresh its index once at the stable checkpoint; do not refresh after every edit.

When the task fixes a production incident, test regression or AI-caused MR rejection (never for ordinary feature/copy edits), complete the incident feedback stage in [lifecycle gates](lifecycle-gates.md) before closing.

Run the read-only [scope checker](../scripts/check_scope.py) only when the worktree had pre-existing dirty files to protect, or for parallel slices; see [task state](task-state.md). An out-of-scope result is a scope decision to resolve, not a warning to ignore.

Deliver when the authorized result and its required checks are complete. Report changed behavior, evidence and material unverified boundaries. Local tests, CI, deployed version, authenticated browser behavior and business acceptance are different claims. A skill or successful test does not authorize commit, push, merge, production operations or messages.

If a decision/access/approval is genuinely missing, continue independent authorized work and pause only the dependent action. Do not repeat a failed operation without new evidence or silently downgrade an unmet acceptance criterion.

## Read only the applicable reference

Use the trigger table in the main `SKILL.md`; do not load every reference.
