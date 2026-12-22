---
name: new-project
description: "Clarify requirements and get them confirmed before building a new project or a major feature. Use when the user names new-project, asks to settle requirements first, or starts a new project / large feature with unclear scope."
---

# New project: requirements first

Goal: confirm requirements, design and tasks before implementation. Start at the first unresolved gate and reuse explicit confirmations for the same scope. Reopen a decision only when the scope, accepted behavior or material constraints change.

Use the project's existing document map and spec source (see `ai-engineering-workflow`, `to-spec`). Create new documents only for scope the project has no home for, and never overwrite existing ones: check `git status` first. In a new project with no structure, use `docs/PRD.md`, `docs/architecture.md`, and `openspec/project.md`; in an existing project with OpenSpec, use one change (`proposal.md`, `design.md`, `tasks.md`).

## 1. Clarify

Find discoverable facts yourself (existing stack, code, docs) instead of asking. For what remains, use `grilling`: one question at a time with a recommended answer. Cover project or feature name and location, core goal, target user, stack preference (reuse the existing stack first; a new project with a user-facing UI defaults to the `antd-design-system` skill — React + Ant Design 6 template — unless the user names another stack), and new project versus feature in an existing project. Record anything still unresolved as a pending assumption instead of guessing.

## 2. Gate one: requirements

Write: background; goals and non-goals; users and user stories; feature list numbered `F-x` with P0/P1/P2; acceptance criteria numbered `AC-x`, each naming the `F-x` it verifies, in EARS form ("When <trigger>, the system shall <behavior>" / "If <error>, the system shall <behavior>"); scope and milestones; constraints, dependencies, risks. Confirm this gate only if it is still open.

## 3. Gate two: design

Use `software-architecture` to select boundaries and check a likely future change, then `api-and-interface-design` for interface and state ownership. Keep one design and one confirmation for this gate. Write technology choices with reasons (check current official docs for any third-party library, SDK, or cloud service); system context and modules; data model; interface contracts; key flows; deployment and environment (secrets via environment variables); non-functional needs; risks and trade-offs. Confirm this gate only if it is still open.

## 4. Gate three: tasks

Split into implementation tasks with dependencies, as vertical slices that each cross every affected layer (data → service → UI) and can be verified end to end, not layer-by-layer phases. Each task cites the `AC-x` / `F-x` it satisfies. Confirm this gate only if it is still open.

## 5. Close

Point the project's declared anchor to the approved goals, non-goals and acceptance criteria so later drift checks use the same source. List every pending assumption for the user to resolve. Report the files written, the current gate, and the next step.

The three confirmed gates satisfy the L plan confirmation for this scope. Commit, dependency installation and deployment follow their own authorization.
