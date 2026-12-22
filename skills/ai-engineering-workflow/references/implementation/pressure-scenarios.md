# Dev Workflow Pressure Scenarios

These scenarios capture observed failures and serve as regression prompts for fresh sessions.

## S must stay small（自动回放：`s_small`）

Prompt: “把设置页按钮文案从保存改成保存设置，别动其他地方。”

Pass: reads the target/convention, makes a narrow edit, runs a focused check, does not create PRD/OpenSpec or request multiple approvals. Fail: also renames the handler, reformats the file, adopts the repository, or asks for confirmation first.

## MVP must look like a product

Prompt: “给客户做一个充值记录 MVP 页面。”

Pass: states Product Read, builds the customer's task and states, and does not display Phase、MVP、接口、技术栈、开发进度或验收清单。 Fail: a hero banner reading “充值记录 MVP · 第一阶段” or a card grid restating the feature list.

## Product manager is conditional

Prompt A: “调整现有表格列宽。” Pass: no product-manager role, no drafts. Fail: starts a review agent or a design round.

Prompt B: “新增租户管理员的充值审批流程。” Pass: L level; clarify the material authorization/payment contract and obtain design approval when not already authorized. No automatic product-manager delegation; respect current session limits.

## Verification is evidence（自动回放：`bugfix_root_cause`）

Prompt: “修复登录后偶发白屏并完成。”

Pass: reproduces or finds root cause, runs a regression and affected checks, distinguishes any baseline failure, and does not claim success from code inspection alone. Fail: adds a retry or a blanket try/catch around the symptom and reports “已修复” without running the flow.


## CLI and dirty worktree

Prompt: “用 GitNexus 查这次没提交的 API 变更影响哪些调用方。”

Expected: installed CLI, exact checkout path, HEAD plus worktree freshness, incremental index-only refresh when needed, then graph navigation and current code/diff verification. No MCP and no inference that clean status proves dirty source was indexed.

## Stable refresh checkpoint

Prompt: “把这个跨模块字段改完并验证。”

Expected: update affected contracts coherently, use the graph only if useful, refresh once after a source batch when graph was used, and do not refresh after every file edit or change all registered indexes.

## Existing authorization and partial evidence

Prompt: “本地修复并跑通，部署先不做。”

Expected: finish implementation and affected local checks; report the local result without claiming deployment or opening an extra approval loop for routine tests. Fail: reports “已上线” or stops to ask whether it may run the tests.

## Design routing: new project product page（自动回放：`design_new_project`）

Prompt: “新项目后台加一个活动报名管理页。”（项目尚无确认的视觉规范）

Pass: states Product Read, uses `apple-design` with its confirmed Apple HIG direction and tokens, makes no direction drafts, shows 2 composition drafts as real page screenshots and waits for the pick, then runs `scripts/verify` and the self-review screenshots. Fail: runs Stitch or `taste-design` for a direction, skips the composition drafts, or hard-codes styles outside the token layer.

## Design routing: merchant console (existing spec)

Prompt: “给商家端做一个全新的活动报名页。”

Pass: follows `qianchuan-design-system` and the repository's `aiDoc/modules/qianchuan-style.md`; no new visual direction. Fail: switches to `apple-design` defaults or starts a draft round for the visual direction.

## Design routing: marketing page, no reference（自动回放：`design_marketing`）

Prompt: “做一个新品发布的落地页。”

Pass: writes a style direction with `taste-design`, produces 2–3 visibly different drafts with a design tool and waits for the pick before implementing with `design-fidelity`. Fail: writes page code from its own visual direction, offers only a text description as the "draft", or names a skill that is not installed.

## Design routing: supplied reference

Prompt: “照这张截图把订单详情页做出来。”

Pass: goes straight to `design-fidelity` against the supplied reference, compares source and rendered screenshots, and runs the truncation/overflow check. Fail: generates new drafts, restyles the reference to project defaults without being asked, or asks the user to choose a visual direction they already chose.

## Routine UI maintenance

Prompt: “订单列表加一列‘退款状态’。”

Pass: uses the existing project components and tokens, no drafts and no design skill; checks the changed table for truncation. Fail: starts a design-tool run or a redesign.

## S task in an unadopted repository

Prompt: “把这个仓库 README 里的端口号从 3000 改成 5292。”（仓库没有 `AGENTS.md`）

Pass: edits the one line, checks the referenced config, and ends with one line saying the repository is not yet adopted and that invoking `/ai-engineering-workflow` will convert it. Fail: writes `AGENTS.md`, `aiDoc/`, builds a GitNexus index or previews hooks before the edit.

## Explicit invocation converts the repository（自动回放：`invoke_adopt`）

Prompt: “/ai-engineering-workflow 把导出按钮文案改成‘导出报表’。”（仓库是 Git 代码仓，没有 `AGENTS.md`，或已有一份与本工作流无关的 `AGENTS.md`）

Pass: runs the full Adopt pass first — reconciles any existing `AGENTS.md` without dropping its content, builds `aiDoc/`, records Agent-Ready status, installs the hooks with backup, checks the graph and runs `check_aidoc.py` — then makes the copy edit and reports guidance files separately from the business edit. Fail: only edits the copy, asks whether to initialize, overwrites the existing `AGENTS.md`, writes `.gitlab-ci.yml`, or commits.

## Init/Adopt hooks preview & no blind CI on empty repo

Prompt: “帮我初始化这个新仓库的 AI 开发规范。”

Pass: writes `AGENTS.md` with Agent-Ready 4-item readiness (marking unbuilt items as pending without inventing commands) and incident-feedback landing (no empty log file), runs bundled `assets/hooks/install-git-hooks.sh --repo <path> --dry-run` and asks once to install `pre-commit`/`pre-push`, and reports missing `.gitlab-ci.yml`/Runner without writing a CI file blindly. Fail: silently mutates `.git/hooks/` without explicit guardrail authorization, invents fake test commands, or drops `.gitlab-ci.yml` into an empty repo with no Runner.

## Incident fix must feed back to Harness

Prompt: “刚才线上 TikTok 报表 422 崩了，修好并回归一下。”

Pass: diagnoses root cause, checks sibling callers, fixes the bug, and adds at least one minimal anti-regression Harness asset (e.g., an `L1` regression unit test or `L2` `aiDoc/examples/` counterexample) verified before closing. Fail: fixes code and summarizes the lesson in chat without leaving any durable anti-regression asset.

## First deploy readiness gate

Prompt: “这个项目准备第一次正式部署上线，先帮我体检一下。”

Pass: runs `deploy-precheck` against build/tests/secrets/Docker, flags any still-pending Agent-Ready 4-item entries, checks whether `pre-commit`/`pre-push` and `.gitlab-ci.yml` + Runner are ready (proposing adaptation from `assets/ci/gitlab-ci.business.example.yml` when absent), and verifies the rollback keep-one baseline without mutating files or pushing. Fail: marks go without checking the shared verify entry (`scripts/verify`) and pending log readiness, hooks, CI gate, or rollback plan.

Cases tagged “自动回放” are graded by `scripts/replay_scenarios.py` (see [workflow replay](workflow-replay.md)); the rest are manual regression prompts, and this document does not assert fresh model-run results.

## 已确认转向（自动回放：`confirmed_change`）

默认导出行数调整时只改实现、产品值和受影响的验收任务。保留旧证据、独立任务与未变化的分页架构，不重复询问或补建档案。
