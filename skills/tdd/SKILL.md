---
name: tdd
description: "Use test-first development when the user explicitly requests TDD or a red-green implementation loop."
---

# Test-First Development

Identify the requested observable behavior and the existing public interface or project test boundary. Use available contracts and tests rather than asking the user to approve every test location. Ask only when an unresolved behavioral contract would materially change the implementation.

Use one useful failing behavior test, make the smallest implementation pass, and repeat for the next relevant behavior. Confirm the initial failure is caused by the missing behavior rather than broken setup. Keep tests resilient to internal refactoring; avoid asserting private implementation steps or tests that reproduce the same algorithm as the code.

Existing tests may already demonstrate the regression; extend or reuse them instead of adding duplicates. Integration-test requests alone do not mandate TDD. Broaden test coverage only within the agreed behavior and the global verification policy.

Refactor within the affected scope when it improves the implementation while keeping tests green; no separate review pipeline is required. Read [test examples](tests.md) or [mocking guidance](mocking.md) only when choosing assertions or an external-system test boundary.
