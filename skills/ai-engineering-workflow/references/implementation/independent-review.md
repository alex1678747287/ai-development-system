# Independent Review

The rule against self-review targets anchoring: a reviewer handed the implementer's conclusions tends to confirm them. An independent review avoids that by seeing only the change and the requirement it must satisfy.

## When

- **Required once** before submitting the MR for:
  - L work;
  - M work that touches authentication or authorization, payment, tenant or data isolation, a contract change with material compatibility risk, or a data migration;
  - a fix whose previous delivered version was disproved.
- **On request** for anything else. For authorized local delivery without an MR, report the review status and leave any required MR review pending.

Use one review of the actual diff submitted in each MR. It follows the implementer’s own diff inspection and applicable checks.

## Inputs: only these

- the diff against the base (`git diff <base>...HEAD`, including new files);
- the requirement source: ZenTao/OpenSpec/issue text, accepted success criteria and non-goals;
- the applicable project rules (`AGENTS.md` and any triggered gate) and the verify command;
- read access to the repository.

Never pass the implementer's summary, reasoning, self-assessment, list of things already checked, or an expected verdict. Ask neutrally: find correctness bugs, requirement gaps, and contract or security regressions, each with `file:line` and a concrete failure scenario.

## Reviewer

Pick one, in this order: a different model or tool with a fresh context (use `heterogeneous-review`: Claude reviews in Codex, Codex reviews in Claude Code), a fresh-context subagent of the current host, or the project's MR review bot. One reviewer is enough. When code goes to an external tool, send the minimal, de-identified material the global rules allow.

## Triage

Every finding is a suggestion to verify against source. Trace or reproduce each one, then record it as accepted (fixed, with the check that proves it) or rejected (with the evidence). Do not apply unverified findings, and do not let the review widen scope.

If fixes change a contract, re-review only the changed hunks; at most two rounds in total. Record the outcome under `review` in [task state](../task-state.md): reviewer, inputs, findings with disposition, and rounds.

Product and UX review of customer-facing pages stays with the main agent per the [frontend product gate](frontend-product-gate.md) unless the user asks for more.
