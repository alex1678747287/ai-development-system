#!/usr/bin/env python3
"""Read-only Git scope check with optional pre-task dirty-file fingerprints."""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import stat
import subprocess
from pathlib import Path


BASELINE_SCHEMA = "scope-baseline/v1"


def run_git(repo: Path, *args: str) -> str:
    result = subprocess.run(
        ["git", "-c", "core.quotePath=false", "-C", str(repo), *args],
        check=True, capture_output=True,
    )
    return os.fsdecode(result.stdout)


def normalize(value: str) -> str:
    if not isinstance(value, str) or not value or "\0" in value:
        raise ValueError("path must be a nonempty repository-relative string")
    path = Path(value)
    if path.is_absolute() or ".." in path.parts:
        raise ValueError(f"path must stay inside the repository: {value!r}")
    return path.as_posix().rstrip("/") or "."


def matches(path: str, rule: str) -> bool:
    return rule == "." or path == rule or path.startswith(f"{rule}/")


def repository_base(repo: Path, base: str) -> tuple[Path, str]:
    root = repo.resolve()
    actual = Path(run_git(root, "rev-parse", "--show-toplevel").removesuffix("\n")).resolve()
    if actual != root:
        raise ValueError(f"use the repository root: {actual}")
    oid = run_git(root, "rev-parse", "--verify", "--end-of-options", f"{base}^{{tree}}").strip()
    return root, oid


def changed_paths(root: Path, base_oid: str) -> set[str]:
    paths = set()
    for cached in ((), ("--cached",)):
        output = run_git(root, "diff", *cached, "--no-ext-diff", "--no-renames",
                         "--name-only", "-z", base_oid, "--")
        paths.update(output.split("\0")[:-1])
    paths.update(run_git(root, "ls-files", "--others", "--exclude-standard", "-z").split("\0")[:-1])
    return paths


def index_entries(root: Path) -> dict[str, list[str]]:
    entries: dict[str, list[str]] = {}
    for record in run_git(root, "ls-files", "--stage", "-z").split("\0")[:-1]:
        metadata, path = record.split("\t", 1)
        entries.setdefault(path, []).append(metadata)
    return entries


def worktree_fingerprint(root: Path, name: str) -> dict:
    path = root / name
    # Never follow a replaced parent directory into another tree.
    if any(parent.is_symlink() for parent in path.parents if parent != root and parent.is_relative_to(root)):
        return {"kind": "unsupported"}
    try:
        before = path.lstat()
    except (FileNotFoundError, NotADirectoryError):
        return {"kind": "missing"}
    if stat.S_ISLNK(before.st_mode):
        return {"kind": "symlink", "sha256": hashlib.sha256(os.fsencode(os.readlink(path))).hexdigest()}
    if not stat.S_ISREG(before.st_mode):
        # Directories (including submodules) and special files cannot be safely
        # excluded using a file fingerprint. Keep them in scope checks.
        return {"kind": "unsupported"}
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    after = path.lstat()
    if (before.st_ino, before.st_mode, before.st_size, before.st_mtime_ns) != (
        after.st_ino, after.st_mode, after.st_size, after.st_mtime_ns
    ):
        raise ValueError(f"file changed while checking: {name!r}; rerun after writes finish")
    return {"kind": "file", "sha256": digest.hexdigest(), "execute_bits": before.st_mode & 0o111}


def fingerprint(root: Path, name: str, index: dict[str, list[str]]) -> dict:
    return {"worktree": worktree_fingerprint(root, name), "index": index.get(name, [])}


def capture_baseline(repo: Path, base: str = "HEAD") -> dict:
    root, oid = repository_base(repo, base)
    index = index_entries(root)
    return {
        "schema": BASELINE_SCHEMA,
        "repo": str(root),
        "base_oid": oid,
        "files": {name: fingerprint(root, name, index) for name in sorted(changed_paths(root, oid))},
    }


def validate_baseline(baseline: dict, root: Path, oid: str) -> dict:
    if not isinstance(baseline, dict) or baseline.get("schema") != BASELINE_SCHEMA:
        raise ValueError(f"baseline must use {BASELINE_SCHEMA}")
    if baseline.get("repo") != str(root) or baseline.get("base_oid") != oid:
        raise ValueError("baseline repository or base revision does not match this check")
    files = baseline.get("files")
    if not isinstance(files, dict):
        raise ValueError("baseline files must be an object")
    for name, value in files.items():
        if normalize(name) != name or name == "." or not isinstance(value, dict):
            raise ValueError("baseline contains an invalid file entry")
        worktree, index = value.get("worktree"), value.get("index")
        if not isinstance(worktree, dict) or not isinstance(worktree.get("kind"), str) or worktree["kind"] not in {"missing", "file", "symlink", "unsupported"}:
            raise ValueError(f"invalid worktree fingerprint: {name!r}")
        if worktree["kind"] in {"file", "symlink"} and not re.fullmatch(r"[0-9a-f]{64}", str(worktree.get("sha256", ""))):
            raise ValueError(f"invalid content fingerprint: {name!r}")
        if worktree["kind"] == "file" and (type(worktree.get("execute_bits")) is not int or worktree["execute_bits"] & ~0o111):
            raise ValueError(f"invalid execute bits: {name!r}")
        if not isinstance(index, list) or not all(isinstance(entry, str) and re.fullmatch(r"[0-7]{6} [0-9a-f]{40}(?:[0-9a-f]{24})? [0-3]", entry) for entry in index):
            raise ValueError(f"invalid index fingerprint: {name!r}")
    return files


def check(repo: Path, owned: list[str], ignored: list[str], base: str = "HEAD", baseline: dict | None = None) -> dict:
    root, oid = repository_base(repo, base)
    owned_rules = [normalize(value) for value in owned]
    ignored_rules = [normalize(value) for value in ignored]
    if ignored_rules and baseline is None:
        raise ValueError("--ignore requires a baseline captured before task edits")
    previous = validate_baseline(baseline, root, oid) if baseline is not None else {}
    changed = changed_paths(root, oid)
    current = {}
    if baseline is not None:
        index = index_entries(root)
        current = {name: fingerprint(root, name, index) for name in changed | previous.keys()}
        # Includes formerly untracked files deleted during this task, and dirty
        # tracked files reset to base: neither necessarily appears in git diff.
        changed.update(
            name for name, value in previous.items()
            if current[name] != value or value["worktree"]["kind"] == "unsupported"
        )
    ignored_files = sorted(
        name for name in changed
        if any(matches(name, rule) for rule in ignored_rules)
        and name in previous and current[name] == previous[name]
        and current[name]["worktree"]["kind"] != "unsupported"
    )
    considered = sorted(changed - set(ignored_files))
    out_of_scope = [name for name in considered if not any(matches(name, rule) for rule in owned_rules)]
    return {
        "ok": not out_of_scope,
        "base": oid,
        "owned": owned_rules,
        "ignored": ignored_rules,
        "changed_files": sorted(changed),
        "ignored_files": ignored_files,
        "checked_files": considered,
        "out_of_scope": out_of_scope,
        "scope": "Tracked worktree/index changes (both rename paths) and non-ignored untracked files. A baseline excludes only unchanged pre-task fingerprints; read-only, not semantic validation or a recovery backup.",
    }


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("repo", type=Path)
    parser.add_argument("--owned", action="append", default=[], help="owned repository-relative file or directory")
    parser.add_argument("--ignore", action="append", default=[], help="unchanged pre-task path; requires --baseline")
    parser.add_argument("--base", default="HEAD", help="Git revision/tree used as the comparison base")
    group = parser.add_mutually_exclusive_group()
    group.add_argument("--capture-baseline", action="store_true", help="print pre-task dirty fingerprints as JSON")
    group.add_argument("--baseline", type=Path, help="read a previously captured baseline JSON")
    args = parser.parse_args()
    if args.capture_baseline and (args.owned or args.ignore):
        parser.error("--capture-baseline cannot be combined with --owned or --ignore")
    if not args.capture_baseline and not args.owned:
        parser.error("--owned is required for a scope check")
    try:
        if args.capture_baseline:
            result = capture_baseline(args.repo, args.base)
        else:
            baseline = json.loads(args.baseline.read_text(encoding="utf-8")) if args.baseline else None
            result = check(args.repo, args.owned, args.ignore, args.base, baseline)
    except (OSError, ValueError, subprocess.CalledProcessError) as error:
        parser.error(str(error))
    print(json.dumps(result, ensure_ascii=True, indent=2))
    return 0 if args.capture_baseline or result["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
