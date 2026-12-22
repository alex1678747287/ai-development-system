---
name: ai-engineering-workflow
description: "Default workflow for code changes in a repository (改代码、修 bug、加功能、改页面、接入项目、交接): picks S/M/L, scopes the change, verifies it, and routes frontend, design, Git and review work to the right reference. Also use to initialize or adopt a repository's AGENTS.md/aiDoc. Not for pure Q&A or non-code content tasks."
---

# AI Engineering Workflow

Codex, Claude Code, DeepSeek Harness (DSH) and Antigravity share **Implement** (default), **Adopt** (project guidance and verification) and **Govern** (handoff and evidence for L, or M with a task record).

The workflow does not imply commit, push, deployment, external messages, production writes or new dependencies. Host differences (rule loading, hooks, MCP, delegation, skill paths): [tool compatibility](references/tool-compatibility.md).

## Start every repository task

Read project rules, index, status/diff and current task. Use one source per decision. Select skills by changed behavior, independently of tier.

**When to Adopt.** A repository counts as adopted when its root `AGENTS.md` points to this workflow and `aiDoc/` exists. Read-only review leaves the repository as found. Adopt an unadopted Git code repository in these cases:

1. **The user invokes this skill by name for implementation** (`/ai-engineering-workflow` in Claude Code, `$ai-engineering-workflow` in Codex, or naming it in an Antigravity or DeepSeek Harness request). The invocation is the request to convert the repository to this workflow: run the full Adopt pass first — including installing the `pre-commit`/`pre-push` hooks with the bundled installer (it backs up existing hooks) — then handle the rest of the request. An existing `AGENTS.md` or `CLAUDE.md` is reconciled, not overwritten: keep its content and add the workflow entry and `aiDoc/`. Skip only when the user says 跳过初始化/只读/不要改文件, or when the working directory is not a Git code repository. The host or model loading this skill on its own is not an invocation.
2. **The user asks** to initialize, adopt or “接入” the repository in words.
3. **An M/L task starts** in the user's own repository (no remote, or a remote on the company GitLab or the user's own namespace) with no root `AGENTS.md`: run the minimal pass; hooks only as a dry-run preview plus one question.

Otherwise do not create guidance files: for an S implementation task, end the delivery with one line saying the repository is not yet adopted and that invoking `/ai-engineering-workflow` will convert it. Never adopt a third-party repository unless the user invoked or asked for it. List guidance files separately from business edits, and follow the [project-enablement workflow](references/project-enablement-workflow.md) for the pass itself.

When creating or adopting a project, configuring its database or deploying a service where a team resource registry exists (for example `project-resource-register`), record the actual project/resource relationships. Ordinary code edits need no registration, and registration does not authorize infrastructure changes.

## Select the mode

- **S** (default): follow the [implementation workflow](references/implementation-workflow.md) directly. No plan document, no task record, no scope script.
- **M** (an upgrade signal from the global rules, not a file count): send the kickoff three lines (goal; completion criteria written as “step → verify”; non-goals) and proceed without waiting. Run the project's `scripts/verify --quick` when it exists. Bind to a ZenTao/OpenSpec/issue record only if one already exists for the work.
- **L**: confirm material decisions still open, then deliver in reviewable slices. Use the project's existing change source; record the [task state](references/task-state.md) fields there.

Do not automatically add OpenSpec, TDD, subagents, browser checks, full-suite tests, scope scripts or a second planning system. Use them when the task, project or user requires them.

## Shared completion rules

Before editing, identify the owning files/modules and allowed effects; preserve unrelated work. Before claiming completion, inspect the scoped diff — every changed line should trace to the request — and run checks that can falsify the changed behavior. Keep specification, implementation, focused checks, runtime, authenticated browser, external read-back, deployment and business acceptance as separate claims. A tool or subagent completion message is evidence input, not proof.

Incident, regression or AI-caused MR-rejection fixes leave one anti-regression asset per the [lifecycle gates](references/lifecycle-gates.md). L and high-risk M work gets one diff-only [independent review](references/implementation/independent-review.md) before the MR.

## Read only the applicable reference

| Trigger | Reference |
| --- | --- |
| Unclear task size or continuation | [task levels](references/implementation/task-levels.md) |
| Code change that could grow beyond the request | [understanding and minimality](references/implementation/minimality-and-understanding.md) |
| Choosing checks, reading failures | [quality gates](references/implementation/quality-gates.md) |
| Product, frontend, backend or operations risk | [domain gates](references/implementation/domain-gates.md) |
| New or changed customer-visible flow, design drafts, supplied design | [frontend product gate](references/implementation/frontend-product-gate.md) (design system rules: `apple-design`; faithful implementation: `design-fidelity`) |
| Changed direction, drift, PRD or design conflict, multiple specs | [spec source routing](references/implementation/spec-source-routing.md) |
| Unclear requirement with material assumptions | `grilling` skill; new project or major feature: `new-project` skill |
| Call chains, cross-module impact, stale index | [repository navigation](references/implementation/repository-navigation.md) + `gitnexus-cli` skill |
| Changed contract or state | `api-and-interface-design` in the current design/kickoff |
| System boundaries, dependency direction, coupling | `software-architecture` |
| Business logic or code quality | `clean-code` |
| Behavior-preserving replacement | `safe-refactoring` |
| Retries, concurrent writes, recovery, mixed versions | `reliability-engineering` |
| Git, worktree creation/reuse/cleanup, secrets or external effects | [Git safety](references/implementation/git-safety.md) |
| Hooks, Agent-Ready items, CI gate, first MR/deploy, incident feedback | [lifecycle gates](references/lifecycle-gates.md) |
| Parallel writers | [parallel slices](references/implementation/parallel-slices.md) |
| Required or requested fresh review of the diff | [independent review](references/implementation/independent-review.md) |
| Model advice or authorized delegation | [model routing](references/implementation/model-routing.md) |
| Progress, acceptance, handoff, dirty files | [task state](references/task-state.md) |
| Changing this workflow, its adapters or the global rules | the host health check (`scripts/check_rules.py` where present, else the team rules repo's `scripts/doctor.py`), then the [workflow replay](references/implementation/workflow-replay.md); a new rule must remove or merge one |

Explore freely within scope. On changed intent or resume, check the latest decision, affected contracts, task and diff. Sync only changed facts at their source and revalidate affected evidence. At handoff give evidence, gaps, blockers and next step.
