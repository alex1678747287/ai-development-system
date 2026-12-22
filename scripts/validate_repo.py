#!/usr/bin/env python3
"""Repository validation gate for ai-development-system.

Checks:
1. skills/manifest.json matches skills/* directories 1:1.
2. Every skills/<name>/SKILL.md has valid frontmatter with name + description.
3. All relative Markdown links in README.md, docs/, rules/, and skills/*/SKILL.md resolve,
   AND core skills have zero cross-skill broken relative links when installed alone.
4. Sanitization scan: no personal home paths, personal branch names, secrets, caches, or logs.
5. ai-engineering-workflow unit tests pass.
5b. Rule budgets: always-loaded team rules and the workflow entry stay within byte budgets
    (adding a rule means removing or merging one; do not raise a budget to make room).
6. Comprehensive end-to-end installer & doctor regression tests in isolated temporary HOMEs:
   - dry-run does not mutate disk;
   - existing host skill dirs & legacy host rules are backed up OUTSIDE scan dirs (no .bak inside skills/);
   - legacy ~/.codex/AGENTS.override.md, ~/.claude/CLAUDE.md (incl. dotfiles symlink without mutating target),
     ~/.claude/rules/*.md, ~/.gemini/config/rules/*.md, and ~/.gemini/GEMINI.md are backed up and replaced so only ONE team rule set applies;
   - relative symlink ~/.codex/skills -> ../.agents/skills is recognized via realpath;
   - ~/.agents/AGENTS.local.md is loaded across Codex (merged), Claude Code (@import), Antigravity (symlink);
   - Antigravity plugin-provided duplicate skills are skipped by default and accepted by doctor;
   - doctor.py reports WARN when legacy conflicting rules are reintroduced;
   - invalid --group fails with nonzero exit code;
   - --host-mode copy (Windows-safe no-symlink mode) and --json output work cleanly;
   - bash wrappers install.sh & doctor.sh forward properly.
"""

from __future__ import annotations

import json
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]
SKILLS_DIR = REPO_ROOT / "skills"
MANIFEST_PATH = SKILLS_DIR / "manifest.json"

FORBIDDEN_FILENAMES = {".DS_Store", "opencode.json"}
FORBIDDEN_DIRNAMES = {".pytest_cache", "__pycache__", "runs", "node_modules"}

FORBIDDEN_PATTERNS = [
    (re.compile(r"/Users/[^/\s]+/"), "personal macOS home path"),
    (re.compile(r"\b[0-9]{5,}@qq\.com"), "personal email"),
    (re.compile(r"-----BEGIN [A-Z ]*PRIVATE KEY-----"), "private key block"),
    (re.compile(r"\bglpat-[A-Za-z0-9_-]{12,}\b"), "GitLab PAT"),
    (re.compile(r"\bghp_[A-Za-z0-9]{20,}\b"), "GitHub PAT"),
    (re.compile(r"\bAKIA[0-9A-Z]{16}\b"), "AWS access key"),
    (re.compile(r"\bsk-[A-Za-z0-9]{24,}\b"), "API secret key"),
]

# Tight on purpose: each budget leaves little headroom, so a new rule has to replace an old one.
RULE_BUDGETS = {
    "rules/AGENTS.team.md": 13 * 1024,
    "skills/ai-engineering-workflow/SKILL.md": 7680,
}

LINK_RE = re.compile(r"\[[^\]]+\]\(([^)]+)\)")


def check_manifest_and_frontmatter(errors: list[str]) -> list[str]:
    if not MANIFEST_PATH.is_file():
        errors.append(f"Missing manifest: {MANIFEST_PATH}")
        return []
    data = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    entries = data.get("skills", [])
    manifest_names = [item["name"] for item in entries]
    if len(manifest_names) != len(set(manifest_names)):
        errors.append("Duplicate skill names found in skills/manifest.json")

    actual_dirs = sorted(p.name for p in SKILLS_DIR.iterdir() if p.is_dir())
    missing_in_manifest = sorted(set(actual_dirs) - set(manifest_names))
    missing_on_disk = sorted(set(manifest_names) - set(actual_dirs))
    if missing_in_manifest:
        errors.append(f"Skills on disk missing from manifest.json: {missing_in_manifest}")
    if missing_on_disk:
        errors.append(f"Skills in manifest.json missing on disk: {missing_on_disk}")

    for name in actual_dirs:
        skill_md = SKILLS_DIR / name / "SKILL.md"
        if not skill_md.is_file():
            errors.append(f"Missing SKILL.md in skills/{name}")
            continue
        text = skill_md.read_text(encoding="utf-8")
        if not text.startswith("---\n"):
            errors.append(f"Missing YAML frontmatter in skills/{name}/SKILL.md")
            continue
        end = text.find("\n---\n", 4)
        if end == -1:
            errors.append(f"Unterminated YAML frontmatter in skills/{name}/SKILL.md")
            continue
        fm = text[4:end]
        name_m = re.search(r"^name:\s*(.+?)\s*$", fm, re.MULTILINE)
        desc_m = re.search(r"^description:\s*(.+?)\s*$", fm, re.MULTILINE)
        if not name_m:
            errors.append(f"Frontmatter missing name in skills/{name}/SKILL.md")
        else:
            fm_name = name_m.group(1).strip().strip("\"'")
            if fm_name != name and not fm_name.endswith(f"::{name}"):
                errors.append(f"Frontmatter name mismatch in skills/{name}/SKILL.md: {fm_name!r} != {name!r}")
        if not desc_m:
            errors.append(f"Frontmatter missing description in skills/{name}/SKILL.md")

    return actual_dirs


def strip_code_fences(text: str) -> str:
    out = []
    in_fence = False
    for line in text.splitlines():
        if line.strip().startswith("```"):
            in_fence = not in_fence
            continue
        if not in_fence:
            out.append(line)
    return re.sub(r"`[^`\n]+`", "", "\n".join(out))


def check_markdown_links(errors: list[str]):
    md_files = [REPO_ROOT / "README.md"]
    md_files.extend(sorted((REPO_ROOT / "docs").rglob("*.md")))
    md_files.extend(sorted((REPO_ROOT / "rules").rglob("*.md")))
    md_files.extend(sorted(SKILLS_DIR.glob("*/SKILL.md")))
    for sub in ("ai-engineering-workflow", "gitnexus-cli", "gitlab-cicd-project-delivery"):
        md_files.extend(sorted((SKILLS_DIR / sub / "references").rglob("*.md")))

    seen = set()
    for md in md_files:
        if md in seen or not md.is_file():
            continue
        seen.add(md)
        body = strip_code_fences(md.read_text(encoding="utf-8", errors="replace"))
        for match in LINK_RE.finditer(body):
            raw = match.group(1).strip()
            if not raw or raw.startswith(("#", "http://", "https://", "mailto:", "file://")):
                continue
            target_part = raw.split("#", 1)[0].split("?", 1)[0].strip()
            if not target_part or target_part.startswith("<"):
                continue
            resolved = (md.parent / target_part).resolve()
            if not resolved.exists():
                rel_md = md.relative_to(REPO_ROOT)
                errors.append(f"Broken relative link in {rel_md}: {raw}")


def check_core_cross_skill_links(errors: list[str]):
    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))["skills"]
    core_names = {s["name"] for s in manifest if s["tier"] == "core"}
    for name in sorted(core_names):
        skill_md = SKILLS_DIR / name / "SKILL.md"
        body = strip_code_fences(skill_md.read_text(encoding="utf-8", errors="replace"))
        for match in LINK_RE.finditer(body):
            raw = match.group(1).strip()
            if raw.startswith("../"):
                target_skill = raw.split("/")[1] if len(raw.split("/")) > 1 else ""
                if target_skill and target_skill not in core_names:
                    errors.append(
                        f"Core skill skills/{name}/SKILL.md has relative link to non-core skill: {raw}"
                    )


def check_sanitization(errors: list[str]):
    this_file = Path(__file__).resolve()
    for dp, dns, fns in os.walk(REPO_ROOT):
        rel_dir = Path(dp).relative_to(REPO_ROOT)
        if ".git" in rel_dir.parts:
            dns[:] = []
            continue
        for d in list(dns):
            if d in FORBIDDEN_DIRNAMES:
                errors.append(f"Forbidden directory present: {(rel_dir / d).as_posix()}")
                dns.remove(d)
        for fn in fns:
            fp = Path(dp) / fn
            if fn in FORBIDDEN_FILENAMES or ".bak" in fn or fn.endswith(".pyc"):
                errors.append(f"Forbidden file present: {fp.relative_to(REPO_ROOT).as_posix()}")
                continue
            if fp.resolve() == this_file or fp.resolve().parent in {
                (REPO_ROOT / "rules/hooks").resolve(),
                (SKILLS_DIR / "ai-engineering-workflow/assets/hooks").resolve(),
            }:
                continue
            if fp.stat().st_size > 512_000:
                continue
            try:
                content = fp.read_text(encoding="utf-8")
            except UnicodeDecodeError:
                continue
            for regex, label in FORBIDDEN_PATTERNS:
                if regex.search(content):
                    errors.append(f"Sanitization hit ({label}) in {fp.relative_to(REPO_ROOT).as_posix()}")


def check_rule_budgets(errors: list[str]):
    for rel, limit in RULE_BUDGETS.items():
        path = REPO_ROOT / rel
        if path.is_file() and path.stat().st_size > limit:
            errors.append(f"{rel} is {path.stat().st_size} bytes, over the {limit}-byte budget; remove or merge a rule")


def run_workflow_tests(errors: list[str]):
    scripts_dir = SKILLS_DIR / "ai-engineering-workflow" / "scripts"
    proc = subprocess.run(
        [sys.executable, "-B", "-m", "unittest", "discover", "-s", str(scripts_dir), "-p", "test_*.py", "-v"],
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
    )
    if proc.returncode != 0:
        errors.append(f"ai-engineering-workflow unit tests failed:\n{proc.stdout}\n{proc.stderr}")
    else:
        summary = [ln for ln in (proc.stderr or proc.stdout).splitlines() if ln.startswith("Ran ") or ln.strip() == "OK"]
        print("[PASS] ai-engineering-workflow tests:", " | ".join(summary))


def run_cmd(cmd: list[str]) -> subprocess.CompletedProcess[str]:
    return subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")


def run_install_and_doctor_regression(errors: list[str]):
    install_py = str(REPO_ROOT / "scripts/install.py")
    doctor_py = str(REPO_ROOT / "scripts/doctor.py")
    install_sh = str(REPO_ROOT / "scripts/install.sh")
    doctor_sh = str(REPO_ROOT / "scripts/doctor.sh")

    # Scenario 1: Complex existing user environment (old skills, symlinked CLAUDE.md, Antigravity plugin dup, username)
    with tempfile.TemporaryDirectory(prefix="user home ") as tmp:
        h = Path(tmp)
        # Old real skill dir in ~/.codex/skills & ~/.claude/skills
        (h / ".codex/skills/ai-engineering-workflow").mkdir(parents=True)
        (h / ".codex/skills/ai-engineering-workflow/SKILL.md").write_text("old", encoding="utf-8")
        (h / ".claude/skills/code-review").mkdir(parents=True)
        (h / ".claude/skills/code-review/SKILL.md").write_text("old", encoding="utf-8")

        # Symlinked dotfiles CLAUDE.md + legacy ~/.claude/rules/custom.md
        (h / "dotfiles").mkdir()
        dotfiles_claude = h / "dotfiles/CLAUDE.md"
        dotfiles_claude.write_text("# My existing dotfiles Claude notes\n", encoding="utf-8")
        (h / ".claude/CLAUDE.md").symlink_to(dotfiles_claude)
        (h / ".claude/rules").mkdir(parents=True)
        (h / ".claude/rules/old-claude-rule.md").write_text("# Old claude rule\n", encoding="utf-8")

        # Legacy Codex override file that would otherwise shadow AGENTS.md
        (h / ".codex/AGENTS.override.md").write_text("# Old codex override\n", encoding="utf-8")

        # Antigravity with legacy custom rules + GEMINI.md + pre-installed context7 plugin providing context7-mcp
        (h / ".gemini/config/rules").mkdir(parents=True)
        (h / ".gemini/config/rules/old-custom.md").write_text("# Old custom agy rule\n", encoding="utf-8")
        (h / ".gemini/GEMINI.md").write_text("# Old user global rule\n", encoding="utf-8")
        plugin_skill = h / ".gemini/config/plugins/context7/skills/context7-mcp"
        plugin_skill.mkdir(parents=True)
        (plugin_skill / "SKILL.md").write_text("---\nname: context7-mcp\ndescription: plugin\n---\n", encoding="utf-8")

        (h / ".dsh").mkdir()
        # 1a. Invalid --group must fail
        bad = run_cmd([sys.executable, install_py, "--home", str(h), "--group", "nonexistent-group"])
        if bad.returncode == 0:
            errors.append("install.py accepted invalid --group without failing")
            return

        # 1b. Dry-run with --json must not create ~/.agents
        dry = run_cmd([sys.executable, install_py, "--home", str(h), "--username", "zhangsan", "--dry-run", "--json"])
        if dry.returncode != 0 or (h / ".agents").exists():
            errors.append(f"install.py --dry-run failed or mutated disk:\n{dry.stdout}\n{dry.stderr}")
            return
        dry_data = json.loads(dry.stdout)
        if "context7-mcp" not in dry_data.get("skipped_plugin_duplicates", []):
            errors.append("install.py did not skip Antigravity plugin duplicate skill context7-mcp")
            return

        old_workflow = h / ".agents/skills/ai-engineering-workflow"
        old_workflow.mkdir(parents=True)
        (old_workflow / "personal.md").write_text("preserve", encoding="utf-8")

        # 1c. Real install with --username and --json
        res = run_cmd([sys.executable, install_py, "--home", str(h), "--username", "zhangsan", "--json"])
        if res.returncode != 0:
            errors.append(f"install.py failed:\n{res.stdout}\n{res.stderr}")
            return
        data = json.loads(res.stdout)

        if not data["hosts"].get("dsh") or not any(
            (Path(path) / "personal.md").is_file() for path in data["backups"]
        ):
            errors.append("DSH detection or shared workflow backup failed")
            return
        for name in ("apple-design", "heterogeneous-review", "ai-engineering-workflow", "last30days"):
            if not (h / ".agents/skills" / name / "SKILL.md").is_file():
                errors.append(f"Default install missing {name}")
                return

        # Check the portable research engine, not just its skill entry.
        research = h / ".agents/skills/last30days"
        for relative in ("LICENSE", "scripts/last30days.py", "scripts/lib/env.py", "references/runtime.md"):
            if not (research / relative).is_file():
                errors.append(f"Default install missing last30days/{relative}")
                return

        # Verify NO .bak directories inside host skill scan dirs
        for scan_rel in (".codex/skills", ".claude/skills", ".agents/skills"):
            baks = [p.name for p in (h / scan_rel).iterdir() if ".bak." in p.name]
            if baks:
                errors.append(f"Leftover .bak inside scan dir {scan_rel}: {baks}")
                return
        if not data.get("backups"):
            errors.append("Expected old skill dirs to be backed up under ~/.agents/backups/")
            return

        # Verify legacy CLAUDE.md symlink was backed up & replaced with pure team thin entry without mutating dotfiles target
        if (h / ".claude/CLAUDE.md").is_symlink():
            errors.append("install.py did not replace legacy symlinked ~/.claude/CLAUDE.md with pure team entry")
            return
        claude_txt = (h / ".claude/CLAUDE.md").read_text(encoding="utf-8")
        if claude_txt != "@~/.agents/AGENTS.md\n@~/.agents/AGENTS.local.md\n":
            errors.append(f"~/.claude/CLAUDE.md should be pure team thin entry, got: {claude_txt!r}")
            return
        if dotfiles_claude.read_text(encoding="utf-8") != "# My existing dotfiles Claude notes\n":
            errors.append("install.py unexpectedly mutated external dotfiles CLAUDE.md target")
            return
        if (h / ".claude/rules/old-claude-rule.md").exists():
            errors.append("install.py did not move aside legacy ~/.claude/rules/old-claude-rule.md")
            return

        # Verify legacy Codex AGENTS.override.md was moved to backup and Codex merged rules include personal dev-zhangsan
        if (h / ".codex/AGENTS.override.md").exists():
            errors.append("install.py did not move aside legacy ~/.codex/AGENTS.override.md")
            return
        codex_txt = (h / ".codex/AGENTS.md").read_text(encoding="utf-8")
        if "dev-zhangsan" not in codex_txt:
            errors.append("Codex AGENTS.md did not include custom AGENTS.local.md content")
            return

        # Verify Antigravity moved aside legacy rules, replaced GEMINI.md with pointer, linked team rules & skipped dup
        if (h / ".gemini/config/rules/old-custom.md").exists():
            errors.append("install.py did not move aside legacy ~/.gemini/config/rules/old-custom.md")
            return
        gemini_txt = (h / ".gemini/GEMINI.md").read_text(encoding="utf-8")
        if "# Old user global rule" in gemini_txt or "SINGLE SOURCE OF TRUTH" not in gemini_txt:
            errors.append(f"install.py did not replace legacy ~/.gemini/GEMINI.md with thin pointer: {gemini_txt!r}")
            return
        if not (h / ".gemini/config/rules/team-agents.md").is_symlink() or not (h / ".gemini/config/rules/team-agents-local.md").is_symlink():
            errors.append("Antigravity rules did not link both team-agents.md and team-agents-local.md")
            return
        if (h / ".agents/skills/context7-mcp").exists():
            errors.append("context7-mcp should have been skipped due to Antigravity plugin duplicate")
            return

        # 1d. doctor.py --json must pass with ZERO legacy-rule warnings
        doc = run_cmd([sys.executable, doctor_py, "--home", str(h), "--json"])
        if doc.returncode != 0:
            errors.append(f"doctor.py failed:\n{doc.stdout}\n{doc.stderr}")
            return
        doc_data = json.loads(doc.stdout)
        if not doc_data.get("ok"):
            errors.append(f"doctor.py JSON reported not ok: {doc_data}")
            return
        conflict_items = {
            c["item"]
            for c in doc_data.get("checks", [])
            if c["level"] == "WARN" and c["item"].startswith("host_")
        }
        if conflict_items:
            errors.append(f"doctor.py unexpectedly reported host warnings after clean override: {conflict_items}")
            return

        # 1e. Idempotent rerun via bash wrappers must succeed and produce NO extra backups
        r2_json = run_cmd([sys.executable, install_py, "--home", str(h), "--json"])
        if r2_json.returncode != 0 or json.loads(r2_json.stdout).get("backups"):
            errors.append(f"Idempotent rerun created unexpected backups or failed:\n{r2_json.stdout}\n{r2_json.stderr}")
            return
        r2 = run_cmd(["bash", install_sh, "--home", str(h)])
        d2 = run_cmd(["bash", doctor_sh, "--home", str(h)])
        if r2.returncode != 0 or d2.returncode != 0:
            errors.append(f"bash wrappers failed:\n{r2.stderr}\n{d2.stderr}")
            return

        # A stale script must fail even if SKILL.md is present and unchanged.
        script = old_workflow / "scripts/progress.py"
        script.write_text("stale", encoding="utf-8")
        drift = run_cmd([sys.executable, doctor_py, "--home", str(h), "--json"])
        if drift.returncode != 1 or "progress.py" not in drift.stdout:
            errors.append("doctor.py failed to detect a stale workflow tool")
            return
        repair = run_cmd([sys.executable, install_py, "--home", str(h), "--json"])
        if repair.returncode or script.read_bytes() != (SKILLS_DIR / "ai-engineering-workflow/scripts/progress.py").read_bytes():
            errors.append("install.py did not restore the workflow tool")
            return

        # 1f. Reintroducing legacy conflicting rules must trigger doctor.py warnings
        (h / ".claude/CLAUDE.md").write_text("@~/.agents/AGENTS.md\n@~/.agents/AGENTS.local.md\n\n# Conflicting rule\n", encoding="utf-8")
        (h / ".gemini/config/rules/conflict.md").write_text("# Conflict\n", encoding="utf-8")
        (h / ".gemini/GEMINI.md").write_text("# Conflicting global rule\n", encoding="utf-8")
        (h / ".codex/AGENTS.override.md").write_text("# Conflicting override\n", encoding="utf-8")
        doc_warn = run_cmd([sys.executable, doctor_py, "--home", str(h), "--json"])
        warn_items = {c["item"] for c in json.loads(doc_warn.stdout).get("checks", []) if c["level"] == "WARN"}
        expected_warns = {
            "host_codex_override",
            "host_claude",
            "host_antigravity_extra_rules",
            "host_antigravity_gemini_md",
        }
        if not expected_warns.issubset(warn_items):
            errors.append(f"doctor.py missed conflict warnings: expected {expected_warns}, got {warn_items}")
            return

    # Scenario 2: Relative symlink ~/.codex/skills -> ../.agents/skills + copy-only Windows-safe mode
    with tempfile.TemporaryDirectory() as tmp:
        h = Path(tmp)
        (h / ".agents/skills").mkdir(parents=True)
        (h / ".codex").mkdir()
        (h / ".codex/skills").symlink_to("../.agents/skills")
        (h / ".claude").mkdir()
        r = run_cmd([sys.executable, install_py, "--home", str(h), "--host-mode", "copy", "--json"])
        if r.returncode != 0:
            errors.append(f"Relative symlink / copy-mode test failed:\n{r.stdout}\n{r.stderr}")
            return
        if not (h / ".codex/skills").is_symlink() or (h / ".agents/skills/ai-engineering-workflow").is_symlink():
            errors.append("Relative symlink or copy-mode semantics violated")
            return
        if not (h / ".claude/skills/ai-engineering-workflow/SKILL.md").is_file() or (h / ".claude/skills/ai-engineering-workflow").is_symlink():
            errors.append("--host-mode copy did not copy skills cleanly into ~/.claude/skills")
            return

    print("[PASS] install.py/install.sh & doctor.py/doctor.sh multi-host regression tests (all edge cases)")


def run_hooks_regression(errors: list[str]):
    hooks_dir = REPO_ROOT / "rules/hooks"
    install_hooks = str(hooks_dir / "install-git-hooks.sh")
    guard_py = str(hooks_dir / "guard-command.py")

    # 1. Test guard-command.py allow & block decisions
    blocked_cmds = [
        '{"command": "git push --force origin dev-alice"}',
        '{"tool_input": {"command": "git push origin main"}}',
        '{"CommandLine": "git reset --hard HEAD~1"}',
        '{"command": "rm -rf /"}',
    ]
    for payload in blocked_cmds:
        p = subprocess.run([sys.executable, guard_py], input=payload, capture_output=True, text=True)
        if p.returncode != 2:
            errors.append(f"guard-command.py failed to block {payload} (rc={p.returncode})")
            return

    allowed_cmds = [
        '{"command": "git status --short"}',
        '{"tool_input": {"command": "git push -u origin dev-alice"}}',
    ]
    for payload in allowed_cmds:
        p = subprocess.run([sys.executable, guard_py], input=payload, capture_output=True, text=True)
        if p.returncode != 0:
            errors.append(f"guard-command.py falsely blocked {payload} (rc={p.returncode}): {p.stderr}")
            return

    # 2. Test Git pre-commit & pre-push hooks in isolated temp repo
    with tempfile.TemporaryDirectory() as tmp:
        repo = Path(tmp) / "demo"
        repo.mkdir()
        run_cmd(["git", "-C", str(repo), "init", "-q"])
        run_cmd(["git", "-C", str(repo), "config", "user.name", "Test"])
        run_cmd(["git", "-C", str(repo), "config", "user.email", "test@example.com"])

        # Dry-run must not install hooks
        d = run_cmd(["bash", install_hooks, "--repo", str(repo), "--dry-run"])
        if d.returncode != 0 or (repo / ".git/hooks/pre-commit").exists():
            errors.append(f"install-git-hooks.sh --dry-run failed or wrote hook:\n{d.stdout}\n{d.stderr}")
            return

        # Real install
        i = run_cmd(["bash", install_hooks, "--repo", str(repo)])
        if i.returncode != 0 or not (repo / ".git/hooks/pre-commit").is_file():
            errors.append(f"install-git-hooks.sh failed:\n{i.stdout}\n{i.stderr}")
            return

        # pre-commit must allow clean file + .env.example
        (repo / ".env.example").write_text("API_KEY=your-key-here\n", encoding="utf-8")
        run_cmd(["git", "-C", str(repo), "add", ".env.example"])
        c_ok = run_cmd(["git", "-C", str(repo), "commit", "-m", "chore: add example"])
        if c_ok.returncode != 0:
            errors.append(f"pre-commit falsely blocked .env.example:\n{c_ok.stderr}")
            return

        # pre-commit must block .env
        (repo / ".env").write_text("SECRET=123\n", encoding="utf-8")
        run_cmd(["git", "-C", str(repo), "add", ".env"])
        c_env = run_cmd(["git", "-C", str(repo), "commit", "-m", "bad env"])
        if c_env.returncode == 0:
            errors.append("pre-commit failed to block .env file")
            return
        run_cmd(["git", "-C", str(repo), "reset", "-q", "HEAD", ".env"])
        (repo / ".env").unlink()

        # pre-commit must block staged secret pattern (constructed dynamically to avoid static literal)
        fake_pat = "glpat" + "-AbCdEf1234567890"
        (repo / "leak.txt").write_text(f"token={fake_pat}\n", encoding="utf-8")
        run_cmd(["git", "-C", str(repo), "add", "leak.txt"])
        c_sec = run_cmd(["git", "-C", str(repo), "commit", "-m", "bad leak"])
        if c_sec.returncode == 0:
            errors.append("pre-commit failed to block staged token pattern")
            return
        run_cmd(["git", "-C", str(repo), "reset", "-q", "HEAD", "leak.txt"])
        (repo / "leak.txt").unlink()

        # pre-push must block refs/heads/main and allow refs/heads/dev-alice
        pre_push = str(repo / ".git/hooks/pre-push")
        pp_block = subprocess.run(
            ["bash", pre_push, "origin", "git@example:demo.git"],
            input="refs/heads/main 1111 refs/heads/main 0000\n",
            capture_output=True,
            text=True,
        )
        if pp_block.returncode == 0:
            errors.append("pre-push failed to block direct push to main")
            return
        pp_ok = subprocess.run(
            ["bash", pre_push, "origin", "git@example:demo.git"],
            input="refs/heads/dev-alice 1111 refs/heads/dev-alice 0000\n",
            capture_output=True,
            text=True,
        )
        if pp_ok.returncode != 0:
            errors.append(f"pre-push falsely blocked dev-alice:\n{pp_ok.stderr}")
            return

        # Uninstall cleanly removes installed hooks
        u = run_cmd(["bash", install_hooks, "--repo", str(repo), "--uninstall"])
        if u.returncode != 0 or (repo / ".git/hooks/pre-commit").exists() or (repo / ".git/hooks/pre-push").exists():
            errors.append(f"install-git-hooks.sh --uninstall failed:\n{u.stdout}\n{u.stderr}")
            return

    # 3. Verify bundled skill assets/hooks stay byte-for-byte synced with rules/hooks & dry-run cleanly
    bundled_hooks = SKILLS_DIR / "ai-engineering-workflow/assets/hooks"
    for fname in ("pre-commit", "pre-push", "install-git-hooks.sh"):
        src_f = REPO_ROOT / "rules/hooks" / fname
        dst_f = bundled_hooks / fname
        if not dst_f.is_file():
            errors.append(f"Missing bundled workflow hook asset: {dst_f.relative_to(REPO_ROOT)}")
            return
        if src_f.read_bytes() != dst_f.read_bytes():
            errors.append(f"Bundled hook drifted from rules/hooks/{fname}: {dst_f.relative_to(REPO_ROOT)}")
            return
    bundled_ci = SKILLS_DIR / "ai-engineering-workflow/assets/ci/gitlab-ci.business.example.yml"
    if not bundled_ci.is_file():
        errors.append(f"Missing bundled business CI template: {bundled_ci.relative_to(REPO_ROOT)}")
        return
    with tempfile.TemporaryDirectory() as tmp2:
        repo2 = Path(tmp2) / "bundled-demo"
        repo2.mkdir()
        run_cmd(["git", "-C", str(repo2), "init", "-q"])
        bd = run_cmd(["bash", str(bundled_hooks / "install-git-hooks.sh"), "--repo", str(repo2), "--dry-run"])
        if bd.returncode != 0 or (repo2 / ".git/hooks/pre-commit").exists():
            errors.append(f"Bundled install-git-hooks.sh --dry-run failed:\n{bd.stdout}\n{bd.stderr}")
            return

    print("[PASS] rules/hooks + bundled skill assets (pre-commit / pre-push / guard-command.py / install-git-hooks.sh) regression tests")


def main() -> int:
    errors: list[str] = []
    skills = check_manifest_and_frontmatter(errors)
    print(f"[INFO] Checked {len(skills)} skills in manifest & frontmatter")
    check_markdown_links(errors)
    check_core_cross_skill_links(errors)
    check_sanitization(errors)
    check_rule_budgets(errors)
    run_workflow_tests(errors)
    run_install_and_doctor_regression(errors)
    run_hooks_regression(errors)

    if errors:
        print("\n[FAIL] Validation failed with errors:", file=sys.stderr)
        for err in errors:
            print(f"  - {err}", file=sys.stderr)
        return 1

    print("\n[OK] All repository validation checks passed.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
