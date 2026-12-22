---
name: prototype
description: "Build a small runnable prototype to answer a specific design, interaction, or state-model question."
---

# Prototype

Identify the question the prototype should answer and the observable way to judge it. Use the project's existing runtime and conventions. A focused request needs one prototype; produce multiple alternatives only when comparison is requested or necessary to resolve the question.

Keep prototype code clearly isolated in an appropriate scratch location, development route or dedicated module. Do not replace a working page's default rendering. Reuse real layout context when useful, but do not expose experimental variants to production users.

Use in-memory or scratch data and avoid external side effects unless explicitly part of the task. Make it runnable with one documented command; adding a project task-runner entry is optional. No mandatory tests, production hardening or new dependencies apply; verify that the demonstration answers the question.

- For interactive layout exploration, read [UI prototypes](UI.md).
- For state/data behavior, read [logic prototypes](LOGIC.md).

Report the conclusion and its limits. Keep integration into production code, commits, branches and Issue updates within explicit authorization; learning a useful decision does not authorize those actions. Do not automatically delete or publish the prototype.
