import concurrent.futures
import contextlib
import io
import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import progress
import worktree_guard as guard


class WorkflowTools(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.home = Path(temp.name).resolve()
        self.repo = self.home / 'test repo'
        env = patch.dict(os.environ, HOME=str(self.home), GIT_CONFIG_NOSYSTEM='1')
        env.start()
        self.addCleanup(env.stop)
        subprocess.run(['git', 'init', '-q', str(self.repo)], check=True)

    def test_progress(self):
        path = self.repo / 'tasks.md'
        path.write_text('- [x] done\n  - [ ] next\n~~~\n- [x] sample\n~~~\n| T24 标题 | 待验 |\n')
        total, done, nested, rows = progress.summarize(path)
        self.assertEqual((total, done, nested), (2, 1, True))
        self.assertEqual([r[0] for r in rows], [1, 2, 6])
        for name in ['archive', 'current']:
            item = self.repo / 'openspec' / 'changes' / name / 'tasks.md'
            item.parent.mkdir(parents=True)
            item.touch()
        self.assertEqual(list(progress.sources(self.repo)), [path, item])

    def test_reservations(self):
        tokens = ['worker-000001', 'worker-000002']
        def claim(token):
            return subprocess.run([sys.executable, '-B', guard.__file__, 'claim',
                                   str(self.repo), token], capture_output=True).returncode
        with concurrent.futures.ThreadPoolExecutor(2) as pool:
            codes = list(pool.map(claim, tokens))
        self.assertEqual(sorted(codes), [0, 1])
        winner = tokens[codes.index(0)]
        self.assertEqual(guard.owner(self.repo), winner)
        guard.reserve(self.repo, winner)
        with self.assertRaises(ValueError):
            guard.reserve(self.repo, tokens[codes.index(1)], release=True)
        guard.reserve(self.repo, winner, release=True)
        self.assertIsNone(guard.owner(self.repo))

    def test_audit(self):
        git = ['git', '-C', str(self.repo)]
        subprocess.run(git + ['-c', 'user.name=test', '-c', 'user.email=test@example.invalid',
                              'commit', '-qm', 'fixture', '--allow-empty'], check=True)
        other = self.home / 'linked'
        subprocess.run(git + ['worktree', 'add', '-q', '--detach', str(other)], check=True)
        (other / '.gitignore').write_text('ignored\n')
        (other / 'ignored').write_text('keep')
        buf = io.StringIO()
        with contextlib.redirect_stdout(buf):
            guard.audit([self.repo, other])
        self.assertEqual(buf.getvalue().count('工作树记录'), 1)
        for label in ['分离头', '有改动或未跟踪内容', '有忽略内容', '占用未知']:
            self.assertIn(label, buf.getvalue())
        self.assertEqual((other / 'ignored').read_text(), 'keep')
        self.assertFalse((self.home / '.agents').exists())
