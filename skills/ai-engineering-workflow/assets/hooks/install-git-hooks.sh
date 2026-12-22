#!/usr/bin/env bash
# 将团队通用 Git pre-commit / pre-push 硬护栏安装到指定业务仓库的 .git/hooks/
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TARGET_REPO="."
DRY_RUN=0
UNINSTALL=0

usage() {
  cat <<'EOF'
用法：
  bash rules/hooks/install-git-hooks.sh [--repo <业务仓库路径>] [--dry-run] [--uninstall]

说明：
  - 将 pre-commit（敏感文件与高置信度密钥拦截）和 pre-push（禁止直推 main/master；仓库有可执行 scripts/verify 时运行其 --quick 快速层）安装到目标仓库 .git/hooks/
  - 安装前若原仓库已有同名钩子，会自动备份到 .git/hooks/<hook>.bak.<timestamp>（不覆盖原逻辑）
  - --uninstall 仅移除由本工具安装的团队钩子，不动其他自定义钩子
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --repo)
      TARGET_REPO="${2:?missing value for --repo}"
      shift 2
      ;;
    --dry-run)
      DRY_RUN=1
      shift
      ;;
    --uninstall)
      UNINSTALL=1
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      printf '未知参数：%s\n' "$1" >&2
      usage >&2
      exit 2
      ;;
  esac
done

GIT_DIR="$(git -C "$TARGET_REPO" rev-parse --git-dir 2>/dev/null || true)"
if [[ -z "$GIT_DIR" ]]; then
  printf '错误：%s 不是有效的 Git 仓库。\n' "$TARGET_REPO" >&2
  exit 1
fi
if [[ "$GIT_DIR" != /* ]]; then
  GIT_DIR="$(cd "$TARGET_REPO" && pwd)/$GIT_DIR"
fi

HOOKS_DIR="$GIT_DIR/hooks"
TIMESTAMP="$(date +%Y%m%d-%H%M%S)"

log() {
  if [[ "$DRY_RUN" -eq 1 ]]; then
    printf '[DRY-RUN] %s\n' "$*"
  else
    printf '[HOOKS] %s\n' "$*"
  fi
}

for hook in pre-commit pre-push; do
  src="${SCRIPT_DIR}/${hook}"
  dst="${HOOKS_DIR}/${hook}"
  if [[ "$UNINSTALL" -eq 1 ]]; then
    if [[ -f "$dst" ]] && grep -q '团队通用 Git ' "$dst"; then
      log "卸载团队钩子：${dst}"
      if [[ "$DRY_RUN" -eq 0 ]]; then
        rm "$dst"
      fi
    else
      log "跳过（不存在或非本套件安装）：${dst}"
    fi
    continue
  fi

  if [[ -f "$dst" ]] && ! cmp -s "$src" "$dst"; then
    bak="${dst}.bak.${TIMESTAMP}"
    log "备份已有钩子：${dst} -> ${bak}"
    if [[ "$DRY_RUN" -eq 0 ]]; then
      cp -p "$dst" "$bak"
    fi
  fi
  log "安装钩子：${hook} -> ${dst}"
  if [[ "$DRY_RUN" -eq 0 ]]; then
    mkdir -p "$HOOKS_DIR"
    cp "$src" "$dst"
    chmod +x "$dst"
  fi
done
