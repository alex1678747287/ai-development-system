# Verification by Changed Behavior

Use project-defined checks that exercise the requested change. A passing unrelated check does not prove completion.

Turn the request into a verifiable goal first (“add validation” → “invalid inputs are rejected with the project's error, checked by …”); weak criteria such as “make it work” invite guessing. Set the expected business result from the accepted requirement before observing the output. Code and tests can share the same mistaken assumption. For changed behavior, check a plausible counterexample as well as the normal outcome; choose the relevant boundary from the actual flow, not a generic list of hypothetical risks.

When the project registers a verify entry (`scripts/verify` or an equivalent in `AGENTS.md`), treat it as the shared baseline: run its `--quick` layer before claiming M/L completion and the full layer after integrating parallel slices or before the first formal MR. It does not replace a check that can falsify the changed behavior, and a missing entry is reported as a pending Agent-Ready item, not invented. See [lifecycle gates](../lifecycle-gates.md).

For S, use the smallest meaningful check: structure/parser, direct call site, type check, build, or an existing focused test. Do not run the full suite or add tests for a low-impact edit unless requested or the change affects core logic already covered by tests.

Use real execution or a browser when the user asks for a working result or changed behavior affects a clickable flow. Copy-only or local CSS edits do not require a whole product acceptance pass. Inspect the changed interaction rather than every viewport and state by default.

For M/L, select evidence relevant to the actual failure risk; this is guidance, not a list to run in full:

| Change | Relevant evidence |
|---|---|
| Bug fix | Reproduction or concrete root-cause evidence, then the affected check; add a regression test only under the global test rule |
| Backend/API | Changed success/error paths and any affected response/data contract |
| Frontend flow | Build/type check and the changed browser path, including affected failure or permission states |
| Visual redesign | Changed page in a browser and responsive/accessibility checks relevant to the redesign |
| Database/schema | Authorized migration check, compatibility and recovery in the specified environment |
| Auth/permissions | Allowed, denied and relevant cross-tenant paths |
| Deployment | Authorized command/pipeline, deployed version, health, key smoke check and rollback |
| Documentation/config | Parser/structure check, local references and diff review |

Perform necessary authorized local checks without asking just because the original task level did not name them. If a check needs a different environment, extra authority, spending or destructive action, prepare what is possible and pause only that dependent action.

For a requested runnable flow, find the project's existing startup command, test identity/data and route to the final result. Follow the real entry point through the affected service, persistence or worker and read the result back; use logs/traces to explain failures. Verify only authorized effects, and do not create a new test platform or use production writes to fill a local environment gap. Report a missing environment as an unverified boundary. Reuse stable existing scripts; extract repeated setup only when the task authorizes tooling work.

Read the result before claiming success. Distinguish baseline failures and skipped checks from regressions introduced by the change. Repair introduced failures and rerun affected checks. Broaden or repeat validation only after new edits, failures or a concrete unresolved concern; otherwise deliver.
