#!/usr/bin/env python3
"""Cross-host PreToolUse shell command guardrail (stdin JSON -> exit 0 allow / exit 2 block).

Blocks high-risk destructive or unauthorized Git/filesystem commands unless explicitly run by human:
- force push (git push --force / -f)
- direct push to main/master
- destructive git reset --hard / git clean -fd
- catastrophic rm -rf on root or home directory
"""

from __future__ import annotations

import json
import re
import sys

BLOCK_RULES = [
    (re.compile(r"\bgit\b.*\bpush\b.*(--force\b|--force-with-lease\b|\s-f\b)"), "禁止强推远端分支（git push --force/-f）"),
    (re.compile(r"\bgit\b.*\bpush\b.*\b(origin\s+)?(main|master)\b"), "禁止直接推送到受保护主分支 main/master，请走开发分支 + MR"),
    (re.compile(r"\bgit\b.*\breset\s+--hard\b"), "禁止破坏性 git reset --hard，避免丢失未提交改动"),
    (re.compile(r"\bgit\b.*\bclean\s+-[a-zA-Z]*f[a-zA-Z]*d"), "禁止破坏性 git clean -fd，避免误删未跟踪文件"),
    (re.compile(r"\brm\s+-[a-zA-Z]*r[a-zA-Z]*f[a-zA-Z]*\s+(/|~|\$HOME|\$\{HOME\})(\s|$)"), "禁止对根目录或主目录执行 rm -rf"),
]


def extract_command(payload: object) -> str:
    if isinstance(payload, str):
        return payload
    if not isinstance(payload, dict):
        return ""
    for key in ("command", "CommandLine", "cmd"):
        val = payload.get(key)
        if isinstance(val, str):
            return val
    tool_input = payload.get("tool_input") or payload.get("input") or payload.get("arguments")
    if isinstance(tool_input, dict):
        for key in ("command", "CommandLine", "cmd"):
            val = tool_input.get(key)
            if isinstance(val, str):
                return val
    return ""


def main() -> int:
    raw = sys.stdin.read().strip()
    if not raw:
        return 0
    try:
        payload = json.loads(raw)
    except json.JSONDecodeError:
        payload = raw
    cmd = extract_command(payload)
    if not cmd:
        return 0
    for pattern, reason in BLOCK_RULES:
        if pattern.search(cmd):
            sys.stderr.write(f"[HARNESS GUARD BLOCKED] {reason}\n命中命令：{cmd}\n")
            return 2
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
