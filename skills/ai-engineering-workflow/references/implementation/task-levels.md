# Task Levels

The global AGENTS.md defines implementation levels. Classify by the decision needed, then check the affected risk and the authorization for each action. A user-approved plan remains approved within its scope. Read-only questions and reviews inspect evidence without adopting or editing the repository.

## S — Default

Copy, local styles and known low-risk fixes stay small, including a targeted bug fix. Inspect the target and nearby convention, make the narrow change and run the smallest relevant check. No mandatory plan, specification, worktree, subagent or repository-wide inspection.

## M — Bounded feature work

Use for a bounded change with a known direction, such as adding a backward-compatible optional field to an internal contract, fixing an authorization check within an existing policy, or revisiting a delivered fix that was disproved. A failing test while implementing is part of normal iteration. State the goal, how to verify completion and the scope limit in the kickoff. When module or state ownership or an interface changes, use `api-and-interface-design` within that same kickoff. Run the registered quick check and relevant failure cases. Continue authorized implementation without adding a plan file or a confirmation stage.

## L — Major behavior or contract change

Use for a new product, new cross-end workflow, broad migration/refactor or public-contract change. Resolve material choices within the existing design stage. Ask only for decisions or permissions still open, then deliver vertical slices that each cross the affected layers and yield a verifiable result. For technical migrations, backward-compatible expansion, backfill and cutover may be separate verifiable recovery points. A separately authorized rollout, migration or payment action follows its own operational checks and authorization.

Only L product behavior automatically starts a new OpenSpec change. If the repository's existing process requires OpenSpec for another scoped task, reuse its applicable change and source; do not create a second planning system. Long technical migrations use an ExecPlan instead. Existing authorization does not extend to deployment, production data, new permissions or irreversible operations outside its scope.

## Escalation and delegation

Reassess when a new caller, incompatible contract, migration, risk or failed assumption appears. Record the changed boundary before editing beyond the agreed scope and continue independent work. A one-line permission change can require a targeted denial and isolation check, while an already-approved L slice can proceed directly within its authorization.

The user's request for simplicity keeps low-risk work at S. Follow the session's delegation limits; use subagents only for large, independent, authorized parallel work, split per [parallel slices](parallel-slices.md). Do not hand your own conclusions to a reviewer for confirmation; the one automatic review is the diff-only [independent review](independent-review.md) for the L and high-risk M cases it names.
