---
name: to-spec
description: Synthesize confirmed requirements into the existing project specification when the user requests a spec.
---

# Synthesize a Specification

Use the current conversation and relevant source evidence. Locate the repository document map and the document that owns this scope before writing. Update that source or link to it; create a document only for a genuinely uncovered scope within the user's request. Do not turn a local specification request into tracker setup or publication.

## Content and unresolved decisions

Use the project's existing format and terminology. Include only the applicable goal, scope, behavior, contracts, acceptance examples and open decisions. Keep facts, confirmed decisions and assumptions distinct. Useful source paths or contract snippets may be linked without copying their entire contents.

Synthesis does not require a new interview. If conflicting requirements or a missing decision would change implementation, identify the gap and ask only the blocking question; draft independent parts meanwhile. Do not invent a decision, call an unresolved spec ready, or require approval of routine test locations.

If no format exists, use a short structure: goal and scope; behavior and boundaries; acceptance examples; unresolved decisions. Match detail to the task rather than generating an exhaustive user-story list.

## Save or publish

Save to the authorized existing source. If the request is discussion-only, return the draft in the conversation. Tracker publication, labels and ticket creation require explicit authorization for those actions; reuse authorization already given for this task. For GitLab operations use `gitlab-cicd-project-delivery` and the project's established labels.

A published issue should reference the canonical specification rather than duplicate it, unless the project explicitly uses that issue as its specification source. Report the actual destination and unresolved gaps; writing a specification does not authorize implementation.
