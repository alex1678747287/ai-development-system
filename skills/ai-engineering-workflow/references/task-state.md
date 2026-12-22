# Task state and handoff

Use this schema for L work, or M work that already has a task record, in the repository's existing task source. S and ordinary M work keep state in the conversation. Do not create a second task database.

```yaml
change_id: <existing ZenTao #<id>, OpenSpec change, or issue id, if applicable>
objective: <one concrete outcome>
success_criteria:
  - <observable result>
in_scope:
  - <module, path family, or behavior>
out_of_scope:
  - <explicit non-goal>
authority:
  product: <PRD/spec or N/A>
  technical: <contract/design or N/A>
  task: <ZenTao #<id>/OpenSpec/issue/current task>
phase: intake | scoped | specified | implementing | verifying | accepted | archived
owned_files:
  - <file or file family>
evidence:
  specification: <status/link>
  implementation: <status/link>
  focused_checks: <status/link>
  runtime: <status/link or not applicable>
  authenticated_browser: <status/link or not applicable>
  external_readback: <status/link or not applicable>
  deployment: <status/link or not applicable>
  business_acceptance: <status/link or not applicable>
slices:            # only for parallel work; see implementation/parallel-slices.md
  - slice_id: <id>
    owned_files: [<non-overlapping paths>]
    base: <shared base revision>
    branch: <branch / worktree>
    scope_check: <check_scope.py result>
    status: <pending | accepted | returned>
review:            # only when independent review applies; see implementation/independent-review.md
  reviewer: <tool/model/bot>
  inputs: [diff, requirement]
  findings: <each with accepted/rejected + evidence>
  rounds: <1 or 2>
blockers:
  - <specific blocker or none>
next_step: <single next action>
```

For an agent handoff, include the current phase, completed work, exact evidence, unverified boundaries, and next step. Recheck the repository status and current diff before resuming; do not rely on an old summary alone.

Run the read-only scope check when the worktree had pre-existing dirty files to protect, or for parallel slices. Capture the baseline **before editing**, saving it outside the repository:

```sh
python3 /path/to/ai-engineering-workflow/scripts/check_scope.py <repo> \
  --base <task-base-revision> --capture-baseline > <outside-repository-baseline.json>
```

Then check against that same fixed base:

```sh
python3 /path/to/ai-engineering-workflow/scripts/check_scope.py <repo> \
  --base <task-base-revision> \
  --owned path/to/owned/module \
  --baseline <outside-repository-baseline.json> \
  --ignore path/to/pre-existing/dirty-file
```

Without protected dirty files, omit `--baseline` and `--ignore`; `--base` defaults to `HEAD`. A snapshot is bound to the exact repository and base tree OID. If `HEAD` moves, use the saved `base_oid` as `--base`. The snapshot contains fingerprints, not source text or a recovery backup; capture it before task edits and do not regenerate it to hide later changes.

`--ignore` requires a baseline and excludes only paths whose pre-task content, file type, execute bits and index state are unchanged. New edits in an already dirty file, new files under an ignored directory, and deletion of a pre-existing untracked file remain visible. Rename source and destination paths are both checked. Directories/submodules and special files cannot be fingerprint-excluded; inspect them explicitly. A scope pass does not prove preservation of user content within owned files or semantic correctness.

路径超出预估先核对原因。为同一目标修复必要公共函数，若不改变契约、授权、数据影响，不碰他人的并行范围或用户明确排除的文件，可直接修复并验证其他调用方，在已有记录补记原因及范围，沿用原基线重跑。真实越权或归属冲突只暂停相应写入。

## 进度、验收与恢复

- 开工、目标变化、完成可验收切片、阻塞和交接时，按需更新原任务的阶段、下一步、阻塞与证据。普通 S/M 仍用会话，不逐工具打卡。已明确的目标变化按[变更处理](implementation/spec-source-routing.md)同步。若外部写入未授权，仅列待同步差异。
- 查进度或验收时，先找任务权威源。用 `python3 ~/.agents/skills/ai-engineering-workflow/scripts/progress.py <任务文件或仓库> ...` 只读查看原文行号和勾选统计。自动发现的清单只作候选，按仓库规则确定有效版本，避免跨来源重复计数。禅道、GitLab 按已有授权读回，未读到写未知。跨项目只列已核实的项目及统计范围。
- 分开回答已实现、待验证、已验收、阻塞和下一步。勾选数量仅代表该清单，缺范围、父子混合、表格状态或已废弃任务不算整体百分比。证据需对应当前需求和实现版本。中断、无记录、无心跳均不代表完成或空闲。恢复时重读任务与最新差异，保留不受影响的成果。

## State gates

- `intake` → the requested outcome and task size are understood.
- `scoped` → scope, non-goals, ownership, and allowed effects are recorded.
- `specified` → the relevant product and technical sources are bound.
- `implementing` → follow current ownership, reconciling newly discovered paths as above.
- `verifying` → the final diff and applicable falsifiable checks are complete.
- `accepted` → all gates required by the task's scope have evidence.
- `archived` → the task source and navigation point to the final record; historical material is not presented as current.
