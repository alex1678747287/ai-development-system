---
name: domain-modeling
description: "Clarify domain concepts, invariants, and boundaries for a requested business-model or glossary task."
---

# Domain Modeling

Use the project's existing domain language and documentation. Resolve concepts through business behavior, examples, ownership and invariants. When two meanings would produce different behavior, present the ambiguity with a recommended interpretation; infer ordinary details from available context.

A discussion can be answered inline. Create or update a glossary/ADR only when documentation is requested or included in the authorized implementation. Use the repository's existing source of truth instead of mandating CONTEXT.md or adding a second glossary.

For a new glossary, [CONTEXT-FORMAT.md](CONTEXT-FORMAT.md) is an optional example. For a durable, non-obvious architecture decision, [ADR-FORMAT.md](ADR-FORMAT.md) is an optional format. Do not turn every resolved term into a file write or every rejected idea into an ADR.

Keep business definitions separate from temporary implementation notes where the existing structure supports that distinction; do not overwrite a multipurpose context file to enforce a glossary-only convention.
