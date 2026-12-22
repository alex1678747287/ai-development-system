---
name: grilling
description: "Interview the user to settle an unclear decision before building: use when an M/L task, new feature, design or architecture choice has unresolved assumptions that would change the outcome, or when the user asks to be grilled."
---

# Decision Interview

Use before implementing any M/L task or design choice whose requirements, scope, or key assumptions are unclear, and whenever the user asks to be grilled. Skip it when the request is specific enough to act on. Identify the decision and the unresolved assumptions that could materially change its outcome. Look up discoverable facts instead of asking the user.

Ask the highest-value question with a recommended answer; in Claude Code use `AskUserQuestion` and in Antigravity use `ask_question` with the recommended option first. Use one question at a time when answers depend on each other; do not force a separate approval for every routine decision. Stop once the material uncertainty is resolved or the user asks to proceed.

When the decision is resolved, return it to the existing project source: product decisions go to the current PRD/RPD or menu spec, technical decisions go to the applicable OpenSpec design or technical contract, and task-local choices stay in the thread or Goal. Do not create a standalone decision log unless the project already has one as its declared source.

A normal plan review does not need this interview. The interview does not authorize code edits or documentation writes, and should not pause independent work already authorized in the same task.
