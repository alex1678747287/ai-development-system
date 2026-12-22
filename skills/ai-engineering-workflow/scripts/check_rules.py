#!/usr/bin/env python3
"""Read-only health check for the shared rule system used by Codex, Claude Code, DeepSeek Harness and Antigravity.

Checks (all read-only):
  wiring    - each host loads the single shared ~/.agents/AGENTS.md (and memory-guardrails.md)
  budget    - always-loaded rules and the workflow entry stay within byte budgets (adding a rule
              means removing or merging one)
  frontend  - the Claude and Antigravity frontend rules share one body (only frontmatter differs)
  stale     - no *.bak* leftovers inside rule or skill directories
  skills    - every skill the workflow routes to is reachable from each host, and all copies
              resolve to one source
  links     - relative Markdown links inside the workflow skill resolve, and no link reaches into
              another skill by relative path

Usage: python3 check_rules.py [--home DIR] [--max-agents-bytes N] [--json]
Exit code 0 when every check passes, 1 otherwise.
"""
from __future__ import annotations

import argparse
import json
import os
import re
import sys
from pathlib import Path

REQUIRED_SKILLS = [
    "ai-engineering-workflow", "grilling", "new-project", "apple-design", "design-fidelity",
    "ui-check", "gitnexus-cli", "ux-auditor", "taste-design", "ui-craft",
    "product-review-dialogue", "heterogeneous-review", "project-init",
    "gitlab-cicd-project-delivery", "state-machine", "interface-review",
    "variant", "explain-interface", "api-and-interface-design",
    "software-architecture", "clean-code", "safe-refactoring", "reliability-engineering",
    "code-review", "improve-codebase-architecture",
]
DEFAULT_MAX_AGENTS_BYTES = 13 * 1024
# Tight on purpose: each budget leaves little headroom, so a new rule has to replace an old one.
BUDGETS = {
    ".agents/rules/memory-guardrails.md": 3584,
    ".claude/CLAUDE.md": 1024,
    ".claude/rules/frontend-product.md": 2560,
    ".gemini/config/rules/working-with-skills-and-tools.md": 2560,
    ".agents/skills/ai-engineering-workflow/SKILL.md": 7680,
}
FRONTMATTER = re.compile(r"\A---\n.*?\n---\n", re.S)
MD_LINK = re.compile(r"\]\(([^)\s]+)\)")
FENCE = re.compile(r"^```.*?^```", re.S | re.M)


def host_skill_roots(home: Path) -> dict[str, list[Path]]:
    plugins = home / ".gemini/config/plugins"
    plugin_roots = sorted(p / "skills" for p in plugins.iterdir() if (p / "skills").is_dir()) if plugins.is_dir() else []
    return {
        "claude": [home / ".claude/skills"],
        "codex": [home / ".codex/skills", home / ".agents/skills"],
        "dsh": [home / ".dsh/skills", home / ".agents/skills"],
        "antigravity": [home / ".agents/skills", home / ".gemini/config/skills", *plugin_roots],
    }


def same_file(a: Path, b: Path) -> bool:
    try:
        return a.exists() and b.exists() and os.path.samefile(a, b)
    except OSError:
        return False


def check_wiring(home: Path) -> list[str]:
    errors = []
    shared = home / ".agents/AGENTS.md"
    guard = home / ".agents/rules/memory-guardrails.md"
    if not shared.is_file():
        return [f"missing shared rules: {shared}"]
    for host, path in [
        ("codex", home / ".codex/AGENTS.md"),
        ("claude", home / ".claude/AGENTS.md"),
        ("antigravity", home / ".gemini/config/plugins/migrated-settings/rules/AGENTS.md"),
    ]:
        if not same_file(path, shared):
            errors.append(f"{host}: {path} does not resolve to {shared}")
    claude_md = home / ".claude/CLAUDE.md"
    if not claude_md.is_file() or "@AGENTS.md" not in claude_md.read_text(encoding="utf-8").splitlines():
        errors.append(f"claude: {claude_md} must contain a line '@AGENTS.md'")
    dsh_agents = home / ".dsh/AGENTS.md"
    if not dsh_agents.is_file():
        errors.append(f"dsh: missing {dsh_agents}; DSH loads it before {shared}")
    reverse_preset = home / ".dsh/local-plugins/dsh-reverse-mode/cordis.patch.yml"
    if reverse_preset.is_file() and re.search(
        r"^\s*includeDefaultRoots:\s*false\s*$", reverse_preset.read_text(encoding="utf-8"), re.M
    ):
        errors.append(
            f"dsh: {reverse_preset} sets includeDefaultRoots: false, hiding {home / '.agents/skills'} from 逆向模式"
        )
    if guard.is_file():
        for host, path in [
            ("claude", home / ".claude/rules/memory-guardrails.md"),
            ("antigravity", home / ".gemini/config/plugins/migrated-settings/rules/memory-guardrails.md"),
        ]:
            if not same_file(path, guard):
                errors.append(f"{host}: {path} does not resolve to {guard}")
    return errors


def check_budget(home: Path, agents_limit: int) -> list[str]:
    errors = []
    for rel, limit in {".agents/AGENTS.md": agents_limit, **BUDGETS}.items():
        path = home / rel
        if path.is_file() and (size := path.stat().st_size) > limit:
            errors.append(f"{path} is {size} bytes, over the {limit}-byte budget; remove or merge a rule")
    return errors


def body(path: Path) -> str:
    return FRONTMATTER.sub("", path.read_text(encoding="utf-8"), count=1)


def check_frontend(home: Path) -> list[str]:
    claude = home / ".claude/rules/frontend-product.md"
    agy = home / ".gemini/config/plugins/migrated-settings/rules/frontend-product.md"
    missing = [str(p) for p in (claude, agy) if not p.is_file()]
    if missing:
        return [f"missing frontend rule: {m}" for m in missing]
    return [] if body(claude) == body(agy) else [f"frontend rule bodies differ: {claude} vs {agy}"]


def iter_files(root: Path, max_depth: int):
    root_depth = len(root.parts)
    for dirpath, dirnames, filenames in os.walk(root, followlinks=True):
        dirnames[:] = [d for d in dirnames if d not in {"node_modules", ".git"}]
        if len(Path(dirpath).parts) - root_depth >= max_depth:
            dirnames[:] = []
        for name in filenames:
            yield Path(dirpath) / name


def check_stale(home: Path) -> list[str]:
    roots = [home / ".agents/rules", home / ".claude/rules", home / ".gemini/config/rules",
             home / ".gemini/config/plugins/migrated-settings/rules"]
    for paths in host_skill_roots(home).values():
        roots.extend(paths)
    found = set()
    for root in roots:
        if root.is_dir():
            for f in iter_files(root, 4):
                if ".bak" in f.name:
                    found.add(os.path.realpath(f))
    for f in (home / ".agents/AGENTS.md", home / ".claude/CLAUDE.md"):
        for sibling in f.parent.glob(f.name + ".bak*") if f.parent.is_dir() else []:
            found.add(os.path.realpath(sibling))
    return [f"stale backup inside a rule/skill directory: {f}" for f in sorted(found)]


def check_skills(home: Path, required: list[str]) -> list[str]:
    errors = []
    for skill in required:
        sources = set()
        for host, roots in host_skill_roots(home).items():
            hits = [r / skill / "SKILL.md" for r in roots if (r / skill / "SKILL.md").is_file()]
            if not hits:
                errors.append(f"{host}: skill '{skill}' not found under {', '.join(map(str, roots))}")
            sources.update(os.path.realpath(h) for h in hits)
        if len(sources) > 1:
            errors.append(f"skill '{skill}' has diverging copies: {', '.join(sorted(sources))}")
    return errors


def check_links(skill_dir: Path) -> list[str]:
    errors = []
    skill_dir = skill_dir.resolve()
    for md in sorted(skill_dir.rglob("*.md")):
        text = FENCE.sub("", md.read_text(encoding="utf-8"))  # links in code fences are illustrative
        for target in MD_LINK.findall(text):
            if re.match(r"^[a-z]+:", target) or target.startswith("#"):
                continue
            path = target.split("#", 1)[0]
            resolved = (md.parent / path).resolve()
            if not resolved.exists():
                errors.append(f"{md.relative_to(skill_dir)}: broken link {target}")
            elif skill_dir not in resolved.parents and resolved != skill_dir:
                errors.append(f"{md.relative_to(skill_dir)}: link leaves the skill ({target}); refer to other skills by name")
    return errors


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--home", default=str(Path.home()), help="home directory to inspect")
    parser.add_argument("--max-agents-bytes", type=int, default=DEFAULT_MAX_AGENTS_BYTES)
    parser.add_argument("--json", action="store_true", help="print machine-readable results")
    args = parser.parse_args(argv)
    home = Path(args.home).expanduser()
    skill_dir = home / ".agents/skills/ai-engineering-workflow"
    results = {
        "wiring": check_wiring(home),
        "budget": check_budget(home, args.max_agents_bytes),
        "frontend": check_frontend(home),
        "stale": check_stale(home),
        "skills": check_skills(home, REQUIRED_SKILLS),
        "links": check_links(skill_dir) if skill_dir.is_dir() else [f"missing skill: {skill_dir}"],
    }
    ok = not any(results.values())
    if args.json:
        print(json.dumps({"ok": ok, "checks": results}, ensure_ascii=False, indent=2))
    else:
        for name, errors in results.items():
            print(f"[{'PASS' if not errors else 'FAIL'}] {name}")
            for e in errors:
                print(f"  - {e}")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
