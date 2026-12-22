#!/usr/bin/env bash
# 项目统一验证入口模板：复制为仓库根目录 scripts/verify 并 chmod +x。
# 约定：退出码 0 = 通过，非 0 = 失败；本地 Agent、pre-push 钩子与 CI 调用同一入口。
#   scripts/verify          完整层（CI、M/L 交付前、切片集成后）
#   scripts/verify --quick  快速层（pre-push；控制在约 2 分钟内）
# 只封装已在本仓实跑通过的命令；未具备的检查保持注释，并在 AGENTS.md 标「待补齐」，严禁虚构。
set -euo pipefail
cd "$(dirname "$0")/.."

MODE="full"
case "${1:-}" in
  --quick) MODE="quick" ;;
  "") ;;
  *) echo "用法：scripts/verify [--quick]" >&2; exit 2 ;;
esac

step() { printf '\n[verify] %s\n' "$*"; }

# 未配置时失败关闭：填入真实命令后删除下面这一行。
echo "[verify] 尚未配置真实验证命令，请按项目技术栈填写后删除本行" >&2; exit 1

# ---- 快速层：静态检查、类型检查、单元测试（按技术栈保留一组） ----
step "lint / typecheck"
# npm run lint && npm run typecheck
# uv run ruff check . && uv run mypy src
# go vet ./...

step "unit tests"
# npm test
# uv run pytest -q -m "not slow"
# go test ./...

if [[ "$MODE" == "quick" ]]; then
  step "快速层通过"
  exit 0
fi

# ---- 完整层：构建、集成测试、最小冒烟 ----
step "build"
# npm run build
# go build ./...

step "smoke"
# ./scripts/smoke.sh

step "完整层通过"
