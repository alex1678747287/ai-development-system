# Trace a Bug with GitNexus

Read the [CLI contract and freshness policy](../SKILL.md). Locate the error or failing behavior in current source, use `query`/`context` to find the relevant execution flow, and use `impact` only when callers or downstream dependencies matter.

Check the graph's suggested path against logs and code; it cannot prove a root cause. Develop a falsifiable explanation, make the smallest authorized repair and run the affected check. Missing reproduction access does not prevent useful static analysis. Use `rg` when the graph fails or omits the code.

Follow the current development scope; this navigation skill does not launch a second debugging pipeline or architecture review.
