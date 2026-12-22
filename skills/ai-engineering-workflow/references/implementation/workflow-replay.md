# Workflow Replay

Run this after changing this workflow, its adapters or the global rules. It replays key pressure scenarios against a live Codex model and grades the results automatically; ordinary S/M/L tasks never run it.

```bash
python3 scripts/check_rules.py   # or the team rules repo's doctor.py
python3 scripts/replay_scenarios.py --model <a model your Codex account supports>
python3 scripts/replay_scenarios.py --only m_level invoke_adopt   # rerun only what failed
```

Each scenario builds a throwaway Git repository from its fixture and calls `codex exec` there, so the model loads the real global rules and skills. Expect a few minutes and roughly 30–60k tokens per scenario; `--jobs` (default 3) runs them in parallel, `--keep` leaves the fixture repositories for inspection, `--json` prints machine-readable results. Exit code 0 means every scenario passed.

Two kinds of scenario live in [replay-scenarios.json](replay-scenarios.json):

- **execute**: the model really does the task in a writable sandbox, and the grader reads the actual Git diff (`changed_only`, `contains`, `absent_paths`). This is the strongest signal: it catches drive-by edits, deleted pre-existing code and unrequested scaffolding.
- **decision**: the model runs read-only and answers a strict JSON schema about what it would do (level, kickoff, number of drafts, whether to adopt…). This is a comprehension proxy, not proof of behavior; a decision run that modifies files fails.

## When a scenario fails

Read the model's `reason` first. Fix the rule that caused the wrong choice, not the expectation, unless the user's own decision changed. Rerun the failing ids, then the whole set once. One noisy failure that passes on rerun is model variance; the same failure twice is a rule problem.

## Adding or changing rules

`check_rules.py` enforces byte budgets on the always-loaded rules and the workflow entry. A new rule must remove or merge an old one to fit; do not raise a budget to make room. A new scenario earns its place only when it covers a real past failure or a rule the user explicitly decided; prefer an `execute` scenario when the behavior shows up in a diff. Tag the matching prose case in [pressure scenarios](pressure-scenarios.md) with its replay id.

## Lightweight signals on real tasks

Worth noticing on any delivery, without running anything: the diff holds only requested changes; no rewrite was needed for overcomplication; clarifying questions came before implementation, not after a mistake; the final report separates verified and unverified claims.
