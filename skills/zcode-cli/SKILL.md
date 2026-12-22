---
name: zcode-cli
description: Run ZCode as an assistant agent when the user asks Antigravity, Codex, or Claude Code to use ZCode — prefer the zcode-agent MCP tools (zcode_ask / zcode_followup / status / result / cancel), fall back to the zcode CLI. Uses the host's configured default ZCode channel unless specified.
---

# ZCode agent (MCP first)

Primary path: the `zcode-agent` MCP server registered for Antigravity, Claude Code, and Codex. Each `zcode_ask` is an independent conversation; parallel calls run concurrently as durable background jobs.

- `zcode_ask` `{prompt, cwd, mode=plan|edit|build, model?, reasoning=low|high|max, timeout_sec?, no_tools?}` — returns `{job_id, session_id, status, response}`. Omit `model`/`reasoning` unless the user names a channel or level so ZCode uses its configured default; call `zcode_channels` to list what is configured locally (keys redacted). `model` accepts a channel name or id, optionally `<channel>/<model>$<level>`.
- `zcode_followup` `{job_or_session, prompt, mode?, model?, reasoning?, timeout_sec?}` — continue that same conversation using the returned `job_id` or `sess_…`.
- `zcode_status` / `zcode_result` / `zcode_cancel` / `zcode_list` — inspect or manage jobs; long jobs keep running after the caller exits.

Fallback when MCP is unavailable: the global `zcode` CLI against the same job store and defaults.

```bash
zcode doctor
zcode exec -C /absolute/repo --mode plan --model '<channel>/<model>$max' --async --prompt-file /absolute/task.md
zcode status zc_JOB_ID --wait 30 && zcode result zc_JOB_ID --text
zcode resume zc_JOB_ID --mode edit --async 'Continue the same authorized task.'
zcode cancel zc_JOB_ID
```

## Choose a bounded task

State the target workspace, requested result, owned files, checks and excluded actions. Preserve user authorization: requesting ZCode assistance does not grant commit/push/deployment, data deletion or external-message permission. Do not send work back recursively to the calling agent. ZCode output remains advice until the main agent checks the relevant source, diff and evidence.

- `plan` (default): investigation and review. ZCode application permissions, **not an OS sandbox**.
- `edit`: implementation within user-authorized scope. Another runner writer in the same canonical directory is rejected; use separate worktrees or non-overlapping ownership.
- `build`: approval-driven work; unattended requests may stop for input. Inspect `needs_input` and do not silently escalate permissions.

## Read results accurately

Check `status`, `exit_code`, native `projection.status` and the response; exit code zero alone is insufficient. `failed`, `timed_out`, `cancelled`, `interrupted` or `needs_input` do not prove completion; inspect partial results and the repository before retrying mutations. Cancellation stops execution, it does not roll back file changes.

Jobs live in `~/.zcode/runner/jobs/<job-id>` with private permissions; isolated per-channel configs in `~/.zcode/runner/providers/`. Prompts/events can contain project information, so do not dump the state directory or share raw logs. Never copy credentials into prompts, arguments, files or output. If an app update breaks execution, run `zcode doctor`, report the actual error, and preserve existing jobs rather than reinstalling or changing accounts.
