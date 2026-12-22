# Git and Safety

- Read branch, status and diff before edits. Preserve unrelated tracked and untracked user work.
- Never use destructive reset/checkout/clean commands unless the user explicitly requests the exact operation.
- Do not commit, push, open a PR, deploy, publish or send messages without explicit authorization.
- Before deletion, prove zero live references and confirm the target is not loaded by build, deployment, hooks or automation. Archive non-Git or irreversible material first.
- Never print or persist credentials in prompts, commands, logs, screenshots, configs or commits. Use environment variables/keychain and redacted status output.
- Secret detection is a final guard, not permission to place plaintext secrets temporarily.
- Review the final diff for task scope, generated files, mass formatting, lockfile changes and accidental secrets.
- Parallel writers must use isolated worktrees or disjoint ownership. The main Agent verifies the combined diff.

## 分支与工作树生命周期

- 先读项目规则和当前状态。优先沿用日常开发分支，按项目约定同步；不可为同步而覆盖现场。只读查阅无需新分支。创建、复用隔离工作树或巡检前运行 `python3 ~/.agents/skills/ai-engineering-workflow/scripts/worktree_guard.py audit <仓库> ...`。按共享 Git 目录去重，核实同任务分支、已有工作树及占用。仅并行写、保护他人改动或确需隔离时创建，在原任务或会话记下创建者、分支、路径、基线、理由和归属，重用不算自建。
- 多会话可能写入同一工作树时，写入前用同一脚本 `claim <工作树> <本次唯一会话标识>`，成功才写。标识用不含敏感信息的随机 UUID，交接时原会话先 `release <工作树> <原标识>`。冲突时只读或另行隔离，异常退出先核对原会话、进程与改动，确认移交后再释放。无登记不证明空闲。单人日常小改不要求登记。
- 交付或放弃时先复查本次创建记录、真实合并目标和最新提交、关联任务及进程，释放本人占用。仅对本次自建、明确临时、无占用、已证实合入目标且无独有成果的资源执行已授权清理。删除前立即重查路径、分支、提交、状态与归属，任何变化都停止该项。锁定、未跟踪、忽略内容、子模块异常、未提交、目标不明、仅零领先、分离头或无法判断均保留说明；不强删、不批量 prune、不删远端和长期分支。巡检只读，脚本不判定可删。清理后读回核实。任务中断或他人创建只报告。
