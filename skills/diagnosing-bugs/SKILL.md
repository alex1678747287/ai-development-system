---
name: diagnosing-bugs
description: "Diagnose a hard, intermittent, or previously unsuccessful bug fix using targeted evidence and bounded experiments."
---

# Diagnose Bugs

Establish the failing behavior, expected result, current version and relevant changes. Read the error, code and necessary callers before choosing the smallest experiment. A repeatable command is valuable, but an obvious code contradiction, stack trace or captured request can also establish a root cause.

Start with the best supported hypothesis and its falsifiable prediction. Add competing hypotheses when evidence is ambiguous or the first is disproved; do not require a fixed number. Reproduce locally when feasible and within existing authorization. Minimize the case, bisect or instrument only when those actions resolve uncertainty.

For intermittent behavior, choose a bounded iteration/time budget and stop when the prediction is answered. Stress, fuzzing, production probes or real external writes are not implied by debugging; use isolated inputs and authorized environments. Do not run a fixed 100/1000 iterations or loop until failure at any cost.

When reproduction needs unavailable access, continue useful static/log analysis and label conclusions as provisional. Ask only for the missing evidence that changes the next step. The optional [human-assisted loop](scripts/hitl-loop.template.sh) is for a user who must perform an inaccessible action; request sanitized errors only, never secrets or a full production payload.

Fix the evidenced cause, run the affected check and make one bounded search for the same confirmed misuse in the relevant module. Add a regression test only when requested or appropriate under the global test rule. Do not restart every diagnostic phase after each edit, repeatedly rerun successful checks, or automatically launch an architecture audit after the fix.

Report the cause, changed behavior and actual evidence. A useful architectural follow-up can be a short suggestion; it is separate from the authorized repair.
