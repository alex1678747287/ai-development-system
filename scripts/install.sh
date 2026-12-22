#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

if command -v python3 >/dev/null 2>&1; then
  exec python3 "${SCRIPT_DIR}/install.py" "$@"
elif command -v python >/dev/null 2>&1; then
  exec python "${SCRIPT_DIR}/install.py" "$@"
elif command -v py >/dev/null 2>&1; then
  exec py -3 "${SCRIPT_DIR}/install.py" "$@"
else
  printf '错误：未找到 Python 3（请先安装 Python 3.8+ 后运行 python3 scripts/install.py）。\n' >&2
  exit 127
fi
