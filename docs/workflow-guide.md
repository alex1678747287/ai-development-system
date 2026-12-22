# AI 开发工作流与工具配置

> 适用范围：Codex / Claude Code / Antigravity / DSH / Cursor 及其他 AI 编程工具
>
> 端到端全图流程与跨工具架构图维护在首页 [README.md](../README.md)；全局规则唯一真源见 [rules/AGENTS.team.md](../rules/AGENTS.team.md)，工作流主入口见 [skills/ai-engineering-workflow/SKILL.md](../skills/ai-engineering-workflow/SKILL.md)。

---

## 1. 四层解耦原则（避免规则漂移）

1. **全局规则唯一真源**（`~/.agents/AGENTS.md`）：只维护跨项目通用约束（7 大节，13KB 预算：加一条须删或并一条，`validate_repo.py` 机检）。个人偏好放 `~/.agents/AGENTS.local.md`。
2. **各宿主薄适配层（默认备份覆盖、拒绝两套并存）**：安装脚本会先将 Codex（`AGENTS.md`/`AGENTS.override.md`）、Claude Code（`CLAUDE.md`/`rules/*.md`）、Antigravity（`GEMINI.md`/`config/rules/*.md`）本地原有旧规则统一备份到 `~/.agents/backups/<timestamp>/`，再覆盖为团队唯一入口，**绝不维护第二套全量规则**。
3. **项目事实真源**（业务仓库根目录 `AGENTS.md` + `aiDoc/`）：只维护本项目的目录分层、启动/测试命令、接口契约与文档地图。
4. **共享工程 Skills 与真实执行工具**：以 `ai-engineering-workflow` 为总入口，配合 CLI/MCP 获取可复核的分层证据。

---

## 2. 全局规则七大支柱（`rules/AGENTS.team.md`）

| 章节 | 核心铁律 |
|---|---|
| **1. 默认克制与成品交付** | 简体中文、结论先行；默认 S 档最小正确改动且交付可用成品；纯提问不顺手改代码；行动请求推进到交付或明确阻塞。 |
| **2. 安全与授权红线（始终生效）** | 未经明确要求，不 `commit`、不 `push`、不开 MR、不部署、不发外部消息、不删数据、不改范围外文件；保护未提交现场；授权不跨界。 |
| **3. 自我验证与诚实汇报** | 改动必编译/类型/定向验证；UI 必真实运行或截图自检；修 Bug 后做同源有界 `rg`；代码审查报告全部有据发现（不按严重度预过滤）；结论附文件路径与行号，未验证项直说“未验证”。 |
| **4. 任务分级、分支与治理** | S 直接做、M 发“开工三行”后直接推进、L 只确认未定方案，同范围已有决定沿用、新项目走 `new-project` 三闸；日常在 `dev-<username>` 开发经 MR 合 `main`；仅大且独立切片才多 Agent 并行（独占边界/隔离 `worktree`、不自查产出、主会话核总 diff）；谁建谁清；**CI/CD 备份留一清旧与垃圾清理**。 |
| **5. 代码结构与客户可见前端** | 入口→业务→数据分层、复用同类实现；新页先写 `Product Read`；严禁用户可见文案出现 MVP/TODO/Mock/接口名等开发元话语；样式只用设计令牌，交付前跑 `ui-check`。 |
| **6. 工具偏好与模型分工** | GitNexus 只用 CLI；禅道管需求工时、GitLab 管代码发布；查库优先 Context7；新项目界面用 `apple-design`，营销页才用 Stitch MCP 出方向稿；外部模型建议须回源码核实；主会话不擅换模型，子 Agent 不默认 `xhigh/max`。 |
| **7. 各宿主专属差异** | Antigravity / Codex / Claude Code / Cursor 仅各自承载宿主特有差异，共享同一真源。 |

---

## 3. 按场景选工具与分层证据口径

### 3.1 场景路由

| 工作场景 | 主入口 | 按需辅助 Skill / 工具 | 完成信号 |
|---|---|---|---|
| **项目初始化 / 接入** | `ai-engineering-workflow`（`Adopt`：实施时点名、要求接入或自有仓首次 M/L 且缺根规则时触发） | `project-init`、`gitnexus-cli`、`check_aidoc.py` | `AGENTS.md` + `aiDoc/` 链接全通；GitNexus 索引与代表性查询通过 |
| **新项目或大功能立项** | `new-project` | `grilling`、`domain-modeling`、`to-spec` | 需求（`F-x`/`AC-x`）→ 设计 → 任务三闸复用同范围已有确认，补齐未定项后开工 |
| **逐项确认产品原型** | `product-review-dialogue` | `prototype`、`heterogeneous-review` | 字段、操作、权限与异常拍板并回写唯一规格源 |
| **日常编码实现** | `ai-engineering-workflow`（`Implement`） | `gitnexus-cli`、`context7-mcp`、`codebase-design` | 改动落在所属分层、每行改动可追溯到需求、定向检查与 `scripts/verify --quick` 通过 |
| **架构及接口设计** | `software-architecture`、`api-and-interface-design` | `domain-modeling`、`codebase-design` | 明确数据归属和依赖方向，核对受影响调用方及兼容路径 |
| **业务逻辑与重构** | `clean-code`，保持行为时用 `safe-refactoring` | 现有格式检查和定向测试 | 解释新旧结果差异，避免真实副作用执行两次 |
| **并发与故障恢复** | `reliability-engineering` | 原任务回读、隔离故障样例 | 核对状态与副作用次数，结果未知时避免盲目重试 |
| **前端设计与还原** | `frontend-product-gate`（主工作流内） | 新项目产品界面：`apple-design`；营销落地页：`taste-design` + Stitch MCP；有稿：`design-fidelity` | 新项目新页/改版出 2 个构图稿选定，日常维护不出稿；营销页出 2–3 个方向稿；有稿同视口截图对比 |
| **前端开发后验收** | `ux-auditor` | `ui-check`、`stylelint-audit`、`playwright`/`agent-browser`/`chrome-cdp` | 真实浏览器跑通主路径与异常态，无截断、溢出或新增写死样式 |
| **多 Agent 并行拆活与外援** | 主会话总控 + 宿主子 Agent（`git worktree` / `workspace: "share"`） | `zcode-cli`（`zcode-agent` MCP）、`heterogeneous-review`、`check_scope.py` | 派单写清目标/独占文件边界/交付物/验证；子 Agent 不默认 `xhigh/max`；主会话合并亲自核总 diff 与源码，谁建谁清删临时 worktree |
| **代码审查（Code Review）** | `code-review`（主 Agent 只读审查） | `gitnexus-cli`（`detect-changes`/`impact`）、按需 `heterogeneous-review` | 按四要素（文件行号/触发条件/影响/违反行为）报全部有据发现；查未改动上游调用方；禁子 Agent 自查；MR 默认非作者审核 |
| **疑难 Bug 排查** | `diagnosing-bugs` | `gitnexus-cli`、`tdd`（仅明确要求时） | 通过有界实验定位可复现根因 + 修复验证 + 同源 Bug 有界 `rg` 排查 |

### 3.2 证据分层（严禁互相替代）

| 层级 | 证明了什么 | 不能替代什么 |
|---|---|---|
| **1. 规格/设计确认** | 目标与边界达成一致 | 不能替代代码已实现 |
| **2. 静态/单测通过** | 编译、类型与局部逻辑正确 | 不能替代真实服务运行与页面可用 |
| **3. 范围门禁通过**（diff 逐行可追溯；有受保护脏文件或并行切片时 `check_scope.py`） | 未越界修改范围外文件 | 不能替代功能正确性 |
| **4. 真实运行与浏览器检查** | 页面渲染正常、主流程可走通、无溢出截断 | 不能替代持久化落库与外部回读 |
| **5. 外部回读 / 生产冒烟** | 目标版本上线、健康检查与关键业务读写成功 | 不能替代未测边界权限或业务终审 |

---

## 4. 团队成员详细配置、更新与业务仓接入

### 4.1 安装与更新常用参数

```bash
# 跨平台标准安装（macOS / Linux / Windows 通用，默认 35 个 Core 技能 + 自动检测宿主）
python3 scripts/install.py --username <你的GitLab用户名>

# macOS / Linux 也可直接用薄包装脚本（效果完全等价）
bash scripts/install.sh --username <你的GitLab用户名>

# 全量安装（全部 61 个技能，自动跳过与 Antigravity 已装插件重名的技能）
python3 scripts/install.py --profile all

# 按角色追加分类（严格校验合法分类：frontend / design-tools / browser / quality / backend-go / database / assistants / meta）
python3 scripts/install.py --group backend-go --group database

# Windows 无软链权限或希望全副本隔离时，可显式指定 --host-mode copy（默认 auto 会自动降级）
python3 scripts/install.py --host-mode copy

# 供 AI Agent 自动化接入读取结构化结果
python3 scripts/install.py --dry-run --json
python3 scripts/install.py --json
python3 scripts/doctor.py --json

# 团队后续更新规范时，一行同步（不会覆盖你的 ~/.agents/AGENTS.local.md）
git pull --ff-only && python3 scripts/install.py
```

> 详细跨宿主规则加载、Hooks、MCP 路径与写跨宿主 Skill 的规范，见 [tool-compatibility.md](../skills/ai-engineering-workflow/references/tool-compatibility.md)。

### 4.2 配套 CLI 与 MCP 安装（按需一次配置）

| 工具 | 作用 | 安装 / 配置方式 | 核验命令 |
|---|---|---|---|
| **Git & `glab`** | GitLab 协作、MR 与 CI/CD | `brew install glab` 后 `glab auth login --hostname gitlab.example.com` | `glab auth status` |
| **GitNexus CLI** | 跨模块代码图谱（**只用 CLI，不配 MCP**） | 全局安装 `gitnexus`（1.6.5+） | `gitnexus --version` |
| **Context7 MCP** | 查询第三方库/框架当前版本官方文档 | 各宿主注册 Context7 MCP（Stdio 或 Streamable HTTP） | 调用 `resolve-library-id` |
| **Google Stitch MCP** | 营销页/落地页或点名时出 2–3 个方向稿 | 注册 `https://stitch.googleapis.com/mcp`，本机设置环境变量 `STITCH_API_KEY` | 调用 `list_projects` |
| **浏览器验收工具** | 前端真实渲染与 `ui-check` 溢出截断检查 | 按需安装 Playwright / `agent-browser` / Chrome 远程调试 | `node --version` |
| **Stylelint CLI** | 配合 `stylelint-audit` 检查 CSS 样式隐患（前端可选） | `npm i -g stylelint`（或使用项目自带 lint 命令） | `stylelint --version` |

### 4.3 给具体业务仓库接入这套体系（按四阶段门禁落地）

完整分阶段触发规则与内置零依赖资产见 [lifecycle-gates.md](../skills/ai-engineering-workflow/references/lifecycle-gates.md)：

1. **初始化 / Adopt 接入**：实施任务中点名调用 `ai-engineering-workflow`（Claude Code `/ai-engineering-workflow`、Codex `$ai-engineering-workflow`、Antigravity 或 DSH 直接点名）时，未接入的 Git 代码仓先完整接入再做事；说“接入/初始化”或在自有仓库首次做 M/L 任务且缺根目录 `AGENTS.md` 时做最小 Adopt；S 任务不写接入文件，只在交付末尾提示一行。接入时建立/更新根目录 `AGENTS.md`（参考 [rules/AGENTS.example.md](../rules/AGENTS.example.md)）与 `aiDoc/` 文档地图，默认登记 **4 项 Agent-Ready 测试环境就绪度**（有则写实、无则标「待补齐」，不虚构命令）与**故障反哺落点**（不建空台账）；纯问答、只读评审、非代码目录、第三方仓库与已接入仓不误触发；
2. 若仓库存在 `CLAUDE.md` 或 `GEMINI.md`，对照 [rules/adapters/](../rules/adapters/CLAUDE.project.example.md) 瘦身为薄适配（`@AGENTS.md`）；
3. 对已有源码的 Git 仓库运行 `gitnexus analyze --index-only` 并用代表性查询验收图谱；
4. **本地 Git 硬护栏**：先运行内置 `bash ~/.agents/skills/ai-engineering-workflow/assets/hooks/install-git-hooks.sh --repo <项目路径> --dry-run` 预览，用户确认后启用（点名调用本技能或明确要求配齐护栏时直接安装，已有钩子自动备份，`--uninstall` 可移除） `pre-commit`/`pre-push`，参考 [rules/hooks/README.md](../rules/hooks/README.md)；
5. 运行 `python3 ~/.agents/skills/ai-engineering-workflow/scripts/check_aidoc.py <项目路径>` 校验规则入口与链接完整性；
6. **日常故障反哺**：每次修完线上故障、测试回归或 AI 引发的 MR 打回，按 [docs/incident-feedback.md](incident-feedback.md) 沉淀 1 项最小防复发资产（`L1 单测/lint/Hook` > `L2 aiDoc 反例` > `L3 跨项目规则/压测`）；
7. **首次正式 MR / 首次真实部署前**：运行 `deploy-precheck` 把仍标「待补齐」的 Agent-Ready 项补绿、复查 Git Hooks 与回滚“留一清旧”基线，并核对 Runner 后基于内置 `assets/ci/gitlab-ci.business.example.yml` 适配启用 `.gitlab-ci.yml`。
