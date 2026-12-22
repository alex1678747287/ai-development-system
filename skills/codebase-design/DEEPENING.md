# Assess a Module Boundary

Start from a concrete maintenance or correctness problem in the requested area. Read representative callers and the implementation. Explain which complexity the interface hides, which details leak and how a proposed change improves the actual next task.

Compare preserving the current design against a focused refactor. Include compatibility, migration and failure risks. Do not remove an adapter solely because it has one implementation or move code solely to make a diagram look simpler.

Only implement or write an architecture report when requested. Useful follow-ups remain suggestions outside the current repair scope.
