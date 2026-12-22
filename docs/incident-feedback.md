# 真实故障反哺 Harness 闭环记录（Failure → Guardrail Flywheel）

> 铁律：**每次 AI 引发 MR 被打回、测试回归或线上故障，不要只在聊天里纠正一次——修完后必须沉淀为 1 项最小防复发资产（单测 / lint / Hook / `aiDoc` 禁止写法 / `pressure-scenarios.md` 反例），让全团队的 AI 以后永远不再犯同类错。**

---

## 一、反哺流程（3 步，5 分钟完成）

1. **定性**：确认故障属于哪一类——漏读上下文 / 越界改文件 / 前端样式与元话语违规 / 忽略失败边界 / 越权操作 / 工具适配坑。
2. **下沉到最硬的层**（优先级从高到低）：
   - **L1 机器硬门禁（最优先）**：单测回归用例、CI 检查脚本、`rules/hooks/` 或 `scripts/validate_repo.py`；
   - **L2 项目事实与反例**：业务仓库 `AGENTS.md` / `aiDoc/` 的“禁止写法 + 正确路径”；
   - **L3 团队全局规则与压测**：仅当跨多个项目反复出现时，才更新 `rules/AGENTS.team.md` 或 `skills/ai-engineering-workflow/references/implementation/pressure-scenarios.md`（同步做减法，保持全局规则 100 行内）。
3. **登记与验真**：在下方台账追加 1 行记录并跑通对应防复发检查。

---

## 二、反哺台账（示例与团队记录）

| 日期 | 触发场景 / 故障现象 | 根因 | 沉淀的 Harness 资产 | 验证方式 |
|---|---|---|---|---|
| 2026-12-08 | 多宿主安装时，原位 `.bak` 备份留在 `~/.codex/skills/` 内导致重复加载旧技能 | 备份路径落在宿主扫描目录内 | `scripts/install.py` 备份隔离至 `~/.agents/backups/` + `scripts/validate_repo.py` 自动化回归 | `python3 scripts/validate_repo.py` |
| 2026-12-08 | `doctor.sh` 在 macOS bash 3.2 下变量紧跟中文括号触发 `unbound variable` | 未加 `${VAR}` 花括号分隔非 ASCII 字节 | 迁移跨平台纯 Python `scripts/doctor.py` + `scripts/validate_repo.py` 隔离实测 | `python3 scripts/validate_repo.py` |
| 2026-12-08 | 仅装 Core 技能时 `product-review-dialogue` 存在指向 Optional 技能的断链 | 跨分层硬编码相对路径 `../opencode-assistant/SKILL.md` | 改为按技能名引用 + `scripts/validate_repo.py` 增加核心层跨技能断链检查 | `python3 scripts/validate_repo.py` |
