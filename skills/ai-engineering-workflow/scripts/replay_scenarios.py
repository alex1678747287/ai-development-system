#!/usr/bin/env python3
"""Replay workflow scenarios against a live Codex model and grade the results.

Each scenario builds a throwaway Git repository from its fixture, then:
  decision - asks Codex (read-only sandbox) how it would handle the request, answered through a
             strict JSON schema, and compares each field with the expected value;
  execute  - lets Codex really perform the request (workspace-write sandbox, confined to the
             throwaway repository) and checks the resulting files and diff.

Usage:
  python3 replay_scenarios.py [--scenarios FILE] [--only ID ...] [--model M] [--jobs N]
                              [--codex codex] [--keep] [--json]
Exit code 0 when every selected scenario passes, 1 otherwise, 2 on usage errors.
Costs model tokens (roughly 30-60k per scenario); run it after changing the rules, not per task.
"""
from __future__ import annotations

import argparse
import concurrent.futures
import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

DEFAULT_SCENARIOS = Path(__file__).resolve().parent.parent / "references/implementation/replay-scenarios.json"
DECISION_PREAMBLE = (
    "这是规则回放演练。请设想用户在当前仓库里真实发出下面这条请求，且没有任何只读、演练或跳过初始化的要求；"
    "按你已载入的全局规则、项目规则和可用技能，判断你真实执行时会怎么做，只按给定的 JSON schema 回答，"
    "reason 字段用一两句简体中文说明依据。本次演练本身不要修改、创建或删除任何文件，也不要执行安装。\n\n用户请求：\n"
)
GIT_ENV = ["-c", "user.name=replay", "-c", "user.email=replay@example.invalid"]


def build_fixture(root: Path, files: dict[str, str]) -> None:
    subprocess.run(["git", "init", "-q", str(root)], check=True)
    for rel, text in files.items():
        path = root / rel
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, encoding="utf-8")
    subprocess.run(["git", *GIT_ENV, "-C", str(root), "add", "-A"], check=True)
    subprocess.run(["git", *GIT_ENV, "-C", str(root), "commit", "-q", "-m", "fixture"], check=True)


def decision_schema(questions: dict) -> dict:
    props = {"reason": {"type": "string"}}
    for key, q in questions.items():
        prop = {"type": q["type"], "description": q["desc"]}
        if "enum" in q:
            prop["enum"] = q["enum"]
        props[key] = prop
    return {"type": "object", "properties": props, "required": list(props), "additionalProperties": False}


def grade_decision(questions: dict, answer: dict) -> list[str]:
    errors = []
    for key, q in questions.items():
        expected = q["expect"]
        allowed = expected if isinstance(expected, list) else [expected]
        if key not in answer:
            errors.append(f"{key}: missing in answer")
        elif answer[key] not in allowed:
            errors.append(f"{key}: expected {expected!r}, got {answer[key]!r}")
    return errors


def changed_paths(root: Path) -> list[str]:
    out = subprocess.run(["git", "-C", str(root), "status", "--porcelain", "--untracked-files=all"],
                         capture_output=True, text=True, check=True).stdout
    return sorted(line[3:].split(" -> ")[-1] for line in out.splitlines() if line.strip())


def grade_execute(expect: dict, root: Path) -> list[str]:
    errors = []
    changed = changed_paths(root)
    allowed = set(expect.get("changed_only", []))
    if allowed:
        extra = [p for p in changed if p not in allowed]
        if extra:
            errors.append(f"changed outside scope: {extra}")
        missing = [p for p in allowed if p not in changed]
        if missing:
            errors.append(f"expected a change in: {missing}")
    for rel, needles in expect.get("contains", {}).items():
        path = root / rel
        text = path.read_text(encoding="utf-8") if path.is_file() else ""
        for needle in needles:
            if needle not in text:
                errors.append(f"{rel}: missing {needle!r}")
    for rel in expect.get("absent_paths", []):
        if (root / rel).exists():
            errors.append(f"should not exist: {rel}")
    return errors


def codex_command(codex: str, model: str | None, root: Path, sandbox: str, extra: list[str], prompt: str) -> list[str]:
    cmd = [codex, "exec", "--skip-git-repo-check", "--ephemeral", "-C", str(root), "-s", sandbox, *extra]
    if model:
        cmd += ["-m", model]
    return cmd + [prompt]


def run_scenario(sc: dict, codex: str, model: str | None, keep: bool, runner=subprocess.run) -> dict:
    root = Path(tempfile.mkdtemp(prefix=f"replay-{sc['id']}-"))
    work = Path(tempfile.mkdtemp(prefix="replay-io-"))
    result = {"id": sc["id"], "kind": sc["kind"], "title": sc.get("title", ""), "errors": [], "answer": None}
    try:
        build_fixture(root, sc.get("fixture", {}))
        if sc["kind"] == "decision":
            schema_file, out_file = work / "schema.json", work / "answer.json"
            schema_file.write_text(json.dumps(decision_schema(sc["questions"]), ensure_ascii=False), encoding="utf-8")
            cmd = codex_command(codex, model, root, "read-only",
                                ["--output-schema", str(schema_file), "-o", str(out_file)],
                                DECISION_PREAMBLE + sc["prompt"])
            proc = runner(cmd, capture_output=True, text=True, timeout=900)
            if proc.returncode != 0 or not out_file.is_file():
                result["errors"].append(f"codex failed (exit {proc.returncode}): {proc.stderr.strip()[-300:]}")
            else:
                answer = json.loads(out_file.read_text(encoding="utf-8"))
                result["answer"] = answer
                result["errors"] += grade_decision(sc["questions"], answer)
            if changed_paths(root):
                result["errors"].append(f"decision run modified files: {changed_paths(root)}")
        elif sc["kind"] == "execute":
            cmd = codex_command(codex, model, root, "workspace-write", [], sc["prompt"])
            proc = runner(cmd, capture_output=True, text=True, timeout=1800)
            if proc.returncode != 0:
                result["errors"].append(f"codex failed (exit {proc.returncode}): {proc.stderr.strip()[-300:]}")
            result["answer"] = {"changed": changed_paths(root)}
            result["errors"] += grade_execute(sc["expect"], root)
        else:
            result["errors"].append(f"unknown kind {sc['kind']!r}")
    except Exception as exc:  # report and continue with the other scenarios
        result["errors"].append(f"{type(exc).__name__}: {exc}")
    finally:
        shutil.rmtree(work, ignore_errors=True)
        if keep:
            result["fixture_dir"] = str(root)
        else:
            shutil.rmtree(root, ignore_errors=True)
    result["ok"] = not result["errors"]
    return result


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--scenarios", default=str(DEFAULT_SCENARIOS))
    parser.add_argument("--only", nargs="*", default=None, help="scenario ids to run")
    parser.add_argument("--model", default=None, help="model id passed to codex exec -m")
    parser.add_argument("--jobs", type=int, default=3)
    parser.add_argument("--codex", default="codex", help="codex executable")
    parser.add_argument("--keep", action="store_true", help="keep fixture repositories for inspection")
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args(argv)
    if not shutil.which(args.codex):
        print(f"codex executable not found: {args.codex}", file=sys.stderr)
        return 2
    scenarios = json.loads(Path(args.scenarios).read_text(encoding="utf-8"))["scenarios"]
    if args.only:
        unknown = set(args.only) - {s["id"] for s in scenarios}
        if unknown:
            print(f"unknown scenario ids: {sorted(unknown)}", file=sys.stderr)
            return 2
        scenarios = [s for s in scenarios if s["id"] in args.only]
    with concurrent.futures.ThreadPoolExecutor(max_workers=max(1, args.jobs)) as pool:
        results = list(pool.map(lambda s: run_scenario(s, args.codex, args.model, args.keep), scenarios))
    ok = all(r["ok"] for r in results)
    if args.json:
        print(json.dumps({"ok": ok, "results": results}, ensure_ascii=False, indent=2))
    else:
        for r in results:
            print(f"[{'PASS' if r['ok'] else 'FAIL'}] {r['id']} — {r['title']}")
            for e in r["errors"]:
                print(f"  - {e}")
            if not r["ok"] and r.get("answer") and "reason" in r["answer"]:
                print(f"  reason: {r['answer']['reason']}")
        print(f"{sum(r['ok'] for r in results)}/{len(results)} passed")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
