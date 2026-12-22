---
name: "playwright"
description: "Use an installed Playwright CLI for a requested browser task when the current browser capability is unsuitable."
---

# Playwright CLI

Prefer the current session's in-app browser or Chrome capability and its skill when it supports the task. Use this CLI path for an appropriate local browser/debugging need or when explicitly requested.

Check `command -v playwright-cli` and the existing project runtime before setup. The [wrapper](scripts/playwright_cli.sh) uses an installed executable or an already available local npx package; it must not silently download one. If neither exists, report the missing capability and continue independent work. Install only when necessary within authorization, without automatically changing project/global dependencies.

Use `playwright-cli --help` or the wrapper's help for the installed version. Reuse a named session where useful. Get a fresh snapshot before using element references, perform the requested action and inspect its result. Do not infer success merely from a click completing.

Read [CLI examples](references/cli.md) for command forms or [workflows](references/workflows.md) for session patterns. Examples must fit the current command help and browser authorization. A browser task does not imply writing a Playwright test suite, exporting credentials or performing external writes.
