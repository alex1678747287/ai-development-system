# GVA 机制与可复用边界

以下为 2026-09-14 整理的 GVA 来源快照。下面的路径相对于 GVA 仓库，用于追溯来源；使用本技能不要求本机有 GVA，也不传播其环境配置。表中的源码和 CI 结论只代表当时记录；要描述当前实现仍须读取对应文件，不把本参考视为本轮已验证的证据。

## 真正限制 AI 的机制

| 机制 | GVA 原始证据 | 可复用方式 |
| --- | --- | --- |
| 规则真源和分层读取 | `AGENTS.md`、`aiDoc/README.md`、`.codex/rules/project_rules.md` | 入口短，细则按任务读取；适配层不各自维护规则 |
| 每层职责和禁止路径 | `aiDoc/modules/backend-layer-rules.md` | 明确参数来源、身份透传、业务归属及错误后果 |
| 参考文件的职责白名单 | `aiDoc/examples/plugin/full-plugin-example.md` | 限定历史实现能参考的文件与职责，排除旧版和内部工具范本 |
| 模板与示例联动 | `aiDoc/modules/plugin-development.md`、`server/resource/plugin/` | 改生成规则同时覆盖模板，避免再次生成旧写法 |
| 公共工具和测试辅助 | `aiDoc/frontend-backend/frontend-utils.md`、`server/internal/testutil/doc.go` | 指明公共封装和清理语义，避免重复实现与并行污染 |
| 跨端契约 | `aiDoc/frontend-backend/boundary.md` 和专题合同 | 写清字段、身份、空值、状态、版本和错误，不只列路由 |
| 文档/模板/源码一致性 | `server/initialize/router_chain_test.go` | 从代码解析真源，实际插件、模板及复述规则的文档自动纳入检查 |
| 架构和产品界面约束 | `merchant-web/scripts/check-architecture.mjs`、`check-customer-language.mjs`、`check-design-system.mjs` | 明确约束转成有范围的检查，不只靠 AI 自觉 |
| 检查入口接入 | `merchant-web/package.json`、`.gitlab-ci.yml` 的 `merchant_validate`、`server_test` | CI 确有调用；未读取某次流水线结果就不宣称通过 |
| 需求与稳定决定分开 | `aiDoc/memory/business/README.md`、`TEMPLATE.md`、`long-term/README.md` | 单一意图一文件，索引与正文分开，交接保留约束和证据 |
| 工具实际能力验证 | `aiDoc/modules/gva-mcp-local.md`、`server/mcp/gva_analyze.go` | 握手、清单、上游调用分开；“分析”也可能写入和删除 |
| 历史资料退出当前入口 | `aiDoc/archive/README.md` | 已替代资料保留追溯关系，不继续作为开发要求 |

## 不照搬的内容

- Go/Gin/GORM 的分层名、`enter.go`、Casbin、租户回调、Vue/React/Semi、请求字段和端口属于 GVA 实现，不是通用要求。
- GVA 的插件编辑前必读机制适用于其复杂插件。复用“按触发条件读准确资料”，不把每次小改动升级为同等检查量。
- GVA 的业务记忆自动写入要求只作用于已启用的协作制度；其他项目先明确记录方式，避免与 Issue 或全局记忆规则冲突。
- GVA 的 `CLAUDE.md` 仍有重复工程细节、旧分支描述及自动生成的 GitNexus MCP 强制规则；不能因为名为适配层就认为已去重或当前有效。
- 部分索引只有路径文本，部分大契约文件混有众多功能细节。新项目用可解析相对链接和专题文档，不复制这些维护负担。
- 该次文档盘点还发现：ZCode 长期记忆仍写旧 `zcode_ask`；主题参考与组件规范对透明度后缀的要求不一致；点触说明要求在会话粘贴 Token；长期约定重复了模块规则。它们是核对漂移的案例，不是新项目需要继承的约束，也不代表已修复。
- 架构脚本以导入匹配为主，不能覆盖全部动态/相对引用；设计词表只针对特定商家界面。检查存在或某次通过不能证明不存在全部同类问题。
- `gva_analyze` 源码实际调用目录删除和数据库清理。只读研究不能调用它；工具名字和自述不能替代行为判断。

## 完整性判据

另一个 AI 接到任务，应能回答：读哪些当前资料、修改哪个模块、调用哪个公共能力、哪些路径不能走、如何证明结果、哪些文档应随变化更新、下次从哪里继续。

只有目录树和“遵守规范”仍不完整；所有任务都必须通读全部资料并运行所有检查，也失去了按任务加载的价值。
