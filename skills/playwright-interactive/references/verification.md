# Browser Evidence

For the changed behavior, identify the relevant action, expected result and material failure state. Exercise it with normal interaction and inspect the result. Visual changes need a screenshot or live inspection of the affected state; layout changes may need representative responsive sizes. Do not require all controls, all viewports or an arbitrary number of exploratory cases for a small edit.

Reuse current browser tools for screenshots. With standalone Playwright, `page.screenshot()` provides image bytes; emit them using the actual REPL's supported image API. Save files only when needed as evidence/deliverables. Do not claim visual verification from DOM measurements alone.

Record functional and visual evidence separately where they prove different things. Close only pages, contexts, browsers and development processes created for this task when finished. Keep user-owned sessions intact. Report unavailable authenticated flows as unverified rather than replacing them with a public-page screenshot.
