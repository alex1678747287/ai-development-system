# Specification Source Routing

Use this reference when a repository has more than one rule, product, design or implementation document. The goal is to answer two questions before editing: which document governs this question, and which evidence proves the result.

## Read in this order

1. Read the repository `AGENTS.md` and any nearer directory rules. These govern repository engineering constraints, security, architecture, commands and file ownership.
2. Read the repository index or `aiDoc/README.md` to find the current product, technical and change documents. Indexes route; they do not silently override a current contract.
3. Read the task-specific PRD/RPD, menu or feature specification, active OpenSpec change, and relevant technical contract. Prefer the most specific document that is marked current and applies to the requested scope.
4. Inspect source, tests, runtime output and the requested UI/API readback. Documents describe intent; these artifacts establish what is actually implemented and working.

## Which source answers which question

| Question | Authoritative source |
| --- | --- |
| Security, authorization, tenant isolation, architecture, commands and repository boundaries | `AGENTS.md` and nearer project rules |
| Overall product scope, goals and release boundary | Current PRD/RPD, using the repository's actual naming |
| Page, field, permission, state and acceptance behavior | The most specific current menu or feature specification |
| Current implementation scope and change tasks | The applicable OpenSpec `proposal.md`, `design.md`, `specs/**/spec.md` and `tasks.md` |
| Stable technical contracts and module relationships | Current `aiDoc` technical documents or equivalent project contracts |
| Interaction reference | Prototype/demo, with no assumption that it proves API or backend behavior |
| Actual behavior | Current source, tests, runtime/API output and authenticated browser readback |
| Examples, indexes and historical notes | Patterns or navigation only unless explicitly marked as the current contract |

Do not apply a blanket rule such as “AGENTS overrides every product document.” Resolve conflicts by domain: repository safety and architecture follow project rules; product semantics follow the current product specification; change mechanics follow the applicable OpenSpec; actual behavior is reported from the code and evidence. If a material conflict remains, name the two sources and pause only the dependent edit while continuing independent inspection.

## Route the task

- If an active OpenSpec change matches the requested scope, use its proposal/design/spec/tasks as the implementation contract and keep it linked to the product spec. Update only the portions the user authorized.
- For a small or medium change with no matching OpenSpec, implement directly against the project rules and current product/technical specs. Do not initialize OpenSpec just to satisfy this skill.
- For a large product behavior change, or when the project explicitly requires OpenSpec, use the project's existing OpenSpec process. Do not create a second planning system. A long technical migration uses the project's ExecPlan when that is its established process.
- During product review, use the existing product-review workflow and synchronize confirmed decisions to the existing product spec, prototype or active change. Do not create a parallel PRD.

## 开发中变更与防偏离

1. 区分用户定案、探索建议和实现偏差。允许自主查证、可逆试验和范围内选型。试验失败或发现更优做法不自动改变目标。若实现误偏离明确要求，直接修正本次偏差，不倒改文档使其看似合规，不覆盖他人改动。
2. 用户已明确改方向，不重复确认。原方案不可行但替代方案未定时，先说明限制、可选方案及影响，只询问改变用户结果、公共契约、成本或权限的未决选择，其余继续。既有安全与操作授权边界保持。
3. 仅沿受影响链路核对。产品行为与验收条件归当前 PRD/功能规格；技术约束与接口归架构或契约；拆分、依赖与状态归原任务源。只有对应事实变化且在文档维护授权内才局部更新，其他位置引用；无影响不动。无权写的资料给出具体待同步项，不宣称已同步。不为此创建第二份文档或更改历史归档。
4. 关键转向在原记录标明来源、取代项和影响，通知方式遵守外发权限。受影响的旧结论标为待复验，保留原证据和仍有效的结果。恢复、并行汇合与交付前对照最新决定、实际差异和验收条件；旧任务失效就停止对应动作，避免旧会话覆盖新方案。仅汇报实际差异、未验证项和后续动作。

## Before creating a document

First search the repository's document map or registry and inspect nearby `AGENTS.md`, indexes and existing specs. If a document already owns the fact, update it or link to it. Do not create a second PRD/RPD, duplicate technical contract, standalone decision log or alternate OpenSpec for the same scope. If the repository has no document map, add the smallest ownership table to its project `AGENTS.md` only when project-document maintenance is authorized; otherwise keep the map in the task conversation.

Keep the document map in the task conversation: applicable rules, product source, technical source, active change (if any), and the evidence that will close the work. Create or rewrite project documents only when the user or project process authorizes that maintenance. Track completion separately for product decision, spec update, code implementation, tests, runtime/browser verification and business acceptance; one state does not imply the others.
