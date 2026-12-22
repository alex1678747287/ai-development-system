# AI 开发工作流

在 Codex、Claude Code、Antigravity 和 DeepSeek Harness 中复用同一套 [开发规则](rules/AGENTS.team.md) 和 [工作流](skills/ai-engineering-workflow/SKILL.md)。Cursor 可手动引用规则。分支名和工具偏好由每个人单独配置。

[快速安装](#install) · [使用示例](#examples) · [技能清单](docs/skills-and-tools.md) · [验证与维护](docs/workflow-guide.md)

<a id="examples"></a>
## 使用示例

安装只需要 Git 和 Python 3.9+。仓库协作、浏览器验收和模型互审按需配置。GitHub 项目无需接入 GitLab、禅道或任何内部服务。

| 直接告诉 AI | 预期行为 |
|---|---|
| 把保存按钮改成“保存设置” | 只改目标文案，运行相关检查 |
| 导出上限已定为 20，同步实现和现有文档 | 只更新受影响的规格和任务，保留旧证据并标明待复验 |
| `$last30days 过去 30 天开发者对本地 AI 编程工具有哪些反馈？` | 查询近期公开讨论，区分有证据的结论与未覆盖的来源 |
| 查一下当前任务进度 | 读任务原文，区分清单勾选和已经验收的结果 |
| 两个会话要同时改这个项目 | 核对分支、工作树与占用。写入冲突时隔离，完成后释放自己的登记 |

在未接入的 Git 代码仓中，实施请求点名 `$ai-engineering-workflow` 会先接入项目规则、文档地图和 Git 钩子。只读问题不触发接入。新产品界面默认使用 Apple Design，已有项目沿用自己的设计规范。

## 一、端到端 AI 编码全图流程（从需求到上线收尾）

> **Skills 是按需触发的方法，不是每次小改动都要全跑的重流水线。** 小改默认走 S 档直接交付，按契约、风险和未定方案选择流程，按改动内容选用架构设计、代码质量、重构和可靠性技能。

```mermaid
flowchart TB
    START["收到开发任务或需求"] --> READ["读项目 AGENTS.md · 文档地图 · Git 状态与 diff"]
    READ --> MODE{"选择 ai-engineering-workflow 模式"}

    MODE -->|"实施时点名 / 要求接入 / 自有仓首次 M·L 且缺根规则"| ADOPT["Adopt 模式：project-init + aiDoc + GitNexus 默认建图 + 4项登记 + 钩子 + check_aidoc.py"]
    MODE -->|"L 级或已有任务记录的 M 级"| GOVERN["Govern 模式：绑定已有 ZenTao #ID / OpenSpec / Issue + 任务状态"]
    MODE -->|"代码实现"| LEVEL{"按风险判定任务分级"}

    GOVERN --> LEVEL
    LEVEL -->|"S 级（默认）"| IMPL["直接做最小正确改动"]
    LEVEL -->|"M 级（方案明确的有界改动）"| KICK["发开工三行（目标·完成标准按步骤→验证·本次不做）后直接推进"]
    LEVEL -->|"L 级（新产品/跨端闭环/重大迁移或重构/公共契约变化）"| GATE["仅确认未定方案，复用已有决策，按受影响层分片验证"]

    KICK --> CLARIFY{"是否涉及未确认产品口径"}
    GATE --> CLARIFY
    CLARIFY -->|"是"| PRD["product-review-dialogue 逐项核对并沉淀规格"]
    CLARIFY -->|"否"| IMPL
    PRD --> IMPL

    subgraph BUILD["实现与专用工具链"]
        NAV["代码定位：已知位置用 rg · 跨模块调用链用 gitnexus-cli"]
        DOC["第三方库/API：Context7 MCP 或专属官方 MCP 核对当前版本"]
        FE{"涉及用户可见前端吗"}
        FE_REF["有选定图稿/HTML/Figma/参考网站：design-fidelity 按稿忠实还原"]
        FE_NEW["新项目产品界面：apple-design（新页/改版出 2 个构图稿选定）· 营销落地页：taste-design + Stitch 出 2-3 个方向稿"]
        FE_MNT["常规维护：沿用项目组件库与设计令牌 · 严禁开发元话语"]
        BE["后端/全栈：入口→业务→数据分层 · 查同类实现 · 疑难根因用 diagnosing-bugs"]
        PAR["多 Agent 并行（仅大且独立切片）：派单四要素 · 独占文件边界或隔离 git worktree · 不自查产出"]
        EXT["外部跨模型外援（按需）：zcode-agent MCP 长任务 / heterogeneous-review 脱敏对抗审查"]
        MERGE["主会话统一收口：合并分支并亲自复核总 diff 与源码证据"]

        NAV --> DOC
        DOC --> FE
        FE -->|"有参考稿"| FE_REF
        FE -->|"新页/改版无稿"| FE_NEW
        FE -->|"常规维护"| FE_MNT
        FE -->|"纯后端/非前端"| BE
        BE -.大任务独立切片.-> PAR
        BE -.按需外援.-> EXT
        PAR --> MERGE
        EXT -.待验证建议.-> MERGE
    end

    IMPL --> NAV

    subgraph VERIFY["分层自我验证、代码审查与门禁"]
        V_BE["编译/类型 + 定向单测 + 同源 Bug 有界 rg 排查"]
        V_FE["真实浏览器渲染 + ux-auditor + ui-check（截断/溢出/写死样式）"]
        V_SC["统一验证入口 scripts/verify --quick · 有受保护脏文件或并行切片时 check_scope.py"]
        V_CR["代码审查（code-review）：主 Agent 只读审 diff · gitnexus detect-changes 查未改调用方 · 报全部有据发现"]
        V_GN["本批改动了索引源码时：gitnexus analyze --index-only 刷新一次"]

        V_BE --> V_SC
        V_FE --> V_SC
        V_SC --> V_CR --> V_GN
    end

    FE_REF --> V_FE
    FE_NEW --> V_FE
    FE_MNT --> V_FE
    BE --> V_BE
    MERGE --> V_BE

    subgraph DELIVER["授权后交付与收尾（未经授权不执行外部写操作）"]
        D_ZT["已有任务系统或 Issues · 记录任务和验收进度"]
        D_GL["GitLab 交付（gitlab-cicd-project-delivery）：deploy-precheck 体检 → dev-user 提 MR（关联 ZenTao #ID）→ 非作者审核合 main"]
        D_TAG["正式发版：CI/CD 部署 · 打版本 Tag vYYYY.M.D · 冒烟回读 · 备份留一清旧与垃圾清理"]
        D_CLEAN["谁建谁清：合并后清理自己建的临时工作树与临时分支"]

        D_ZT --> D_GL --> D_TAG --> D_CLEAN
    end

    V_GN --> DELIVER
    D_CLEAN -.真实故障或MR打回反哺：沉淀单测·Hook·aiDoc反例.-> START
```

---

## 二、跨工具统一架构（唯一真源 + 薄适配）

```mermaid
flowchart TB
    subgraph SRC["唯一真源（scripts/install.sh 一键同步至 ~/.agents/）"]
        R["~/.agents/AGENTS.md（7大节全局规则 · 13KB 预算加一删一）"]
        L["~/.agents/AGENTS.local.md（个人可选偏好·不越红线）"]
        S["~/.agents/skills/（62 个开发技能）"]
    end

    subgraph HOSTS["跨工具薄适配（工具无关·体验一致）"]
        H1["Codex：~/.codex/AGENTS.md 软链 + skills"]
        H2["Claude Code：~/.claude/CLAUDE.md 导入 + skills"]
        H3["Antigravity：~/.gemini/config/rules/ + 原生 .agents/skills"]
        H5["DeepSeek Harness：读取共享规则和技能目录"]
        H4["Cursor / 其他：薄规则引用 AGENTS.md + .agents/skills"]
    end

    subgraph REPO["具体业务仓库"]
        PA["仓库根目录 AGENTS.md + aiDoc/ 文档地图"]
        GN["GitNexus 本机代码图谱（CLI，不走 MCP）"]
        EV["代码 · 单测 · 浏览器截图 · MR · 版本Tag"]
    end

    R --> H1
    R --> H2
    R --> H3
    R --> H4
    R --> H5
    L -.可选叠加.-> HOSTS
    S --> HOSTS
    HOSTS --> PA
    PA --> GN
    GN --> EV
```

---

<a id="install"></a>
## 三、快速安装

### 方式 A：发一句话给你的 AI Agent 自动接入（推荐）

无论你用的是 **Codex、Claude Code、Antigravity、DSH 还是 Cursor**，直接把下面这句话发给你的 AI 助手即可：

> 请把AI 开发工作流仓库 `https://github.com/alex1678747287/ai-development-system.git`（或 SSH：`git@github.com:alex1678747287/ai-development-system.git`）拉到本机，按仓库 `README.md` 与 `scripts/install.py` 帮我完成接入：
> 1. 先执行 `python3 scripts/install.py --dry-run --json` 预览计划并向我确认；
> 2. 经我确认后，执行 `python3 scripts/install.py --username <我的Git用户名> --json`（如需全量技能加 `--profile all`）；
> 3. 执行 `python3 scripts/doctor.py --json` 自检，并把已适配宿主、跳过的重名插件技能以及本机缺失的 CLI/MCP 汇总告诉我。

安装会替换已选工具的规则入口，并把旧规则和有差异的技能目录备份到 `~/.agents/backups/<时间戳>/`。先用 `--dry-run` 查看影响。只想装技能时加 `--skip-rules`。安装不会配置账号、凭据或外部 MCP 服务。

### 方式 B：手动命令行接入（macOS / Linux / Windows 通用）

```bash
# 1. 克隆仓库（二选一：未配 SSH Key 直接用 HTTPS）
git clone https://github.com/alex1678747287/ai-development-system.git
# 或 SSH：git clone git@github.com:alex1678747287/ai-development-system.git
cd ai-development-system

# 2. 先只读预览将要写入或软链的位置（可选）
python3 scripts/install.py --dry-run

# 3. 安装全局规则 + 36 个核心工程 Skills（填入你的 Git 用户名自动初始化个人分支配置）
python3 scripts/install.py --username alice  # 把 alice 换成自己的 Git 用户名

# 可选：安装全部 62 个技能，或按角色追加分组（macOS/Linux 也兼容 bash scripts/install.sh）
# python3 scripts/install.py --profile all
# python3 scripts/install.py --group backend-go --group database

# 4. 环境自检
python3 scripts/doctor.py
```

默认安装 [last30days 5.1.0](skills/last30days/SKILL.md)。调研引擎需要 Python 3.12+。初次运行直接使用免费公开来源，无需注册。此包不附带浏览器登录提取器或付费密钥。使用登录来源需另行授权对应宿主的连接器。研究文件默认保存在 `~/Documents/Last30Days`。只补装此技能可执行 `python3 scripts/install.py --only last30days --skip-rules`。

升级时在此仓库执行 `git pull --ff-only`，然后重跑安装和自检。已生成的个人规则保留。安装后请重开 AI 会话。

工作树工具依赖 Python 3.9+ 和 macOS/Linux 文件锁，Windows 请在 WSL 中使用。以下两条命令只读，最后的路径换成目标仓库路径。

```bash
python3 ~/.agents/skills/ai-engineering-workflow/scripts/progress.py --rows .
python3 ~/.agents/skills/ai-engineering-workflow/scripts/worktree_guard.py audit .
```

安装自检用本仓库的 `scripts/doctor.py`，它逐文件检查工作流。技能内 `check_rules.py` 用来验证特定的四宿主软链布局，要求所有宿主和扩展都已配置。更改规则后在 macOS 或 Linux 执行 `python3 scripts/validate_repo.py`。需要模型实测时按 [场景回放说明](skills/ai-engineering-workflow/references/implementation/workflow-replay.md) 操作，会消耗模型额度。

### 各 AI 工具自动适配方式

| 工具 | 规则与个人槽位接入 | Skills 接入方式 | 生效核验 |
|---|---|---|---|
| **Codex** | `~/.codex/AGENTS.md` 备份覆盖为 `~/.agents/AGENTS.md`（移出旧 `AGENTS.override.md`；有个人分支槽位时自动合并） | 逐项软链至 `~/.codex/skills/`（支持 `realpath` 识别整目录软链，无软链权限自动复制） | 新会话查看已加载指令；`codex mcp list` |
| **Claude Code** | `~/.claude/CLAUDE.md` 先备份后覆盖为纯薄入口（`@~/.agents/AGENTS.md` + `@~/.agents/AGENTS.local.md`），移出旧 `~/.claude/rules/*.md` | 逐项软链至 `~/.claude/skills/` | 新会话执行 `/context` 核对 |
| **Antigravity** | 移出旧 `~/.gemini/config/rules/*.md` 并覆盖旧 `~/.gemini/GEMINI.md` 为薄指针，只保留 `team-agents.md` 与 `team-agents-local.md` | 原生直读 `~/.agents/skills/`，并自动跳过已装插件的同名技能防重 | 查看会话 Rules 与 Available skills |
| **DeepSeek Harness** | 保留 `~/.dsh/AGENTS.md`，随后读取共享规则 | 直接发现 `~/.agents/skills/` | 核对当前会话技能列表 |
| **Cursor / 其他** | 引用 `~/.agents/AGENTS.md` 或参考 [CURSOR.project.example.mdc](rules/adapters/CURSOR.project.example.mdc) | 指向 `~/.agents/skills/` 或仓库 `.agents/skills/` | 新对话确认已读取 S/M/L 分级与安全红线 |

> 个人偏好维护在 `~/.agents/AGENTS.local.md`（后续 `git pull && python3 scripts/install.py` 升级团队规则绝不覆盖，但不得突破团队安全红线）。

---

## 四、仓库结构（极简唯一真源）

| 路径 | 职责 |
|---|---|
| [rules/AGENTS.team.md](rules/AGENTS.team.md) | 全局规则唯一真源（7 大节、13KB 预算，同步落盘为 `~/.agents/AGENTS.md`） |
| [rules/AGENTS.example.md](rules/AGENTS.example.md) | 业务仓库根目录 `AGENTS.md` 模板（仅维护该项目自身事实与文档地图） |
| [rules/adapters/](rules/adapters/CLAUDE.global.example.md) | Claude Code / Antigravity / DSH / Cursor 薄适配示例（不维护第二套全量规则） |
| [rules/hooks/](rules/hooks/README.md) | 可选硬护栏 Hooks：跨工具 Git `pre-commit`/`pre-push`（防漏密钥、禁直推 main）+ 宿主 `guard-command.py` |
| [docs/workflow-guide.md](docs/workflow-guide.md) | **规则与配置细则**：全局规则七大支柱、场景路由表、分层证据口径、CLI/MCP 安装与业务仓接入步骤 |
| [docs/skills-and-tools.md](docs/skills-and-tools.md) | **技能与工具总览**：62 个内置工程 Skills（36 Core + 26 Optional）与外部 CLI/MCP 边界 |
| [docs/incident-feedback.md](docs/incident-feedback.md) | **真实故障反哺台账**：将 AI 踩坑沉淀为单测、Hook、lint 或反例的自进化记录 |
| [skills/](skills/manifest.json) | 工程 Skills 正文、内置 Hooks/CI 资产与四阶段门禁（唯一主入口 [ai-engineering-workflow](skills/ai-engineering-workflow/SKILL.md) / [四阶段落点](skills/ai-engineering-workflow/references/lifecycle-gates.md)） |
| [scripts/install.py](scripts/install.py) / [install.sh](scripts/install.sh) | 跨平台（macOS / Linux / Windows）一键安装/更新脚本，支持 `--dry-run` / `--json` / `--profile` / `--group` / `--only` / `--username` / `--host-mode` |
| [scripts/doctor.py](scripts/doctor.py) / [doctor.sh](scripts/doctor.sh) | 本机规则、个人槽位、核心技能、防污染与关键 CLI 自检脚本（支持 `--json`） |
| [scripts/validate_repo.py](scripts/validate_repo.py) / [.gitlab-ci.example.yml](.gitlab-ci.example.yml) | 仓库自身质量、脱敏、坏链、单测、安装与 Hook 回归门禁（绑定 Runner 后改名 `.gitlab-ci.yml` 即启用 CI） |

---

## 五、核心使用与维护原则

1. **统一入口，按需加载**：所有仓库接入、日常编码、验证与交接从 `ai-engineering-workflow` 起步（`Adopt` / `Implement` / `Govern`），小改动直接按 S 档最小正确改动交付，不把所有技能串成固定重流水线。
2. **按项目协作**。GitHub 项目用 Issues 和 PR，GitLab 项目用 Issues 和 MR。项目已有独立需求系统时避免重复建单。
3. **分层取证，严禁口头“已完成”**：编译/单测、范围门禁（`check_scope.py`）、真实浏览器检查（`ux-auditor` / `ui-check`）、外部回读与业务验收分层记录，互不替代。
4. **提交规范与脱敏门禁**：仓库严禁出现 Token、私钥、本机个人路径、日志与缓存；提交 MR 前必须通过：

```bash
python3 scripts/validate_repo.py
```
