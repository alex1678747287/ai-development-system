---
name: design-fidelity
description: "Implement a provided image, screenshot, HTML, URL or Figma design faithfully in the target app. Use for 按图还原、照稿实现 and design-to-code; exclude open-ended visual exploration or redesign."
---

# Design Fidelity

Preserve the selected design while adapting its implementation to the requested application. This is a frontend specialization within the existing development workflow, not a second planning or delivery process.

## Set the visual source

- Distinguish faithful implementation from inspiration. A supplied implementation target plus requests such as 还原、照着做、接入这个设计稿 or implement this design selects fidelity. An explicit request for a new direction or redesign selects that requested scope instead. An attachment alone does not authorize replacing an existing page.
- Use the user's latest selected image, file, URL, frame or variant for visual decisions. Keep business behavior, permissions and data contracts grounded in the project's existing requirements. Preserve reference copy and structure; do not add sections, remove fields, rearrange navigation or improve the style without authorization.
- Inspect the actual source before editing. Establish the target viewport, browser zoom and interaction state from the source/context. Ask only when the selected target or a consequential conflict cannot be resolved from available evidence. Missing reference evidence is a gap to disclose, not permission to invent the target.

## Use the strongest available evidence

| Input | How to implement |
| --- | --- |
| HTML file or source project | Read the DOM, stylesheets, fonts, images, icons and relevant scripts. Open the source to inspect its rendered layout and computed styles. Reuse its markup/styles/assets where appropriate, then adapt to the target framework in bounded sections. Do not rebuild from its screenshot when its source is available. |
| Image or screenshot | Inspect the image at its actual dimensions. Measure main regions, columns, alignment, spacing, type hierarchy and asset bounds; distinguish observed values from estimates. Prefer supplied assets; a screenshot cannot establish hidden states or responsive behavior. |
| Figma | Use the available Figma skill/tools for the selected node's design context, screenshot, assets and constraints. Keep these fidelity rules when mapping into application components. |
| Live URL | Inspect the actual page, available DOM/computed styles/assets and the requested states with the appropriate browser tool. Recreate the captured surface, not a remembered version. |

Use proportional notes in the current task to record only consequential measurements, uncertainties and approved deviations. Do not create a separate specification, report or asset manifest by default.

## Preserve appearance during integration

- Match the reference's geometry, typography, density, colors, borders, radii, shadows, icons, image crops and selected states. Do not round source values to a preferred spacing scale or replace a palette/font with a personal default.
- Reuse existing components when their appearance can match. First use supported variants, props, tokens and scoped styles to align them. A component's default height, padding, line height or radius must not silently override the supplied target. Use a small local adaptation when needed; do not replace the project's whole design system.
- Preserve exact reference values with scoped tokens/styles when the existing tokens differ. If the user explicitly requires the current project theme, follow that requirement and identify the resulting deviation. Surface material conflicts with accessibility, security or technical constraints rather than silently choosing a different design.
- Reuse original accessible images, logos, fonts and icons before seeking or generating replacements. Verify asset loading and font fallback. Disclose unavailable resources and their impact; do not invent a brand mark or substitute a generic icon/illustration just to finish.
- For framework migration, keep visual structure and styling traceable to the source while connecting existing business logic. Preserve working routes, data and permissions; do not invent a backend or reset existing state to reproduce sample content.

## Verify the rendered result

- Capture the source and implementation at the same effective viewport, zoom, loaded fonts/assets, data/content density and interaction state. For a still image, match its dimensions; for HTML/Figma/live sources, capture the requested view. Apply the same rule to the affected dialog, drawer or other supplied state.
- Compare the actual screenshots, first for page structure and region sizes, then spacing, typography, component dimensions and assets. An overlay or image diff can help when already available; a single pixel score is not the acceptance criterion. Fix observed mismatches in the requested scope and compare the changed area again.
- A visible/clickable page, a successful build or a healthy preview service does not establish visual fidelity. Check the affected primary interaction separately and ensure late data/assets do not shift the accepted layout. Test responsive widths only when supplied, requested or materially affected; do not invent a full viewport audit.
- Hand off with the matched reference/view, actual comparison and interaction results, and remaining substitutions/deviations. When source capture, browser rendering or comparison is unavailable, say which part is unverified. Do not claim pixel-perfect output, a fidelity percentage or a completed comparison without supporting evidence.

Once the requested checks pass, deliver. Ordinary copy/style edits outside a fidelity request do not trigger this workflow, and fidelity does not imply new dependencies, image generation, delegation, commit, publication or deployment.
