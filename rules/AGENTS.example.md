# 项目级 AI 研发入口模板（仓库根目录 `AGENTS.md`）

> 将本模板复制到业务仓库根目录并重命名为 `AGENTS.md`，只保留**本仓库的真实事实**；通用工作流、安全红线与分级标准统一由全局 `~/.agents/AGENTS.md` 与 `ai-engineering-workflow` 负责，不在项目里重复抄写全量全局规则。

## 1. 工作流与文档地图（单一权威真源）

- 仓库开发、项目接入、范围校验与交接统一使用 `ai-engineering-workflow`（`Adopt` / `Implement` / `Govern`）。
- **产品需求与页面口径**：`<填写实际路径，如 docs/PRD.md 或 aiDoc/product/README.md>`
- **技术架构与接口契约**：`<填写实际路径，如 aiDoc/README.md>`
- **需求/迭代任务真源**：`<已接入禅道填 ZenTao #<ID>；未接入禅道填 GitLab Issues>`
- **重大产品行为变更**：`<如使用 OpenSpec，填 openspec/changes/<change-id>/；长重构填 ExecPlan>`
- 新建规格、计划或决策文档前先查上述文档地图；已有正文就更新或引用，不创建平行副本。

## 2. 项目事实与目录职责

- 技术栈：`<如 Go 1.24 + Gin + GORM / React 19 + TypeScript + Semi Design>`
- 核心目录：
  - `<入口层目录>`：路由、参数校验、响应组装（不堆核心业务逻辑）
  - `<业务层目录>`：领域规则、权限与事务编排
  - `<数据层目录>`：持久化查询、数据隔离
  - `<前端页面与公共组件目录>`：遵循项目既有设计令牌与组件库，禁止写死色值/px 字号/数字 z-index/`!important`
- 脆弱区域与历史雷区：`<列出真实不能随意改动的模块、鉴权/租户隔离点、不可逆迁移表>`

## 3. 常用命令（仅填已核实存在的真实命令）

- 启动本地开发：`<真实命令>`
- 编译 / 类型检查：`<真实命令>`
- 定向单测：`<真实命令>`
- 代码规范 / 样式检查：`<真实命令>`
- 跨模块代码图谱刷新：`gitnexus analyze --index-only`（只用本机 CLI，不走 MCP）

## 4. Agent-Ready 测试环境（4 项渐进就绪标准）

> 未全部具备不阻塞接入，按实际状态标明「已就绪 / 待补齐」，让 Agent 能自启动、自验证、自读报错：

- **一键启停隔离测试环境**：`<如 docker compose -f docker-compose.test.yml up -d，无则标待补齐>`
- **确定性测试数据与账号**：`<Seed 数据命令与固定非生产测试账号来源（用环境变量，不写明文密码）>`
- **最小冒烟命令（明确退出码 0/1）**：`<如 scripts/smoke.sh 或 curl 健康检查 + 关键接口断言>`
- **结构化错误日志位置**：`<如 docker compose logs / logs/app.log>`

## 5. 项目专属约束（可选，无则删去）

- 分支与发版约定：`<默认沿用全局规则：main 保护、dev-<username> 日常开发、MR 关联 ZenTao #<ID> 或 Closes #<iid>、发版打 vYYYY.M.D Tag>`
- 环境与部署门禁：`<如测试/生产发布方式、必须通过的 CI job、回滚基线留一清旧>`
- 跨宿主说明：若仓库同时存在 `CLAUDE.md` 或 `GEMINI.md`，只保留指向本文件的薄适配（`@AGENTS.md`），不维护第二份规则正文。
