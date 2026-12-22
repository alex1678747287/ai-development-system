"""Read task lists without inferring acceptance or storing a second copy."""
import argparse
import re
from pathlib import Path

BOX = re.compile(r'^(\s*)(?:[-*+]|\d+[.)])\s+\[([ xX])\](?:\s|$)')
TABLE = re.compile(r'^\s*\|\s*T\d+[a-z]?\b', re.I)


def summarize(path):
    rows = []
    done = boxes = 0
    nested = False
    indent = None
    fence = None
    for number, line in enumerate(path.read_text(encoding='utf-8-sig').splitlines(), 1):
        marker = re.match(r'^\s*(`{3,}|~{3,})', line)
        if fence:
            if line.strip().startswith(fence) and not line.strip().strip(fence[0]):
                fence = None
            continue
        if marker:
            fence = marker[1]
            continue
        match = BOX.match(line)
        if match:
            depth = len(match[1].expandtabs())
            nested |= indent is not None and indent != depth
            indent = depth
            done += match[2].lower() == 'x'
            boxes += 1
        elif not TABLE.match(line):
            continue
        rows.append((number, line.strip()))
    return boxes, done, nested, rows


def sources(path):
    if path.is_file():
        yield path
        return
    for rel in ('docs/tasks.md', 'tasks.md', 'openspec/changes/*/tasks.md'):
        for item in sorted(path.glob(rel)):
            if item.parent.name != 'archive' and item.is_file() and path in item.resolve().parents:
                yield item


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('paths', type=Path, nargs='+')
    parser.add_argument('--rows', action='store_true', help='show matching lines locally')
    args = parser.parse_args()
    seen = set()
    for path in args.paths:
        found = list(sources(path.resolve()))
        if not found:
            print(f'{path}：未找到标准清单，进度未知，请检查项目任务入口')
        for item in found:
            if item.resolve() in seen:
                continue
            seen.add(item.resolve())
            try:
                total, checked, nested, rows = summarize(item)
            except (OSError, UnicodeError) as exc:
                print(f'{item}：无法读取，{type(exc).__name__}')
                continue
            print(f'{item}：', end='')
            if total:
                print(f'勾选 {checked}/{total} 行（未核验验收）', end='')
            if nested:
                print('，含不同缩进，勿合计父子项', end='')
            if len(rows) > total:
                print(f' 表格任务 {len(rows)-total} 行，状态见原文', end='')
            print('' if rows else '未识别任务，进度未知')
            if args.rows:
                for number, row in rows:
                    print(f'  {number}  {row}')


if __name__ == '__main__':
    main()
