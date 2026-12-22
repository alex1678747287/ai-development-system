---
name: stylelint-audit
description: Run the globally installed Stylelint on CSS files when asked to check CSS quality, duplicate rules, or layout-related stylesheet errors. Use targeted files or globs and report findings without modifying code by default.
---

# Stylelint audit

Run `scripts/check-css` from this skill on the requested CSS files or a focused glob. The script uses the user-level Stylelint installation and this skill's narrow shared config, so a repository does not need a Stylelint dependency or config.

Use the repository's own Stylelint configuration and script instead if one exists and the user asks for project-specific checks. Keep the initial scan limited to relevant files; expand only when the user requests a broader audit.

Report findings with file and line numbers. Do not use `--fix` unless the user requests CSS changes. Stylelint detects stylesheet errors; validate actual spacing, clipping, and modal layout in a browser when those are the reported symptoms.
