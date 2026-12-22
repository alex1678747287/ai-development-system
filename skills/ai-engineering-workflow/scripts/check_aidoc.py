#!/usr/bin/env python3
"""Read-only aiDoc structure/link check. Does not validate code or run commands."""

import argparse
import json
import os
import re
from pathlib import Path
from urllib.parse import unquote, urlsplit


REQUIRED = (
    "AGENTS.md",
    "aiDoc/README.md",
    "aiDoc/relations/repo-profile.md",
    "aiDoc/relations/system-map.md",
    "aiDoc/relations/development-workflow.md",
    "aiDoc/modules/module-index.md",
    "aiDoc/examples/README.md",
    "aiDoc/memory/README.md",
)
INLINE = re.compile(r"\[[^\]\n]*\]\(\s*(?:<([^>\n]+)>|([^\s)]+))(?:\s+\"[^\"\n]*\")?\s*\)")
REFERENCE = re.compile(r"^\s{0,3}\[[^\]]+\]:\s*(?:<([^>]+)>|(\S+))")
EXCLUDED_DIRS = {".git", "node_modules"}


def links(text):
    fence = None
    for number, line in enumerate(text.splitlines(), 1):
        marker = re.match(r"^\s*(`{3,}|~{3,})", line)
        if marker:
            token = marker[1]
            if fence is None:
                fence = token
            elif token[0] == fence[0] and len(token) >= len(fence):
                fence = None
            continue
        if fence:
            continue
        # Inline code examples are not navigational links.
        plain = re.sub(r"(`+).*?\1", "", line)
        matches = list(INLINE.finditer(plain))
        definition = REFERENCE.match(plain)
        if definition:
            matches.append(definition)
        for match in matches:
            yield number, match[1] or match[2]


def check(project):
    root = project.resolve()
    issues, graph = [], {}

    def issue(file, code, line=None):
        entry = {"file": file, "code": code}
        if line is not None:
            entry["line"] = line
        issues.append(entry)

    def safe(path):
        if not path.resolve().is_relative_to(root):
            return False
        return not any(p.is_symlink() for p in (path, *path.parents) if p != root and p.is_relative_to(root))

    for name in REQUIRED:
        path = root / name
        if not safe(path) or not path.is_file():
            issue(name, "missing_or_symlinked_required_file")

    files = {root / "AGENTS.md"}
    base = root / "aiDoc"
    if safe(base) and base.is_dir():
        for directory, dirs, names in os.walk(base, followlinks=False):
            dirs[:] = [d for d in dirs if d not in EXCLUDED_DIRS and not (Path(directory) / d).is_symlink()]
            files.update(Path(directory) / name for name in names if name.endswith(".md"))

    checked = 0
    external = 0
    pending_files = sorted(files, reverse=True)
    visited = set()
    while pending_files:
        file = pending_files.pop()
        if file in visited:
            continue
        visited.add(file)
        if not safe(file) or not file.is_file():
            continue
        name = file.relative_to(root).as_posix()
        graph[name] = set()
        if file.stat().st_size > 2_000_000:
            issue(name, "document_too_large")
            continue
        try:
            text = file.read_text(encoding="utf-8")
        except (OSError, UnicodeError):
            issue(name, "document_unreadable")
            continue
        checked += 1
        if not text.strip():
            issue(name, "empty_document")
        for line, target in links(text):
            try:
                # A source pointer such as main.py:12 is not a URL scheme.
                target = re.sub(r"^([^:?#]+\.[^/:?#]+):\d+(?=[?#]|$)", r"\1", target)
                parsed = urlsplit(target)
            except ValueError:
                issue(name, "invalid_link", line)
                continue
            if parsed.scheme or parsed.netloc:
                external += 1
                continue
            relative = unquote(parsed.path)
            if not relative:
                continue
            relative = re.sub(r":\d+$", "", relative)
            if relative.startswith("/"):
                issue(name, "absolute_local_link", line)
                continue
            path = file.parent / relative
            if not safe(path):
                issue(name, "link_outside_repository_or_symlink", line)
            elif EXCLUDED_DIRS.intersection(path.resolve().relative_to(root).parts):
                issue(name, "link_to_excluded_directory", line)
            elif not path.exists():
                issue(name, "missing_link_target", line)
            else:
                resolved = path.resolve()
                graph[name].add(resolved.relative_to(root).as_posix())
                # Existing docs can own the prose and bridge aiDoc navigation.
                if resolved.suffix == ".md" and resolved.is_file() and resolved not in visited:
                    pending_files.append(resolved)

    reached, pending = set(), ["AGENTS.md"]
    while pending:
        name = pending.pop()
        if name not in reached:
            reached.add(name)
            pending.extend(graph.get(name, ()))
    for name in REQUIRED[1:]:
        if name in graph and name not in reached:
            issue(name, "not_reachable_from_agents")
    return {
        "ok": not issues,
        "documents_checked": checked,
        "external_links_skipped": external,
        "issues": issues,
        "scope": "AGENTS.md, aiDoc Markdown and their linked repository Markdown; explicit target paths only. No anchor, implicit-reference, code, command, or runtime validation; .git and node_modules excluded.",
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("project", type=Path)
    args = parser.parse_args()
    if not args.project.is_dir():
        parser.error("project must be an existing directory")
    result = check(args.project)
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0 if result["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
