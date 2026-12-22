"""Read-only co-change candidates from a bounded sample of local Git history."""
import argparse
from collections import Counter, defaultdict
from itertools import combinations
import json
import os
from pathlib import Path
import re
import subprocess


def parse_log(raw):
    # An extra NUL starts each commit. Git inserts one LF before the first path.
    if not raw:
        return
    if not raw.startswith(b"\0") or not raw.endswith(b"\0"):
        raise ValueError("incomplete git log")
    for chunk in raw[1:-1].split(b"\0\0"):
        sha, _, body = chunk.partition(b"\0")
        if not re.fullmatch(rb"[0-9a-f]{40}(?:[0-9a-f]{24})?", sha):
            raise ValueError("unexpected git log header")
        if body and not body.startswith(b"\n"):
            raise ValueError("unexpected git log paths")
        paths = {os.fsdecode(p) for p in body[1:].split(b"\0") if p}
        yield sha.decode("ascii"), sorted(paths)


def summarize(records, max_files, limit):
    counts, pairs, examples = Counter(), Counter(), defaultdict(list)
    total = skipped = 0
    for sha, paths in records:
        total += 1
        if len(paths) > max_files:
            skipped += 1
            continue
        counts.update(paths)
        for key in combinations(paths, 2):
            pairs[key] += 1
            if len(examples[key]) < 2:
                examples[key].append(sha)
    rows = []
    for (a, b), both in pairs.items():
        if both >= 2:
            rows.append(dict(a=a, b=b, a_count=counts[a], b_count=counts[b], together=both,
                             jaccard=round(both / (counts[a] + counts[b] - both), 4),
                             commits=examples[a, b]))
    rows.sort(key=lambda row: (-row["together"], -row["jaccard"], row["a"], row["b"]))
    return dict(sampled=total, skipped_large=skipped, hotspots=counts.most_common(limit),
                pairs=rows[:limit])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--repo", required=True)
    parser.add_argument("--commits", type=int, default=120)
    parser.add_argument("--max-files", type=int, default=30)
    parser.add_argument("--limit", type=int, default=10)
    parser.add_argument("paths", nargs="+", help="literal paths relative to repo root")
    args = parser.parse_args()
    if not (1 <= args.commits <= 1000 and 2 <= args.max_files <= 80 and 1 <= args.limit <= 100):
        parser.error("commits 1..1000, max-files 2..80, limit 1..100")
    if any(not p or Path(p).is_absolute() or ".." in Path(p).parts for p in args.paths):
        parser.error("use paths inside the repository")
    git = ["git", "--no-pager", "--literal-pathspecs", "-C", args.repo]
    try:
        root = os.fsdecode(subprocess.check_output(git + ["rev-parse", "--show-toplevel"])).rstrip("\n")
        git[-1] = root
        raw = subprocess.check_output(git + ["log", "--no-merges", "--no-renames", "--name-only",
                                            "-z", "--format=%x00%H", f"--max-count={args.commits}",
                                            "HEAD", "--", *args.paths])
        result = summarize(parse_log(raw), args.max_files, args.limit)
    except (OSError, subprocess.CalledProcessError, ValueError) as exc:
        parser.error(str(exc))
    if not result["sampled"]:
        parser.error("no matching history for these paths")
    print(json.dumps(dict(paths=args.paths, max_files=args.max_files, **result), indent=2))


if __name__ == "__main__":
    main()
