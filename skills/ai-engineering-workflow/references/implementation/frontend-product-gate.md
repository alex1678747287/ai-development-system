# Frontend Product Gate

Use this gate for new or changed customer-visible flows. For a local copy/style edit, apply only the relevant content and interaction constraints; do not run the entire gate.

## Visual target

When the user supplies a selected image, HTML, URL or Figma design to implement, use the installed `design-fidelity` skill. The selected reference governs appearance; existing requirements govern business behavior and permissions. Reuse source markup, CSS and assets when available. Component defaults and project tokens must not silently replace reference geometry or styling. An explicit request to use the current project theme or redesign the reference changes that visual scope. Product Read and the recipe below are checks on the requested implementation, not permission to reorganize an approved design.

When the user only says to look at or borrow from a reference (“参考一下”“借鉴它的某一点”), borrow its layout or interaction only and keep the project's visual spec. When the wording does not settle it, ask once: “照着还原，还是只借鉴布局？”

## One design spec per product（不堆叠样式）

A product or app has exactly one design spec: one written visual spec (for example `DESIGN.md`) and one token source (for example a single CSS-variable or theme file). Every component references that source.

- **A redesign replaces in place.** Rewrite the spec and the token values, migrate components to the new tokens, and delete the superseded tokens, classes and theme files in the same change.
- **Never stack.** Do not add a second theme or token file, a parallel `v2`/`new-` class set, an override stylesheet loaded after the old one, `!important` patches or page-local one-off values on top of the old system. Keeping old and new side by side, or mixing two design languages (for example Apple-style and Material-style corner or motion systems) in one product, counts as stacking.
- **Missing token → add it to the one source**, then use it. Do not hard-code a value because the token does not exist yet.
- If an incremental migration must ship in slices, record which surfaces still use the old values and remove them before the redesign is called done; do not leave a permanent second system.

## Product Read

Before code, state exactly one line:

`Product Read: 面向<用户>，帮助其完成<核心任务>，主操作是<CTA>，成功信号是<可观察结果>。`

If any field cannot be grounded in the brief or existing product, inspect the repo/product context first. Ask only when two materially different product directions remain.

## Operation Script

For a new or changed user-operated feature, state one line before defining the contract:

`操作剧本：<谁>来操作 → 他手上已经有<什么> → 需要<几步> → 每步的输入从<哪>拿到。`

If an input is only known internally, replace it with something the user actually has or provide a discoverable selection flow. Do not require users to leave the flow to find an ID, UUID or enum code. Destructive actions need confirmation, and success needs visible feedback.

## Page Contract

Every page must answer:

1. Who is using it now?
2. What decision or task brought them here?
3. What is the single primary action?
4. What real data or state supports that action?
5. What does success, empty, loading and failure look like?

Visible content must use the user's domain language. Put engineering explanations in comments, task documents, Storybook notes or test reports.

## Product Surface Recipe

Build the visible surface in this order:

1. User context and current state.
2. Primary task and the minimum information needed to act.
3. One primary CTA; secondary actions only when they serve the same journey.
4. Immediate feedback and recovery paths.
5. Realistic domain content or real connected data.

## Banned Visible Meta-Content

Unless the product itself is a developer tool, user-facing copy must not contain:

- `MVP`, `Phase`, `阶段`, `Sprint`, `TODO`, `WIP`, `Mock`, `Demo` or version/build labels.
- API names, routes, components, database fields, technical stack or implementation notes.
- “已完成/待开发/本期实现/根据需求/验收项/开发进度”等工作汇报语言。
- A grid of cards that merely restates the specification or feature checklist.
- Fake operational metrics, fake precision or invented testimonials presented as real.

If sample data is necessary, keep the disclosure outside the product surface or in a development-only fixture; do not turn the page itself into a prototype disclaimer.

## Role Routing

- S/M existing-page edits: the main Agent performs this gate.
- L new page, new workflow or important customer-facing redesign: the main Agent checks target user, information architecture, primary journey, data truth, CTA and copy against the approved scope. Do not automatically launch a product-manager or another agent to re-review your own output; follow current session delegation limits. Code-level review of the diff follows [independent review](independent-review.md) when it applies.
- New project product UI (admin, tool, dashboard, Tauri desktop) with no confirmed visual spec: use the installed `apple-design` skill (Apple HIG style; build track `references/web-build.md`, tokens from `assets/apple-style.css`), which is the single source for this path. The visual direction is already confirmed, so make no direction drafts; new pages and redesigns still get 2 composition drafts for the user to pick, and routine maintenance gets none. Do not start a second design flow on top of it.
  - Use glass (`.glass`, backdrop blur) only where something varied is actually behind the surface: content scrolls or extends beneath it, an image or colored background sits behind it, or a Tauri/Electron window has native transparency (vibrancy) enabled. Over a plain solid background, use a solid token instead, chosen to contrast with the adjacent area (gray main area: white sidebar; white main area: gray sidebar). The skill's `exemplo.html` puts `glass` on a sidebar over a plain background; do not copy that blindly.
- Marketing/landing/portfolio page, or a redesign with no supplied reference outside such a system: use the installed design skills by name, one path only — `taste-design` to write the style direction from the real product context, then a design tool (Stitch MCP, Claude Design or Figma; whichever the user names, Stitch MCP otherwise) to produce 2–3 visibly different drafts; the user picks one; implement it with `design-fidelity`. A text-only style description is not a draft. Follow the project's confirmed visual spec when one exists, and do not change a confirmed style on your own initiative. If no design tool is reachable, say so instead of inventing the visual direction in code.
- Craft vocabulary across those same steps: when the request or the style direction uses vague quality words (“丝滑”“高级”“像苹果/谷歌”), use the installed `ui-craft` skill to turn them into named techniques, concrete specs and a falsifiable check each — in the draft prompt, in the implementation spec recorded in the task's source of truth, and as items the `ux-auditor` pass verifies. Pick only what the affected surface needs; it does not choose the visual direction or add a separate flow.
- Only when the user names them: `explain-interface` to analyse how a reference is built, `variant` to try several versions of one component in the real page.
- Dashboard/admin/multi-step product UI: use the existing project design system and product patterns; do not force marketing-page aesthetics.
- For supplied-design implementation, match the selected reference through existing components or scoped adaptations; follow `design-fidelity` rather than selecting a new theme. A named Figma or Product Design tool supplies its specialized capabilities without replacing the agreed visual target.
- After implementing a new page, changing a user-operated flow or materially changing layout, use the installed `ux-auditor` skill within the same task for rendered layout, operation and affected-state checks. The main agent performs the checks on the changed surface; this does not start a separate review team or reporting process. The `ui-check` skill provides the truncation/overflow and hard-coded-style scripts for this step when the project has no equivalent check.

## Acceptance

Always, on any visual edit:

- A user can identify the page purpose and primary action without reading documentation.
- No visible string sounds like an engineer reporting implementation progress.
- Every visible number and status is sourced, computed or explicitly a non-production fixture.
- The product still has one design spec and one token source: no new parallel theme/token file, override stylesheet or leftover superseded tokens (check the diff and `rg` for the old token or class names after a redesign).

For a supplied-design implementation, compare source and actual browser screenshots at the same viewport, zoom, content and state; check layout, typography, component dimensions and assets. Report functional verification and visual fidelity separately, including remaining substitutions or unverified views. Apply this only to the requested page/region and materially affected states; build or browser availability alone is not a visual pass.

Only for a new page, a new flow, a material layout change, or when the user asks for it:

- Loading, empty, error, permission-denied and success states are intentional.
- Requested viewport targets and materially affected responsive widths preserve the same primary task.
- Browser verification covers the primary journey and a negative path.

A copy tweak or a local style fix triggers none of the second group. Re-verify only the path you touched.
