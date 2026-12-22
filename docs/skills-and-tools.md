# 开发技能与工具总览

> 内置 Skills 清单与 [skills/manifest.json](../skills/manifest.json) 保持 100% 一致（共 62 个：36 Core + 26 Optional）。
>
> 通过 `bash scripts/install.sh` 统一落盘到 `~/.agents/skills/`，跨 Codex / Claude Code / Antigravity / DSH / Cursor 复用。

---

## 一、核心必装层（Core · 36 个，默认安装）

| Skill | 分类 | 作用 | 典型触发 |
|---|---|---|---|
| [`ai-engineering-workflow`](../skills/ai-engineering-workflow/SKILL.md) | `workflow` | 唯一工程总入口（`Adopt` / `Implement` / `Govern`），内置 `check_aidoc.py` / `check_scope.py` / `replay_scenarios.py`（改规则后用 Codex 真实回放关键场景） | 所有仓库接入、编码实现、范围校验与交接 |
| [`project-init`](../skills/project-init/SKILL.md) | `workflow` | 基于真实源码与脚本初始化或更新仓库 `AGENTS.md`，并默认触发 GitNexus 建图 | 初始化或整理项目 AI 指导文档 |
| [`new-project`](../skills/new-project/SKILL.md) | `planning` | 新项目或大功能三闸确认（需求 `F-x`/`AC-x` → 设计 → 任务），确认前不写实现代码 | 启动新项目或范围不清的 L 级功能 |
| [`grilling`](../skills/grilling/SKILL.md) | `planning` | 存在会改变实现方向的重大分歧时，一次一问带推荐项收敛决策 | M/L 级需求存在关键假设冲突 |
| [`product-review-dialogue`](../skills/product-review-dialogue/SKILL.md) | `planning` | 按菜单、页面、字段、权限与异常逐项带建议核对产品并沉淀规格 | 逐项核对原型、菜单或页面行为 |
| [`to-spec`](../skills/to-spec/SKILL.md) | `planning` | 将已确认需求收敛写入项目既有规格体系，不另建平行副本 | 明确要求更新或沉淀规格 |
| [`codebase-design`](../skills/codebase-design/SKILL.md) | `architecture` | 分析模块边界、依赖方向、接口与可测试性取舍 | 模块或公共接口设计 |
| [`domain-modeling`](../skills/domain-modeling/SKILL.md) | `architecture` | 澄清核心业务概念、实体边界、状态流转与不变量 | 领域概念不清或新建核心业务模型 |
| [`improve-codebase-architecture`](../skills/improve-codebase-architecture/SKILL.md) | `architecture` | 评估目标架构区域的维护痛点并提出聚焦重构方案 | 评估或重构既有代码架构 |
| [`software-architecture`](../skills/software-architecture/SKILL.md) | `architecture` | 系统选型、模块归属、依赖方向与变更耦合分析 | 划分模块、评估服务拆分、检查 Git 共改历史或 Go 直接导入 |
| [`api-and-interface-design`](../skills/api-and-interface-design/SKILL.md) | `architecture` | 接口契约、数据与状态归属、兼容性和设计模式选型 | 修改接口、跨模块协作或引入新的业务状态 |
| [`clean-code`](../skills/clean-code/SKILL.md) | `engineering` | 命名、复杂条件、错误传播和项目语言规范 | 编写或评审业务逻辑，按仓库现有工具检查格式 |
| [`safe-refactoring`](../skills/safe-refactoring/SKILL.md) | `engineering` | 对照新旧行为和副作用，验证兼容与回退 | 替换关键算法、迁移读写路径或拆分遗留模块 |
| [`reliability-engineering`](../skills/reliability-engineering/SKILL.md) | `engineering` | 校验幂等、异步故障恢复、版本兼容和回退条件 | 重复回调、任务重试、并发写入或新旧版本混用 |
| [`last30days`](../skills/last30days/SKILL.md) | `engineering` | 汇总近 30 天公开讨论与反馈，需 Python 3.12+ | 近期口碑、趋势、社区对比 |
| [`research`](../skills/research/SKILL.md) | `engineering` | 基于一手文档、源码与可复现证据回答工程技术问题 | 技术调研与源码核实 |
| [`diagnosing-bugs`](../skills/diagnosing-bugs/SKILL.md) | `engineering` | 通过日志证据、可证伪假设与有界实验定位复杂/间歇性 Bug 根因 | 普通修复失败或疑难故障排查 |
| [`code-review`](../skills/code-review/SKILL.md) | `engineering` | 审查指定 diff 的正确性、需求缺口与边界风险（默认只读） | 代码评审或 MR 自检 |
| [`tdd`](../skills/tdd/SKILL.md) | `engineering` | 测试先行红-绿-重构循环 | 仅明确要求 TDD 时使用 |
| [`prototype`](../skills/prototype/SKILL.md) | `engineering` | 构建最小可运行原型验证具体交互或状态模型假设 | 大改版或复杂交互先验方案 |
| [`resolving-merge-conflicts`](../skills/resolving-merge-conflicts/SKILL.md) | `engineering` | 保留双方业务意图并验证结果，安全解决 Git 合并/变基冲突 | 处理 Git 合并或变基冲突 |
| [`gitnexus-cli`](../skills/gitnexus-cli/SKILL.md) | `navigation` | 统一收口的 GitNexus 本机 CLI 入口（内置 exploring / impact-analysis / debugging / refactoring / pr-review / guide 六个参考），**禁用 MCP** | 跨文件调用链、影响面、重构与初始化建图 |
| [`context7-mcp`](../skills/context7-mcp/SKILL.md) | `docs` | 通过 Context7 MCP 按项目锁定版本单概念核对第三方库官方文档 | 引入新依赖、升级框架或查库报错 |
| [`explain-interface`](../skills/explain-interface/SKILL.md) | `frontend` | 拆解参考界面的结构、布局与样式构建方式（点名时使用） | 按任务需要启用 |
| [`variant`](../skills/variant/SKILL.md) | `frontend` | 在真实页面中对比同一组件的多个实现变体（点名时使用） | 按任务需要启用 |
| [`ui-craft`](../skills/ui-craft/SKILL.md) | `frontend` | 把“丝滑/高级”等模糊质感词转成具名技法、具体规格与可证伪检查 | 按任务需要启用 |
| [`apple-design`](../skills/apple-design/SKILL.md) | `frontend` | 新项目界面设计、Apple HIG 风格、令牌和可访问性检查 | 按任务需要启用 |
| [`heterogeneous-review`](../skills/heterogeneous-review/SKILL.md) | `quality` | 跨模型只读审查，独立查找反例并核对证据 | 按任务需要启用 |
| [`interface-review`](../skills/interface-review/SKILL.md) | `frontend` | 按改动范围审查界面与交互 | 按任务需要启用 |
| [`state-machine`](../skills/state-machine/SKILL.md) | `frontend` | 在临时页面逐个验证界面状态 | 按任务需要启用 |
| [`taste-design`](../skills/taste-design/SKILL.md) | `frontend` | 基于真实产品上下文生成面向 Google Stitch 的语义化 `DESIGN.md` | 营销页/落地页或点名时出方向稿的第一步 |
| [`design-fidelity`](../skills/design-fidelity/SKILL.md) | `frontend` | 按图片、截图、HTML、URL 或 Figma 选定稿 1:1 忠实落地并同视口截图对比 | 按图还原或选定 Stitch 稿后落地 |
| [`ux-auditor`](../skills/ux-auditor/SKILL.md) | `frontend` | 在真实浏览器中检查已实现页面的布局、核心操作路径、状态反馈与可用性 | 新页面、核心流程或大布局改动验收 |
| [`ui-check`](../skills/ui-check/SKILL.md) | `frontend` | 3 个实用脚本：文字截断/溢出检测、新增写死样式检测、Stitch 大文件上传/等待/下载 | 前端改动自检或配合 Stitch 出稿 |
| [`stylelint-audit`](../skills/stylelint-audit/SKILL.md) | `frontend` | 对目标 CSS 文件只读扫描重复规则、语法与布局隐患（内置 `scripts/check-css`） | 排查或审查样式表质量 |
| [`gitlab-cicd-project-delivery`](../skills/gitlab-cicd-project-delivery/SKILL.md) | `delivery` | 用 `glab` + `git` 管理 `dev-<username>` 分支、MR 关联 `ZenTao #<ID>`、CI/CD、版本 Tag `vYYYY.M.D` 与备份留一清旧 | GitLab 分支、MR、流水线、发布与回滚 |

---

## 二、按角色与场景选装层（Optional · 26 个）

通过 `bash scripts/install.sh --profile all` 全量安装，或用 `--group <分类>` / `--only <名称>` 按需安装。

| 分类（`--group`） | 包含 Skills | 适用场景 |
|---|---|---|
| `frontend`（2 个） | [`web-design-guidelines`](../skills/web-design-guidelines/SKILL.md)、[`antd-design-system`](../skills/antd-design-system/SKILL.md) | 无障碍审计，已选用 Ant Design 的项目 |
| `design-tools`（7 个） | [`design-md`](../skills/design-md/SKILL.md)、[`enhance-prompt`](../skills/enhance-prompt/SKILL.md)、[`extract-design-md`](../skills/extract-design-md/SKILL.md)、[`generate-design`](../skills/generate-design/SKILL.md)、[`manage-design-system`](../skills/manage-design-system/SKILL.md)、[`figma`](../skills/figma/SKILL.md)、[`figma-code-connect-components`](../skills/figma-code-connect-components/SKILL.md) | Google Stitch MCP 出稿/设计系统管理与 Figma MCP 设计转译 |
| `browser`（4 个） | [`playwright`](../skills/playwright/SKILL.md)、[`playwright-interactive`](../skills/playwright-interactive/SKILL.md)、[`agent-browser`](../skills/agent-browser/SKILL.md)、[`chrome-cdp`](../skills/chrome-cdp/SKILL.md) | 真实浏览器端到端检查、无障碍树 `@eN` 轻量无头自动化、已登录 Chrome CDP 调试 |
| `quality`（2 个） | [`check-drift`](../skills/check-drift/SKILL.md)、[`deploy-precheck`](../skills/deploy-precheck/SKILL.md) | 对照 `openspec/project.md` 查需求漂移；部署前只读体检（编译/测试/密钥/Docker）输出 go/no-go |
| `backend-go`（7 个） | [`golang-concurrency`](../skills/golang-concurrency/SKILL.md)、[`golang-context`](../skills/golang-context/SKILL.md)、[`golang-database`](../skills/golang-database/SKILL.md)、[`golang-error-handling`](../skills/golang-error-handling/SKILL.md)、[`golang-observability`](../skills/golang-observability/SKILL.md)、[`golang-project-layout`](../skills/golang-project-layout/SKILL.md)、[`golang-testing`](../skills/golang-testing/SKILL.md) | Go 并发、Context、数据库、错误处理、可观测性、项目目录与测试规范 |
| `database`（1 个） | [`database-optimizer`](../skills/database-optimizer/SKILL.md) | 慢查询分析、执行计划解读、索引设计与锁竞争优化 |
| `assistants`（2 个） | [`zcode-cli`](../skills/zcode-cli/SKILL.md)、[`opencode-assistant`](../skills/opencode-assistant/SKILL.md) | 通过 `zcode-agent` MCP 委派后台长任务；通过 OpenCode CLI 做脱敏对抗审查（本机配置参考 `config/opencode.example.json`） |
| `meta`（1 个） | [`writing-great-skills`](../skills/writing-great-skills/SKILL.md) | 团队编写高信噪比、跨宿主可复用新 Skill 的结构与触发规范 |

---

## 三、不直接入库的外部扩展与平台能力边界

以下工具因自带大型打包产物（数 MB 至数十 MB）或强绑定企业云/IM 权限，不塞进本仓库正文，按岗位从各自官方或公司仓库独立安装：

| 类别 | 工具 / 技能族 | 使用边界与来源 |
|---|---|---|
| **重型架构图与代码讲解** | `archify` / `archify-pr`、`diagram-design` | 自带独立静态包，按需从上游装入 `~/.agents/skills/`；全局规则默认 `[archify explainer: on-demand]`，仅明确要求时触发 |
| **云平台与 AI 基础设施** | `arkcli-*`、`volcengine-*`、`agentkit-cli`、`veadk-agent-development` | 算法、AI 工程与云运维按需安装；涉及计费与变更操作须单独授权 |
| **飞书 / 企业微信办公协同** | `lark-*`（`lark-cli`）、`wecomcli-*`（`wecom-cli`） | 外部发消息、改写云文档、发起审批均属外部写操作，必须显式确认 |
| **办公文件与公开研究** | `pdf` / `docx` / `xlsx` / `pptx` / `agent-reach` | 外部文档仅作参考输入，不能替代当前代码事实 |
| **专项流程插件** | `Superpowers` 系列 | 默认关闭，仅在用户明确点名时启用，不与 `ai-engineering-workflow` 叠跑 |

> **能力核实铁律**：配置存在或索引写了名字不等于可用；所有工具与 MCP 以当前会话实际加载 + 一次安全只读探测为准。
