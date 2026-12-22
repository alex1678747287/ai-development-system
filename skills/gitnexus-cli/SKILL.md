---
name: gitnexus-cli
description: "Query and maintain GitNexus repository indexes through the installed local CLI (including freshness checks, cross-file exploration, bug tracing, impact analysis, PR/MR review, and refactoring navigation)."
---

# GitNexus CLI

Use the installed `gitnexus` command for repository graphs. Do not call GitNexus MCP tools/resources. Do not use `npx` to silently download/upgrade a package; if the CLI is unavailable, use current source/`rg` and report the missing capability.

The command contract below was checked against local **1.6.5**. Check `gitnexus --version` once when needed and use a subcommand's `--help` if the version or syntax differs. Installation does not prove a query succeeds.

## Index freshness

1. Resolve the intended checkout with `git rev-parse --show-toplevel`; inspect its current branch and `git status --short`. For a monorepo subdirectory, use the owning repository unless a separate index was deliberately configured.
2. Run `gitnexus status` in that root. A 1.6.5 status of “up-to-date” only compares HEAD to indexed commit; it does not prove uncommitted source is indexed.
3. Before a needed graph query, run `gitnexus analyze --index-only` if the index is absent/stale or relevant source has changed since the last successful analysis. Version 1.6.5 uses file hashes for incremental updates, including dirty working trees; no `--incremental` flag is needed. Do not force a full rebuild or generate embeddings by default.
4. Read the completion result, recheck status and run the needed query. For dirty files, confirm a representative changed symbol/caller against current code. Nonzero exit, incomplete output or an interrupted write is not success.
5. Reuse this snapshot during the task. Refresh once after a coherent indexed-source edit batch when this task used the graph, or before further graph-dependent work after a checkout/pull/merge. Do not refresh after each edit or repeatedly when nothing changed. A known small local edit needs no graph setup.

`--index-only` skips AGENTS.md, CLAUDE.md and skill injection. The CLI may still maintain `.gitignore` for `.gitnexus/`; inspect that small diff and never stage or commit it automatically. Indexing is local maintenance, not authorization to alter source, publish a wiki or modify every registered repository.

Do not run concurrent analyses against the same index. A database lock or failed analysis calls for bounded diagnosis and `rg` fallback, not killing processes, deleting the database or adding retries indefinitely. Do not install a commit hook or scheduler unless requested.

## Queries

Use the verified **absolute repository/worktree path** for `<repo>` so duplicate directory names cannot select another checkout. These placeholders are examples to replace, not literal shell commands.

```text
gitnexus list
gitnexus query "checkout authorization" --repo <repo> --limit 5
gitnexus context CheckoutService --repo <repo> --file src/checkout.ts
gitnexus context --uid <returned-uid> --repo <repo>
gitnexus impact CheckoutService --repo <repo> --direction upstream --depth 2
gitnexus impact CheckoutService --repo <repo> --include-tests
gitnexus detect-changes --repo <repo> --scope all
gitnexus detect-changes --repo <repo> --scope staged
gitnexus detect-changes --repo <repo> --scope compare --base-ref <verified-ref>
```

`context` accepts a file or returned UID to disambiguate names; do not guess unsupported flags. `detect-changes` maps diffs to indexed symbols and may miss new/unindexed files: also inspect `git status` and the actual diff. There is no `shape_check` CLI command in this version; inspect dependencies/current types or use a supported graph query instead.

Use graph results as navigation, then read current code. A returned test relationship is not proof of executed coverage or adequate assertions. Prioritize impact by changed behavior and contract, not fixed symbol-count thresholds.

## Optional administration

Only for an explicit indexing/administration request: inspect `gitnexus index --help` to register an existing index, `analyze --help` for a deliberate full rebuild/embedding job, or `clean --help` / `remove --help` for a specific index removal. Removal needs authorization for that target. Wiki generation can call a model and publishing can expose content; neither is part of navigation or refresh.

For stale status after a successful analysis, check the repository path, current HEAD, working-tree changes, metadata and process completion first. Do not prescribe restarting an MCP server for a CLI workflow.

## Scenario references (read only when triggered)

- Cross-file execution flow exploration: [exploring](references/exploring.md)
- Bug caller/dependency tracing: [debugging](references/debugging.md)
- Symbol/contract change impact: [impact analysis](references/impact-analysis.md)
- Graph-assisted GitHub PR / GitLab MR review: [PR/MR review](references/pr-review.md)
- Refactoring caller navigation: [refactoring](references/refactoring.md)
- CLI troubleshooting & capability overview: [guide](references/guide.md)
