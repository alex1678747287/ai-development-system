#!/usr/bin/env python3
"""Run an installed OpenCode as a prompt-only helper without a project checkout."""

import argparse
import hashlib
import json
import os
from pathlib import Path
import shutil
import signal
import subprocess
import sys
import time
import uuid


ROOT = Path(__file__).resolve().parents[1]
DEFAULT_MODEL = None


def write_private(path, text):
    with path.open("w", encoding="utf-8") as stream:
        os.chmod(path, 0o600)
        stream.write(text)


def find_cli(explicit):
    if explicit:
        candidates = [Path(explicit).expanduser()]
    elif shutil.which("opencode"):
        candidates = [Path(shutil.which("opencode"))]
    else:
        candidates = sorted(
            (Path.home() / ".npm/_npx").glob("*/node_modules/.bin/opencode"),
            key=lambda path: path.stat().st_mtime,
            reverse=True,
        )
    for candidate in candidates:
        if candidate.is_file() and os.access(candidate, os.X_OK):
            return str(candidate.absolute())
    raise ValueError("未找到已安装的 OpenCode CLI；用 --cli 指定，不自动安装")


def stop_process(process):
    try:
        os.killpg(process.pid, signal.SIGTERM)
    except ProcessLookupError:
        return
    try:
        process.wait(timeout=5)
    except subprocess.TimeoutExpired:
        os.killpg(process.pid, signal.SIGKILL)
        process.wait()


def parse_events(path):
    events = []
    for line in path.read_text(encoding="utf-8", errors="replace").splitlines():
        try:
            item = json.loads(line)
            if isinstance(item, dict):
                events.append(item)
        except json.JSONDecodeError:
            continue
    return events


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", type=Path, help="已去敏并获授权的提示词文本；省略时读stdin")
    parser.add_argument("--cli", help="已安装的OpenCode可执行文件")
    parser.add_argument("--model", default=DEFAULT_MODEL, help="可选的 provider/model 覆盖；省略时使用 OpenCode 当前配置")
    parser.add_argument("--timeout", type=int, default=180)
    args = parser.parse_args()
    if not 10 <= args.timeout <= 3600:
        parser.error("timeout 必须在10到3600秒之间")
    prompt = args.input.read_text(encoding="utf-8") if args.input else sys.stdin.read()
    if not prompt.strip():
        parser.error("任务内容为空")
    if len(prompt.encode("utf-8")) > 200_000:
        parser.error("任务超过200KB；请由主Agent缩小材料范围")
    cli = find_cli(args.cli)
    config_path = ROOT / "config/opencode.json"
    if not config_path.is_file():
        raise SystemExit(
            f"缺少本机隔离配置文件：{config_path}\n"
            f"请先复制 {ROOT / 'config/opencode.example.json'} 为 {config_path} 并填写本机可用 provider/model（不要提交密钥）。"
        )
    configured_model = json.loads(config_path.read_text(encoding="utf-8")).get("model")
    expected_model = args.model or configured_model
    run_id = time.strftime("%Y%m%d-%H%M%S") + "-" + uuid.uuid4().hex[:8]
    run_dir = ROOT / "runs" / run_id
    run_dir.mkdir(mode=0o700, parents=True)
    workspace = run_dir / "workspace"
    workspace.mkdir(mode=0o700)
    isolated_config = run_dir / "xdg-config"
    isolated_config.mkdir(mode=0o700)
    env = {key: value for key, value in os.environ.items() if not key.startswith("OPENCODE_")}
    env.update({
        "XDG_CONFIG_HOME": str(isolated_config),
        "OPENCODE_CONFIG": str(ROOT / "config/opencode.json"),
        "OPENCODE_DISABLE_CLAUDE_CODE": "true",
        "OPENCODE_DISABLE_AUTOUPDATE": "true",
        "OPENCODE_DISABLE_PRUNE": "true",
        "OPENCODE_DISABLE_LSP_DOWNLOAD": "true",
        "OPENCODE_PERMISSION": '{"*":"deny"}',
        "OPENCODE_AUTO_SHARE": "false",
    })
    command = [cli, "run", "--pure", "--format", "json", "--agent", "codex-assistant"]
    if args.model:
        command.extend(["--model", args.model])
    command.extend(["--dir", str(workspace)])
    event_path = run_dir / "events.jsonl"
    error_path = run_dir / "stderr.log"
    timed_out = False
    interrupted = False
    with event_path.open("w") as stdout, error_path.open("w") as stderr:
        os.chmod(event_path, 0o600)
        os.chmod(error_path, 0o600)
        process = subprocess.Popen(command, stdin=subprocess.PIPE, stdout=stdout, stderr=stderr,
                                   text=True, cwd=workspace, env=env, start_new_session=True)
        try:
            process.communicate(prompt, timeout=args.timeout)
        except subprocess.TimeoutExpired:
            timed_out = True
            stop_process(process)
        except KeyboardInterrupt:
            interrupted = True
            stop_process(process)
    events = parse_events(event_path)
    session_ids = [event.get("sessionID") for event in events if event.get("sessionID")]
    session_id = session_ids[-1] if session_ids else None
    answer = "\n\n".join(event.get("part", {}).get("text", "") for event in events
                          if event.get("type") == "text").strip()
    terminal = [event.get("part", {}).get("reason") for event in events
                if event.get("type") == "step_finish"]
    completed = (process.returncode == 0 and bool(answer) and bool(terminal)
                 and terminal[-1] == "stop" and not timed_out and not interrupted
                 and not any(event.get("type") == "error" for event in events))
    models = []
    current_messages = {event.get("part", {}).get("messageID") for event in events
                        if event.get("part", {}).get("messageID")}
    # Only inspect this run's session metadata; never print or copy credentials.
    if completed and session_id:
        try:
            exported = subprocess.run([cli, "--pure", "export", session_id], cwd=workspace,
                                      env=env, capture_output=True, text=True, timeout=20)
            if exported.returncode == 0:
                data = json.loads(exported.stdout)
                for message in data.get("messages", []):
                    info = message.get("info", {})
                    if info.get("role") == "assistant" and info.get("id") in current_messages:
                        provider, model = info.get("providerID"), info.get("modelID")
                        if provider and model and f"{provider}/{model}" not in models:
                            models.append(f"{provider}/{model}")
        except (subprocess.TimeoutExpired, json.JSONDecodeError):
            pass
    write_private(run_dir / "answer.md", answer + "\n")
    summary = {
        "status": "completed" if completed else "timed_out" if timed_out else "interrupted" if interrupted else "failed",
        "session_id": session_id,
        "requested_model": args.model,
        "configured_model": configured_model,
        "observed_models": models,
        "model_verified": bool(models) and bool(expected_model) and models[-1] == expected_model,
        "exit_code": process.returncode,
        "terminal_reason": terminal[-1] if terminal else None,
        "prompt_sha256": hashlib.sha256(prompt.encode("utf-8")).hexdigest(),
        "answer": str(run_dir / "answer.md"),
        "events": str(event_path),
        "stderr": str(error_path),
    }
    write_private(run_dir / "result.json", json.dumps(summary, ensure_ascii=False, indent=2) + "\n")
    print(json.dumps(summary, ensure_ascii=False))
    return 0 if completed else 124 if timed_out else 130 if interrupted else 1


if __name__ == "__main__":
    try:
        sys.exit(main())
    except (OSError, ValueError) as exc:
        print(json.dumps({"status": "failed", "reason": str(exc)}, ensure_ascii=False))
        sys.exit(1)
