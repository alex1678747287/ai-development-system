---
name: improve-codebase-architecture
description: "Assess a requested architecture area and propose focused refactors grounded in current code and maintenance pain."
---

# Improve Codebase Architecture

Scope the review to the user's named module, failure or maintenance problem. If no area is given, use recent relevant changes to suggest a bounded starting point; do not expand automatically to the entire repository.

Use `software-architecture` for dependency evidence, change coupling and enforceable constraints within the requested area. Read current code, callers, existing architecture decisions and project vocabulary. Use the main agent and GitNexus CLI where useful. Identify concrete friction and compare a focused change with keeping the current design, including compatibility and migration cost.

Report all grounded findings, separating defects from design tradeoffs. Cite files and explain the trigger, impact and proposed change. Inline prose, a compact comparison or a diagram is usually sufficient. Create a standalone HTML report only when requested or explicitly chosen as the deliverable; no mandatory CDN/report template applies.

Architecture review does not automatically start a grilling interview, update a glossary, generate multiple agent designs or implement the recommendation. Continue into those actions only when requested or already authorized. Reuse the repository's terminology rather than imposing an imported vocabulary.
