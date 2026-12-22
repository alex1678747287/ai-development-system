"""Read-only Git inventory and cooperative worktree reservations on macOS/Linux."""
import argparse
import fcntl
import hashlib
import os
import re
import subprocess
from pathlib import Path


def git(path, *args):
    env = {k: v for k, v in os.environ.items() if not k.startswith('GIT_')}
    env.update(GIT_TERMINAL_PROMPT='0', GIT_NO_LAZY_FETCH='1')
    return subprocess.run(['git', '--no-optional-locks', '-C', str(path),
                           '-c', 'core.fsmonitor=false', *args], env=env,
                          stdout=subprocess.PIPE, stderr=subprocess.DEVNULL,
                          timeout=20, check=True).stdout


def directory(path, flag):
    value = git(path, 'rev-parse', '--path-format=absolute', flag)
    return Path(os.fsdecode(value.removesuffix(b'\n'))).resolve()


def reservation(root):
    key = hashlib.sha256(os.fsencode(root.resolve())).hexdigest()
    return Path.home() / '.agents' / 'state' / 'worktrees' / key


def owner(root):
    try:
        return reservation(root).read_text().strip() or '登记异常'
    except FileNotFoundError:
        return None


def reserve(path, token, release=False):
    if not re.fullmatch('[a-zA-Z0-9_-]{12,80}', token):
        raise ValueError('请使用唯一的非敏感会话标识，建议 UUID')
    root = directory(path, '--show-toplevel')
    record = reservation(root)
    record.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
    # Lock the stable directory inode across atomic replacements and releases.
    fd = os.open(record.parent, os.O_RDONLY)
    try:
        fcntl.flock(fd, fcntl.LOCK_EX)
        current = owner(root)
        if current is not None and current != token:
            raise ValueError('已占用或登记异常，不得接管')
        if release:
            if current is None:
                raise ValueError('未登记')
            record.unlink()
        elif current is None:
            temp = record.with_suffix('.' + str(os.getpid()))
            with temp.open('x') as stream:
                stream.write(token)
            temp.replace(record)
    finally:
        os.close(fd)


def inspect(path, common):
    if not path.is_dir() or directory(path, '--show-toplevel') != path.resolve():
        return ['路径失效']
    if directory(path, '--git-common-dir') != common:
        return ['仓库已变化']
    flags = ['已登记占用' if owner(path) else '占用未知']
    status = git(path, 'status', '--porcelain=v1', '-z', '--untracked-files=normal',
                 '--ignored=matching', '--ignore-submodules=none').split(b'\0')
    if any(x and not x.startswith(b'!! ') for x in status):
        flags.append('有改动或未跟踪内容')
    if any(x.startswith(b'!! ') for x in status):
        flags.append('有忽略内容')
    return flags


def audit(paths):
    seen = set()
    for path in paths:
        common = directory(path, '--git-common-dir')
        if common in seen:
            continue
        seen.add(common)
        branches = git(path, 'for-each-ref', '--format=%(refname:short)', 'refs/heads').splitlines()
        records = git(path, 'worktree', 'list', '--porcelain', '-z').rstrip(b'\0').split(b'\0\0')
        print(f'{common} · 本地分支 {len(branches)} · 工作树记录 {len(records)}（含主检出）')
        occupied = set()
        for rec in records:
            fields = dict(os.fsdecode(part).partition(' ')[::2] for part in rec.split(b'\0'))
            root = Path(fields['worktree'])
            branch = fields.get('branch', '').removeprefix('refs/heads/')
            occupied.add(branch)
            flags = [label for key, label in [('locked', '锁定'), ('prunable', '失效登记'),
                     ('bare', '裸仓库'), ('detached', '分离头')] if key in fields]
            try:
                if 'bare' not in fields:
                    flags.extend(inspect(root, common))
            except (OSError, subprocess.SubprocessError, UnicodeError):
                flags.append('检查失败，保留')
            print(f'  {str(root)!r} {branch} · {" / ".join(flags)}')
        for branch in branches:
            if os.fsdecode(branch) not in occupied:
                print(f'  {os.fsdecode(branch)} · 未检出，归属及合并状态需核实')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest='action', required=True)
    sub.add_parser('audit').add_argument('paths', type=Path, nargs='+')
    for command in ('claim', 'release'):
        cmd = sub.add_parser(command)
        cmd.add_argument('path', type=Path)
        cmd.add_argument('token')
    args = parser.parse_args()
    try:
        if args.action == 'audit':
            audit(args.paths)
        else:
            reserve(args.path, args.token, args.action == 'release')
            print('已释放' if args.action == 'release' else '已登记')
    except (OSError, ValueError, subprocess.SubprocessError) as exc:
        parser.exit(1, f'操作未完成，请保留现场。{exc}\n')


if __name__ == '__main__':
    main()
