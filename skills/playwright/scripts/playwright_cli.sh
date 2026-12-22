#!/usr/bin/env bash
set -euo pipefail

if ! command -v playwright-cli >/dev/null 2>&1 && ! command -v npx >/dev/null 2>&1; then
  echo "Error: an installed playwright-cli or existing local npx package is required." >&2
  exit 1
fi

has_session_flag="false"
for arg in "$@"; do
  case "$arg" in
    --session|--session=*)
      has_session_flag="true"
      break
      ;;
  esac
done

if command -v playwright-cli >/dev/null 2>&1; then
  cmd=(playwright-cli)
else
  cmd=(npx --no-install playwright-cli)
fi
if [[ "${has_session_flag}" != "true" && -n "${PLAYWRIGHT_CLI_SESSION:-}" ]]; then
  cmd+=(--session "${PLAYWRIGHT_CLI_SESSION}")
fi
cmd+=("$@")

exec "${cmd[@]}"
