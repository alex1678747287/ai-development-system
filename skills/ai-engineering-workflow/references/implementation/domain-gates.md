# Domain Gates

Apply only the gates that match the changed behavior. They add risk-specific evidence; they do not turn every task into a full product or release review.

| Domain | Check before editing | Minimum evidence before completion |
| --- | --- | --- |
| Product | User, job, permission, states, primary action and success signal are clear; unresolved behavior goes through the product review path. | Accepted product source or decision, plus the observed behavior or explicit not-applicable boundary. |
| Frontend | Read the product gate. Preserve loading, empty, error, permission-denied and success states; use real project components and data contracts. | Focused type/build or component check and the affected browser flow when the user asked for a working clickable result. |
| Backend | Trace the entry point, service, data boundary and all relevant callers. Check validation, authorization, tenant/data isolation, idempotency, transactions and error paths where applicable. | Focused test or direct invocation that exercises the changed contract and relevant failure path. |
| Operations | Confirm environment, target, rollback path, backup or migration safety, health signal and external read-back before any authorized side effect. | Command output or deployment record tied to the current artifact, then health and business read-back where applicable. |

The minimality gate cannot waive a domain gate. A shorter diff is not evidence that a product state, security check or rollback path can be removed.
