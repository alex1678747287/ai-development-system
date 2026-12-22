# Project adapter

Use this when enabling the workflow in a new repository or reconciling an existing one.

## Global versus project ownership

The reusable skill owns the workflow vocabulary and decision rules. The project owns:

- product and technical source locations;
- module ownership and dependency boundaries;
- commands that are actually available;
- authentication, deployment, and external-system constraints;
- project-specific verification evidence and acceptance language.

The project `AGENTS.md` should be a thin entry point that links to these facts. Do not copy a complete global rule set, model preference, or another repository's directory structure.

## Minimal project entry

```markdown
## AI development workflow

- Use the `ai-engineering-workflow` skill for task state, scope, evidence, and handoff.
- Product behavior is maintained in: <project source>
- Technical contracts are maintained in: <project source>
- Current task state is maintained in: <OpenSpec/issue/plan source>
- Verification evidence is maintained in: <evidence source>
- Agent-Ready test environment (4 items, mark ready or pending without inventing commands): isolated test env startup, deterministic seed/test account, one verify entry (`scripts/verify` or an existing equivalent, exit 0/1, with a `--quick` layer) shared by agents, `pre-push` and CI, structured error logs.
- Incident feedback landing (do not pre-create empty logs): regression test dir + `aiDoc/examples/` counterexample entry.
- Read only the references triggered by the task; do not treat historical records as current.
```

## Adoption checks

1. Confirm the project root and current branch/status.
2. Map each fact category to one maintained source.
3. Identify the existing change/task mechanism; use it or document why a small task stays in context.
4. Add project-specific scope and evidence rules only where source or code supports them.
5. Follow [lifecycle gates](lifecycle-gates.md): record the 4-item Agent-Ready test environment readiness (ready vs pending) and incident feedback landing in `AGENTS.md`, install `pre-commit`/`pre-push` with the bundled `assets/hooks/install-git-hooks.sh --repo <path>` when the user invoked this skill by name or asked to initialize with guardrails (existing hooks are backed up; `--uninstall` removes them); for an M/L-triggered minimal pass, run the `--dry-run` preview and ask once, and report `.gitlab-ci.yml`/Runner status without injecting CI files into an empty repo unless authorized.
6. Walk one real task from intake to handoff and run the repository's existing documentation/spec checks.
7. If the repository has a `CLAUDE.md` or `GEMINI.md`, confirm it does not shadow or duplicate `AGENTS.md`; see [tool compatibility](tool-compatibility.md).

If a project lacks a change tool, do not install one solely to satisfy this skill. Use its existing issue or plan source, or keep S-sized state in the task context.
