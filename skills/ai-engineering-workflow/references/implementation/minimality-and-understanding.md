# Understanding and Minimality Gate

Use this gate for code changes that could grow beyond the requested behavior. It distills a simple rule: understand the real flow first, then choose the smallest implementation that preserves the required contract and evidence.

## Before editing

- State the interpretation, observable success condition and explicit non-goals.
- Read the target path, nearby convention and callers before choosing an implementation.
- For a bug, trace the failing path and sibling callers. Fix the shared cause when the contract is shared; do not patch only the reported symptom.
- Name a material tradeoff when two implementations have different failure or maintenance costs. Ask only when guessing would change the result or risk boundary.

## Minimality ladder

Stop at the first option that satisfies the contract and the applicable checks:

1. Reuse an existing function, component, type, command or project pattern.
2. Use the standard library or a native platform capability.
3. Use an already-installed dependency that matches the repository's conventions.
4. Add a new abstraction only when it has more than one real consumer or protects a material boundary.
5. Add a dependency only when the existing options cannot satisfy the requirement; record the reason and its maintenance/security impact.

Then ask: would a senior engineer call this overcomplicated? If 200 lines could be 50, rewrite it. Do not add flexibility, configuration or features nobody asked for. Say so when a simpler approach than the requested one exists.

Minimality does not remove input validation, authorization, data isolation, error handling, accessibility, observability, rollback, backups, or any behavior explicitly required by the task.

## Incremental loop

For non-trivial work, keep each slice reviewable:

1. Make one coherent change within the recorded ownership.
2. Run the smallest check that could falsify the change.
3. Inspect the diff and update the task evidence before starting the next slice.
4. Stop when the success condition is met; do not add speculative cleanup or a framework because the first slice exposed unrelated debt.
5. Remove only the orphans this change created (unused imports, variables, functions). Mention pre-existing dead code instead of deleting it, and do not restyle or reformat adjacent code.

Do not force a new test for a trivial change. For logic with a meaningful branch, loop, parser, money, security or data effect, leave one runnable check or use an existing focused check, according to the global testing rule.

## Report briefly

For non-trivial changes, report the assumption, changed behavior, verification and remaining risk. This is a reporting shape, not a requirement to add ceremony to one-line edits.
