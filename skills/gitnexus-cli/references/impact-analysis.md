# Assess Change Impact

Read the [CLI contract and freshness policy](../SKILL.md). Establish the exact changed symbol/contract and resolve ambiguous names with `context` before querying `impact --direction upstream` for consumers or `--direction downstream` for dependencies.

Read the affected direct callers and relevant boundary contracts. Expand depth when a real dependency warrants it. A dependency outside the diff is a lead to inspect, not automatically a breaking change. Classify risk by changed semantics, compatibility, data ownership and recoverability, not symbol counts.

Use `detect-changes --scope all`, `staged` or `compare --base-ref` only for the corresponding requested diff. Inspect new/unindexed files separately. `--include-tests` identifies candidate tests; check assertions and actual execution before making coverage claims.

Report actionable consumers and the one or two likely failure boundaries. No repository-wide audit or pre-commit gate is implied.
