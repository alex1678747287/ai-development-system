---
name: project-init
description: "Create or update repository AGENTS.md guidance when the user requests project initialization or onboarding documentation."
---

# Initialize Project Guidance

Use only when project initialization or repository guidance is requested. Reading an unfamiliar checkout alone does not authorize creating AGENTS.md, installing dependencies or generating an index.

Read existing instructions, Git state, manifests and relevant startup/test configuration. Extract facts supported by current files: useful commands, architecture boundaries, naming conventions and fragile areas.

For requested project initialization or adoption, build or verify the GitNexus graph by default when indexable source exists, following [repository navigation](../ai-engineering-workflow/references/implementation/repository-navigation.md) and the installed `gitnexus-cli` skill. For an empty project, record indexing after the first coherent source batch as pending. Report an unavailable CLI, unsupported source, missing Git repository or failed analysis/query as an incomplete graph setup while continuing authorized guidance work. Report graph verification separately from documentation completion.

Update the existing repository instruction source without overwriting user content or duplicating global rules. For Codex use AGENTS.md; if CLAUDE.md also exists, respect any documented shared-source/adapter arrangement. Do not automatically prefer Claude's file.

During initialization, record a small document map when the repository already has product, technical or change documents: identify the canonical product spec, technical contract, active change format and evidence location. Do not create a new PRD/RPD, decision log, plan system or OpenSpec change merely because the path is missing; mark the missing source and let the requested project process decide.

Write only useful project facts; no fixed section count or placeholder template is required. Label commands inferred but not executed. Follow `ai-engineering-workflow`'s four-stage lifecycle gates: record the 4-item Agent-Ready test environment readiness (ready or pending, never invent commands), record the incident-feedback landing (regression test dir + `aiDoc/examples/`, no empty log file), run the bundled `install-git-hooks.sh --repo <path> --dry-run` preview and ask once before installing `pre-commit`/`pre-push` (install directly only when the user explicitly requests guardrails enabled), and report `.gitlab-ci.yml`/Runner status without injecting CI templates into an empty repo. Initialization does not authorize package installation, hooks (without explicit confirmation), CI, commits, deployment or a second specification system.
