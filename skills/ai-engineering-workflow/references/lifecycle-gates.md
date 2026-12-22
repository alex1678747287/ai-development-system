# 工程门禁四阶段生命周期落点（Lifecycle Gates）

本页定义团队 4 项工程门禁能力（硬护栏 Hooks、Agent-Ready 4 项标准、CI 门禁模板、真实故障反哺闭环）在不同项目生命周期节点的唯一触发规则，避免“空仓硬塞卡死”或“上线前漏装出事故”。

## 四阶段落点总览

| 生命周期阶段 | 触发时机 | 本阶段必做动作 | 授权与不越界边界 |
| --- | --- | --- | --- |
| **1. 开发者机器安装** | 首次配置本机 AI 工具（团队规则仓的 `install.py`；本机未克隆团队规则仓时跳过本阶段） | 按需配置团队规则仓提供的宿主命令护栏 `guard-command.py`（Claude Code / Antigravity `PreToolUse`），一次配好全仓库生效，不按业务仓重复配 | 不在普通业务任务里改动 `~/.claude/settings.json` 或 `~/.gemini/config/hooks.json` |
| **2. 项目初始化 / Adopt 接入** | 新项目建仓、实施任务中点名调用本技能（`/ai-engineering-workflow` 等）、显式要求接入，或在用户自有仓库首次做 M/L 任务且缺根目录 `AGENTS.md` 时触发（规则见主 `SKILL.md` 的 “When to Adopt”；S 任务、第三方仓库、纯问答/只读评审/非代码目录不触发） | ① **自动写入 `AGENTS.md`**：登记 Agent-Ready 测试环境 4 项就绪度（有则写实、无则标「待补齐」，绝不虚构命令）与**故障反哺落点**（如单测目录、`aiDoc/examples/`，不建空僵尸台账）；<br>② **Git 钩子（`pre-commit`/`pre-push`）**：点名调用本技能或明确说“初始化/接入并配齐护栏”时直接用内置 `assets/hooks/install-git-hooks.sh --repo <仓库路径>` 安装（已有同名钩子自动备份，可 `--uninstall` 移除）；M/L 任务触发的最小接入只跑 `--dry-run` 预览并一句话请确认；<br>③ **CI 门禁**：仅核查是否存在 `.gitlab-ci.yml` 与可用 Runner 并在 `AGENTS.md` 标明状态，空仓不强塞 CI 模板 | 除上述点名调用或明确授权外不擅改 `.git/hooks/`，任何情况都不在接入时写入 `.gitlab-ci.yml`；未具备的测试环境必须诚实标「待补齐」；用户明确说“跳过初始化”时遵循当前指令 |
| **3. 日常开发 · 故障反哺收尾** | 任务属于**线上故障热修、测试回归或 AI 导致的 MR 打回**（普通 S 改动不触发） | 在 `implementation-workflow.md` 收尾前必须沉淀 **1 项最小防复发资产**并跑通验证，按硬度从高到低选最硬的一层：<br>• **L1 机器硬门禁（最优先）**：回归单测、lint、Hook 或校验脚本；<br>• **L2 项目事实与反例**：业务仓 `AGENTS.md` / `aiDoc/examples/` 的“禁止写法 + 正确路径”；<br>• **L3 团队全局规则 / 压测反例**：失败出在某个技能的用法上时，在该技能 `SKILL.md` 末尾的 `## 踩坑` 段追加一条“错误写法 → 正确做法”（段落按需新建，不预建空段）；仅跨多个项目反复出现时才回写全局 `~/.agents/AGENTS.md` 或本技能的 `references/implementation/pressure-scenarios.md`（已克隆团队规则仓时写其 `AGENTS.team.md`） | 禁止只把教训留在聊天总结里；禁止为普通功能开发强加故障台账 |
| **4. 首次正式 MR / 首次真实部署前** | 准备首个可合入 MR 或首次真实环境部署（联动 `deploy-precheck`——Claude Code 为 `/deploy-precheck` 命令、Antigravity 为同名技能、Codex 下按其检查项手工执行——与 `gitlab-cicd-project-delivery`） | ① **Agent-Ready 4 项转绿**：把初始化时标「待补齐」的项（隔离测试环境、确定性非生产测试账号、统一验证入口 `scripts/verify`、结构化日志路径）逐项补真或显式登记阻塞项；<br>② **复查本地 Git Hooks**：确认 `pre-commit` / `pre-push` 已生效，且 `pre-push` 能跑通 `scripts/verify --quick`；<br>③ **启用 CI 门禁**：若仍缺 `.gitlab-ci.yml`，核实 `scripts/verify` 已可用与 GitLab Runner 后，基于内置 `assets/ci/gitlab-ci.business.example.yml`（作业统一调用 `scripts/verify`）适配并通过 GitLab CI Lint API 校验，交用户确认启用；<br>④ **回滚留一清旧基线**：确认部署仅保留 `current` 与上一版 `previous` 备份及构建垃圾清理策略 | 缺 Runner 或未获授权时标 WARN/BLOCKED 并报告，不盲推空跑或绕过 CI 擅自上线 |

## 内置可独立执行的技能资产

无论是否克隆团队主仓，本技能目录自带以下零外部依赖资产（优先与团队仓 `rules/hooks/` 保持逐字节一致）：

- **Git 钩子一键安装脚本**：[install-git-hooks.sh](../assets/hooks/install-git-hooks.sh)（搭配同目录 [pre-commit](../assets/hooks/pre-commit) 与 [pre-push](../assets/hooks/pre-push)）
  ```bash
  # 1. M/L 任务触发的最小接入：先预览（只读、零修改）
  bash <skill-dir>/assets/hooks/install-git-hooks.sh --repo /path/to/repo --dry-run

  # 2. 点名调用本技能、用户确认或明确要求配齐护栏时安装（自动备份原钩子；--uninstall 可移除）
  bash <skill-dir>/assets/hooks/install-git-hooks.sh --repo /path/to/repo
  ```
- **业务仓 GitLab CI 最小模板**：[gitlab-ci.business.example.yml](../assets/ci/gitlab-ci.business.example.yml)（首次 MR / 首次部署前只保留匹配技术栈的作业；作业统一调用 `scripts/verify`，缺入口即失败，经 CI Lint API 验真）。
- **统一验证入口模板**：[verify.example.sh](../assets/verify/verify.example.sh)（复制为仓库根目录 `scripts/verify`；未填真实命令时默认失败，防止空跑通过）。

## Agent-Ready 测试环境 4 项登记格式（写入项目 `AGENTS.md`）

| 能力项 | 状态（已就绪 / 待补齐） | 真实入口命令或路径（严禁虚构） |
| --- | --- | --- |
| 1. 隔离测试环境一键启停 | 已就绪 / 待补齐 | 实际启动命令或「待补齐」 |
| 2. 确定性测试数据与非生产账号 | 已就绪 / 待补齐 | seed 脚本/测试夹具路径或「待补齐」 |
| 3. 统一验证入口（退出码 0/1，含 `--quick` 快速层） | 已就绪 / 待补齐 | `scripts/verify` 或已有等价入口（如 `make verify`）及其覆盖内容，或「待补齐」 |
| 4. 结构化错误日志位置 | 已就绪 / 待补齐 | 实际日志目录/采集命令或「待补齐」 |

## 统一验证入口约定

每个仓库只维护一个验证入口，本地 Agent、`pre-push` 钩子、CI 与并行切片集成都调用它，避免“本地说通过、CI 跑的是另一套”。

- **位置与形态**：默认仓库根目录可执行的 `scripts/verify`；项目已有 `make verify`、`npm run verify` 等等价入口时直接登记该入口，不另建第二个。
- **两层**：`--quick` 为快速层（静态检查、类型检查、单元测试，约 2 分钟内，供 `pre-push` 与切片自检）；无参数为完整层（再加构建、集成测试与最小冒烟，供 CI、切片集成后与首个正式 MR 前，项目发布门禁按其约定）。
- **只封装已实跑的命令**：入口内容来自本仓已验证通过的命令；未具备的检查保持注释并在 Agent-Ready 第 3 项标「待补齐」。模板未配置时默认失败，不允许空入口返回 0。
- **建立时机**：Adopt 时若项目已有可实跑的 lint/测试命令，可在接入授权范围内创建薄入口并实跑一次；否则只登记「待补齐」，在首次正式 MR 前补齐。
- **不替代针对性检查**：统一入口是基线，变更行为仍需能证伪它的针对性检查；S 级局部改动不强制跑完整层。
