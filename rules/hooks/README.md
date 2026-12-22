# 可选硬护栏 Hooks（从“文档软约束”下沉到“物理拦截”）

本目录提供两类**按需启用**的硬护栏（不随 `install.py` 强制注入，避免不同客户端版本差异导致误拦截）：

## 1. 跨工具通用 Git 钩子（推荐所有业务仓启用）

无论团队用 Codex、Claude Code、Antigravity 还是 Cursor，最终都经过 `git`：

- [`pre-commit`](pre-commit)：拦截误暂存 `.env` / `*.pem` / `*.key` / `id_rsa` / `opencode.json` 等敏感文件，并扫描暂存区新增内容中的高置信度私钥/Token。
- [`pre-push`](pre-push)：禁止本地直接向受保护的 `main` / `master` 分支推送，强制走开发分支 + MR；仓库有可执行的 `scripts/verify` 时先跑其 `--quick` 快速层，不通过即阻止推送。

安装到任意业务仓库：

```bash
# 先预览
bash rules/hooks/install-git-hooks.sh --repo /path/to/your-project --dry-run

# 安装（已有同名钩子自动备份）
bash rules/hooks/install-git-hooks.sh --repo /path/to/your-project

# 卸载团队钩子
bash rules/hooks/install-git-hooks.sh --repo /path/to/your-project --uninstall
```

## 2. 宿主运行时命令护栏（Claude Code / Antigravity 按需配置）

- [`guard-command.py`](guard-command.py)：通过 `PreToolUse` 拦截高危破坏性命令（`git push --force`、直推 `main`/`master`、`git reset --hard`、`git clean -fd`、`rm -rf /` 或 `~`），命中时返回退出码 `2` 并向 Agent 输出明确阻断理由。
- 配置模板：[`claude-hooks.example.json`](claude-hooks.example.json)、[`antigravity-hooks.example.json`](antigravity-hooks.example.json)。

## 3. 本地验证

运行 `python3 scripts/validate_repo.py` 会自动在隔离临时仓库中实测 `pre-commit`、`pre-push` 与 `guard-command.py` 的拦截与放行行为。
