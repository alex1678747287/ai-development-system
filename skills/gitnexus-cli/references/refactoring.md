# Navigate a Refactor

Read the [CLI contract and freshness policy](../SKILL.md). Identify the behavior to preserve and the exact ownership boundary. Use `context` and upstream `impact` for consumers, then read current code and the project's equivalent implementations.

Change the owning implementation and necessary consumers together, preserving explicit contracts. Include uncommitted and unindexed source in the actual diff review; the graph is not a replacement for compiler/type checks or source search.

Verify affected behavior with existing focused checks. Refresh the index once after the coherent source change. Do not rename unrelated modules, create a specification suite or commit merely because a refactor is underway.
