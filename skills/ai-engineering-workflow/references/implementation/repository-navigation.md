# Repository Navigation

GitNexus is a local CLI capability here. Use the installed `gitnexus`, never route these operations to MCP unless the user explicitly changes that choice. The installed `gitnexus-cli` skill owns command syntax and the freshness procedure; read its entry from the current skills catalog when graph navigation is material.

For explicitly requested project initialization or adoption, build or verify the graph by default when the target is a Git repository with indexable source. Follow `gitnexus-cli` to resolve the checkout, check freshness, create a missing index or refresh a stale one, then verify a representative query against current source. Reuse an already verified fresh snapshot; do not force a rebuild. Report graph readiness separately from guidance/document completion.

For an empty project, defer indexing until the first coherent source batch is added and record that pending step in the initialized project's guidance. If the target is not yet a Git repository, source is unsupported, the CLI is unavailable or analysis/query fails, report the specific limitation, continue the authorized guidance work with source searches and leave graph setup incomplete. Do not install tools or hooks or index other repositories solely to satisfy graph setup.

During ordinary development, choose graph queries for call chains, cross-module dependencies or changed public symbols. Use current source and `rg` for a known file, a one-off local question, generated/unsupported languages or failed graph queries. A documentation-only maintenance task does not trigger graph setup; explicitly requested initialization/adoption does, even when its other deliverables are documentation.

Before the first graph query, inspect `gitnexus status` and `git status --short`. Refresh a missing/stale index or changed relevant working tree with `gitnexus analyze --index-only`; it performs file-hash incremental analysis (check `gitnexus --version` and the `gitnexus-cli` skill rather than assuming a version). Status alone compares commits and cannot prove a dirty tree is indexed. Avoid `--force` and embeddings by default.

Reuse the index through a coherent edit batch. If the task used the graph and changed indexed source, refresh once after the batch; after a branch switch/pull/merge or later edits, reassess before relying on it. A tiny local edit does not require graph setup. Do not refresh every registered repository or install background hooks/automation as part of a task.

Use the exact absolute repository/worktree path with `--repo` to avoid same-name indexes. Serialize index writes for one repository. If another process holds the database, do not kill it or delete the index; continue with source searches and report the limitation.
