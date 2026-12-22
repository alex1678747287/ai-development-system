# Tool compatibility (Codex / Claude Code / DeepSeek Harness / Antigravity)

Read when the host tool matters: setting up project rules, memory, hooks, delegation, or a skill path. The workflow itself stays tool-neutral; map each concept to the host that is actually running.

## Rule loading

- Project rules live in the repository `AGENTS.md`; all hosts must read the same file.
- Codex reads `AGENTS.md` directly.
- DeepSeek Harness (DSH) reads `$DSH_HOME/AGENTS.md` then `<agentsHome>/AGENTS.md` (default `~/.dsh/AGENTS.md`, `~/.agents/AGENTS.md`), followed by the project chain from repository root to cwd (`AGENTS.md`, `CLAUDE.md`, `AGENTS.local.md`, `CLAUDE.local.md`). It appends the shared file natively, so no symlink is needed; DSH-only differences live in `~/.dsh/AGENTS.md`.
- Claude Code's direct `AGENTS.md` support depends on its installed version and Project instructions setting. In the supported default mode, a `CLAUDE.md`, `.claude/CLAUDE.md` or `CLAUDE.local.md` in the working directory or any ancestor selects Claude instructions instead of project `AGENTS.md`. The user-global `~/.claude/CLAUDE.md` is a separate entry and does not trigger that default switch. Check the current [official loading rules](https://code.claude.com/docs/en/memory#agentsmd) when configuring an adapter.
- When direct loading is unavailable or the project retains Claude instruction files, use a thin `CLAUDE.md` adapter importing the shared source with `@AGENTS.md` (adjust the relative path to its location), plus Claude-only differences. Preserve existing unique instructions; removing files or changing host settings requires the task's authorization.
- Antigravity reads `AGENTS.md` and `GEMINI.md` directly, walking up from the working directory to the repository root, and deduplicates rules by resolved path. Standalone `AGENTS.md` / `GEMINI.md` files do not use frontmatter and are capped at 24 KB per file within a shared rules token budget (over-budget rules demote to path pointers). Do not maintain a second full rule set in `GEMINI.md`; keep shared project rules in `AGENTS.md` and only keep a thin `GEMINI.md` if Antigravity-only instructions exist.
- Never maintain duplicate full rule sets. A tool adapter holds only what that host uniquely needs and points back to `AGENTS.md`.
- Wiring check after changing rules: a hand-linked setup (one shared `~/.agents/AGENTS.md` symlinked into each host that needs it or loaded natively by DSH, host-only differences in that host's own rule file) uses `python3 scripts/check_rules.py`; a setup made by the team rules repo's `install.py` uses its `doctor.py`.
- Verify loading instead of assuming it: Claude Code `/context` or `/memory`; Codex shows loaded instructions at session start; DeepSeek Harness shows each `Instructions from:` section plus the live skill catalog in the session (reopen a new session after a preset change; existing sessions keep their preset); Antigravity surfaces active rules/skills in session context and MCP servers under **Additional Options (...) > MCP Servers**.

## Concept mapping

| Concept | Codex | Claude Code | DeepSeek Harness (DSH) | Antigravity |
|---|---|---|---|---|
| Global rules | `~/.codex/AGENTS.md` | `~/.claude/CLAUDE.md`; `~/.claude/AGENTS.md` is not an equivalent unconditional user-global entry | `~/.dsh/AGENTS.md` then `~/.agents/AGENTS.md` (native user-global chain) | `~/.gemini/config/rules/` (or enabled plugin `rules/`), plus UI user-global rules |
| Path-scoped rules | project `AGENTS.md` in subdirectories | `.claude/rules/*.md` with `paths` frontmatter, or nested `AGENTS.md` | nested `AGENTS.md` / `CLAUDE.md` from repo root to cwd (no `.claude/rules` `paths` support) | nested `AGENTS.md` / `GEMINI.md`, or `.agents/rules/*.md` |
| Skills | Resolve the current session's skill catalog; roots may include `.agents/skills`, `.codex/skills` and plugins | Resolve the active skill catalog and any actual symlink target; do not assume it points to a Codex directory | `dsh-skill-filesystem`: project `.dsh/skills` / `.agents/skills`, custom dirs, `~/.dsh/skills`, `~/.agents/skills`; a preset with `includeDefaultRoots: false` hides the shared roots (e.g. `dsh-reverse-mode` must keep them on) | Project `.agents/skills/` (walking up to repo root), `~/.agents/skills/`, `~/.gemini/config/skills/`, enabled plugin `skills/`, and `skills.json` |
| Global memory | Codex memories | auto-memory under `~/.claude/projects/<project>/memory/` | none built-in; keep project context in `aiDoc/memory/` | Conversation artifacts/scratch under `~/.gemini/antigravity/brain/<conversation-id>/` (not project memory) |
| Hooks | `~/.codex/hooks.json` | `hooks` in `~/.claude/settings.json` or project `.claude/settings.json` | Cordis plugin event hooks (`agent/*`); no `hooks.json` equivalent | `hooks.json` in `.agents/`, `~/.gemini/config/`, or plugin root (`<plugin_dir>/hooks.json`) |
| MCP servers | `[mcp_servers]` in `~/.codex/config.toml` | `claude mcp add -s user|project`; project scope in `.mcp.json` | `@deepseek-ai/dsh-mcp-client` rows in `~/.dsh/profiles/<profile>/cordis.patch.yml` (`transport`, `command`/`args`/`env`, `url`/`headers`) | `~/.gemini/config/mcp_config.json` or `plugins/<name>/mcp_config.json` (Stdio & Streamable HTTP; no legacy HTTP+SSE) |
| Command permissions | `~/.codex/rules/*.rules`, `approval_policy`, `sandbox_mode` | `permissions` in `settings.json` | approval policy and sandbox/permission presets in the profile config | Built-in terminal sandbox (`BypassSandbox` for elevated commands), approval prompts, and `PreToolUse` hooks |
| Asking the user | host question tool or plain question | `AskUserQuestion` (recommended option first) | `ask_user_question` (recommended option first) or plain text for trivial yes/no | `ask_question` (recommended option first) or plain text for trivial yes/no |
| Plan / progress | host plan tool | host task/todo tool | plan mode (`exit_plan_mode`), `todo_write`, and goal tools for long tasks | `update_steps` / `update_focus`, plus Artifact Markdown files for long plans |
| Delegation | host subagent tool | `Agent` tool | `subagent`, `subagent_fork`, or `workflow` when explicitly requested | `invoke_subagent` / `define_subagent` / `send_message` (`swarm` only when explicitly requested) |

Host-global memory and conversation artifacts are separate from project context: `aiDoc/memory/` is versioned project context; none of these hosts' global memory or artifacts is a substitute, and this workflow never writes to host-global memory.

## Writing skills that work across hosts

- Keep `SKILL.md` frontmatter to `name` and `description`; tool-specific metadata goes in side files (for example `agents/openai.yaml`), which other hosts ignore.
- Refer to capabilities, not tool names: "the host plan tool", "a subagent", "the shell". Name a specific tool only inside a clearly labeled host-specific line.
- Resolve cross-skill dependencies by name from the current host's skill catalog. Use `../other-skill/SKILL.md` only when both targets are verified to share that parent directory; a symlink does not imply all other skills share its root. Keep references within one skill relative to that skill.
- Avoid maintaining copied duplicates of the same skill across multiple discovery roots (for example `~/.agents/skills/<name>` and an enabled plugin's `skills/<name>`); distinct resolved paths are loaded as separate entries and drift when edited. Prefer one canonical source (or explicitly sync when a self-contained plugin copy is required).
- Scripts must run with the system `python3` or `node` and take paths as arguments; do not depend on `CODEX_HOME`, `CLAUDE_*`, `GEMINI_*`, `ANTIGRAVITY_*`, `DSH_*` variables, or a fixed working directory.
- DSH discovers user skills from `~/.agents/skills` (shared canonical) and project `.dsh/skills` / `.agents/skills`; do not set `includeDefaultRoots: false` on a preset's `skill-filesystem` row unless that preset adds those shared roots back explicitly.
- Credentials come from environment variables. Codex `config.toml` cannot expand variables inside MCP URLs; Claude Code can expand `${VAR}` in MCP URLs and headers; Antigravity `mcp_config.json` passes Stdio `env` maps and uses Streamable HTTP `url` endpoints.
