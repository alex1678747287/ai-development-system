---
name: deploy-precheck
description: "部署前体检 —— 编译/类型 · 测试 · 密钥扫描 · 未提交改动 · 容器配置,出 go/no-go"
---

对当前仓库(或 `用户指定的目标参数` 指定的路径)做部署前体检,逐项给 PASS / WARN / FAIL,全程只读 + 跑测试/构建,**不部署、不 push、不改文件**:

1. **git 状态**:当前分支、未提交改动(`git status -s`)、与 origin 的 ahead/behind。激进 push master 前重点看未提交项。
2. **构建/类型**:识别项目类型并跑最小构建/类型检查(`go build ./...` / `tsc --noEmit` / `npm run build` / `mvn -q compile`,按实际存在的为准)。
3. **测试**:跑项目测试命令(`go test ./...` / `npm test` / `pytest -q`);无测试则标 WARN。
4. **密钥扫描**:对 `git diff`(已暂存+未暂存)跑高置信度密钥正则(私钥块 / AKIA / sk- / GitHub PAT / Slack / Google key),命中即 FAIL 并脱敏列出位置。
5. **Docker 项目**:`docker compose config -q` 校验编排语法;提醒 db/数据卷部署前是否需要先备份,并确认是否具备部署备份“留一清旧”基线。
6. **首次真实部署 / 正式发布工程门禁核查**（对齐 `ai-engineering-workflow` 四阶段门禁）:
   - 检查项目 `AGENTS.md` 中的 **Agent-Ready 测试环境 4 项**（隔离启停、确定性非生产账号/数据、退出码明确最小冒烟、结构化错误日志）是否仍有「待补齐」——缺关键冒烟或日志位置标 WARN 提醒补绿；
   - 检查 `.git/hooks/pre-commit` 与 `pre-push` 是否已装——未装标 WARN 并给出 `install-git-hooks.sh --repo . --dry-run` 预览入口；
   - 检查 `.gitlab-ci.yml` 与可用 Runner 状态——若缺失标 WARN 并提示可基于 `ai-engineering-workflow` 内置 `assets/ci/gitlab-ci.business.example.yml` 适配并通过 CI Lint API 校验后启用（本技能保持只读，不擅自写文件）。
7. 汇总成 **go / no-go**:任一 FAIL 即 no-go,列阻塞项与修复顺序;WARN 给风险提示。
