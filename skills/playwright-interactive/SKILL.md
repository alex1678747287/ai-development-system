---
name: "playwright-interactive"
description: "Debug a local web or Electron interaction with a persistent supported runtime when direct Playwright control is needed."
---

# Interactive Browser / Electron Debugging

Choose the current session's available browser capability first. For the Codex in-app browser or attached Chrome, read that capability's current skill and reuse its session. Do not replace its runtime with standalone Playwright behind its API.

Direct Playwright is appropriate for an explicitly requested local web/Electron debugging task that the available browser interface cannot handle. Discover the actual persistent REPL/tool and existing runtime modules; do not assume a tool named `js_repl`, edit Codex feature flags, disable sandboxing or restart the app just because an old example did so.

Reuse installed project/bundled dependencies. Do not run `npm init` or install packages in a user repository as a prerequisite to looking at a page. If missing tooling is necessary and authorized, use an isolated scratch setup or the project's agreed dependency path.

- Direct local web control: [web sessions](references/web.md).
- Local Electron control: [Electron sessions](references/electron.md).
- Evidence, screenshots and cleanup: [verification](references/verification.md).

Test the changed behavior and only relevant visual states. Keep useful handles alive through the task; reset only to recover a broken runtime. Installation, external actions and closing user-owned sessions remain subject to their own authorization.
