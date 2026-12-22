---
name: codebase-design
description: "Reason about module boundaries, interfaces, testability, and dependency tradeoffs in an explicitly scoped design task."
---

# Codebase Design

Use the repository's own architectural vocabulary, framework terms and domain names. A module can be a function, package, service or component; do not force replacements for terms the team already uses.

Prefer an interface that exposes useful behavior while hiding internal complexity. Judge a boundary by real callers, ownership, rate of change, failure behavior and testing needs. A pass-through layer may be justified by authorization, caching, instrumentation or stable external contracts; a single adapter can be a valid boundary. Treat heuristics as questions, not universal laws.

Keep dependency direction explicit and update affected contracts coherently. Reuse existing patterns before proposing a new abstraction. Public behavior is a useful test surface; internal tests can still be appropriate where project practice and actual failure modes justify them.

For a material interface choice, read [comparing designs](DESIGN-IT-TWICE.md). For a requested restructuring assessment, read [deepening a module](DEEPENING.md). Do not launch a repository-wide scan, rename vocabulary, add documents or spawn agents merely because design work is underway.
