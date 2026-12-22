# Graph-Assisted PR / MR Review

Identify the actual remote host and requested change. For GitLab platform reads, use `glab` under the GitLab delivery skill; for GitHub use the available authorized GitHub tooling or `gh`. Do not run GitHub commands against a GitLab MR. Reading a review does not authorize posting comments, modifying branches or merging.

Establish the correct base/head diff and whether working-tree changes are included. Follow the [CLI freshness policy](../SKILL.md) for the checkout actually under review. Use `detect-changes --scope compare --base-ref <verified-ref>`, `context` and `impact` to find consumers that need inspection.

Check actual semantics and current code. Unchanged callers may remain compatible; symbols or test edges alone prove neither breakage nor coverage. Review new files outside the index as well.

Report all grounded findings with trigger, impact and file/line evidence, consolidating duplicates. Do not impose fixed agent pairs, risk-by-symbol-count labels or automatic external publication.
