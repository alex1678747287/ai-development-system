# Direct Web Sessions

Use only when direct Playwright is the chosen supported runtime. Check existing dependencies and how the current REPL resolves modules. The current tool may expose Node REPL rather than `js_repl`; follow its actual API. Do not enable flags or install software automatically.

With Playwright already available, the core JavaScript is:

```javascript
var pw = await import('playwright');
var browser = await pw.chromium.launch({headless: true});
var context = await browser.newContext();
var page = await context.newPage();
```

Use the verified local URL and reuse the page/context for subsequent checks. Choose headed mode or a mobile viewport only when relevant. Locate controls by role/label and assert the actual state after actions; do not guess selectors from memory. Reload after renderer-only changes. Follow the browser capability's rules if it owns the session instead of running this example.

When a development server is needed, reuse an existing healthy process or start the project's documented command in a persistent terminal. Record the process you created so cleanup cannot terminate unrelated work.
