# Direct Electron Sessions

Use for an authorized local Electron app debugging task. Read the app's existing launch configuration, installed Electron/Playwright versions and build requirements. Do not install Electron into an unrelated web repository.

If the supported runtime already has Playwright, import `_electron`, launch with the app's verified executable/arguments and get `firstWindow()`. Keep the application and window handles. Reload for renderer changes; relaunch for main-process or startup changes. Do not attach to or close a user-owned application without the corresponding authorization.

Inspect the actual window and accessible controls. Test the changed interaction and relevant native-window sizing. Use the current runtime's image output API for screenshots rather than stale REPL helper names.
