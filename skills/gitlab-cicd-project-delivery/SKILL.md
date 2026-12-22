---
name: gitlab-cicd-project-delivery
description: Manage GitLab work items, repository delivery, merge requests or CI/CD releases using glab and existing authorization.
---

# GitLab CI/CD 项目交付

## 核心原则

GitLab 是代码交付、MR 门禁、CI/CD 流水线与正式版本 Tag 的唯一事实来源；GitLab CI/CD 直接执行部署，正式链路不使用 Coolify。将“代码已推送”“流水线通过”“部署完成”“生产验收”作为不同证据层级。

**双平台工作项分工（避免两头建单）**：
- **已接入禅道的公司业务项目**：需求、周迭代任务与实际工时以禅道为真源，**不强制在 GitLab 重复建平行 Issue**；MR 描述关联 `ZenTao #<需求ID>`，合并发版打 Tag 后按项目约定 同步更新禅道进度与关单。
- **未接入禅道、使用 GitLab Issues 的仓库**：继续遵守下方 Issue 五要素、组级里程碑与 `Closes #<iid>` 同步关闭口径。

**业务可读优先**：工作项标题、目标、里程碑名称必须让业务人员和老板不看代码也能懂（写“什么人能用它完成什么、替代什么人工活”）；技术细节放评论、MR 或正文归档，不进标题与里程碑名。

## 先判断任务模式

- 用户只要审查、方案或状态：保持只读，不创建 Issue、不改仓库、不部署。
- 用户要上传或接入项目：可准备本地文件；创建 GitLab 资源、commit、push、部署仍须落在用户明确授权范围内。
- 用户明确要上线：实施相称验证；生产数据、密钥、权限和不可逆迁移仍是独立闸门。

## 不可变约束

- GitLab 平台操作只使用 `glab`；仓库 commit/push 使用 `git`。除非用户在当前任务明确点名，不使用 GitLab MCP、浏览器或绕过 `glab` 的原生 API；工具是否存在不改变这条路由约定。
- 只记录当前和未来工作，不补造已完成开发。Issue 五要素一次到位（业务可读标题、目标+完成标准正文、指派人、type/workflow 标签、里程碑+截止日期）；粒度可大可小，3–5 天仅是参考值。
- 里程碑以实际要交付的项目/发布为单位建在组级（可跨项目聚合），不预设固定条数；项目级里程碑默认不用；新建前先查组级与项目级防撞名，重名先报告再合并。
- 完成口径唯一：issue 关闭才算完成；`workflow::done` 标签与关闭必须同步。
- **非用户创建的资源（别人的 issue、里程碑、命名改动）一律不动**；发现重复、归属冲突或别人改过的命名，先报告、等授权再操作。
- 使用现有 `type::*` 与 `workflow::*` 组级标签，不发明 `status::*` 等替代体系。
- `main` 必须保护并通过 MR 合并；日常开发默认在用户的开发分支 `dev-<username>` 上做并由它提 MR，合并不删该分支。只有并行或需要隔离时才另开 `<username>/<issue-iid>-<slug>` 临时分支，合并后当轮删除。截止压力不构成直推 `main` 的例外。
- MR 关联对应工作项（GitLab Issue 写 `Closes #<iid>`；已接入禅道的项目写 `ZenTao #<需求ID>`）并完成相称验证/CI。审核默认由非作者进行；经 `glab` 核实属于本人创建仓库，且用户在当前任务明确要求合并时，适用 [本人仓库合并例外](references/workflow.md#本人仓库合并例外)。例外不免除 MR、验证、平台保护规则或合并结果回读。生产发布使用受保护的手动部署任务。
- CI/CD 构建提交 SHA 镜像并直接部署；不要接入 Coolify webhook、Coolify API 或 Coolify 自动部署。
- **每次上线发布必须在 GitLab 打版本 Tag**：同一天的所有开发提交归入当天同一个版本 Tag（命名 `vYYYY.M.D`，当日重复发布追加 `.2`/`.3`）。Tag 打在本次实际部署的 `main` 提交上，附注里写镜像 SHA、环境与冒烟结论；未打 Tag 的发布不算完成。操作细节见 [references/workflow.md](references/workflow.md#版本-tag)。
- **部署备份留一清旧与 CI/CD 垃圾清理**：每次部署默认只保留**最近一次（上一版）**可回滚备份（含 `*-previous-*`／`*-rollback-*` 容器、回滚镜像 tag、备份目录与发布包），新版本验收稳定后自动清理“上次的上次”及更早历史备份，并同步清理 CI/CD 构建垃圾（如膨胀的 Runner `go-build` 缓存、悬空镜像/构建缓存、临时产物），严防占满磁盘且不误删当前运行版、上一版回滚基线及独立业务数据卷。操作契约见 [references/cicd-contract.md](references/cicd-contract.md#备份留一清旧与构建垃圾清理)。
- 完成状态以该 Issue 的约定交付物为准；包含部署时，须有部署成功、目标版本、健康与关键冒烟以及可执行回滚路径的证据，才设置 `workflow::done` 并同步关闭 Issue。不包含部署的任务不追加发布要求。
- Runner、Registry、部署身份、服务器状态、生产配置、备份或迁移安全任一关键条件缺失时，停止发布并报告证据。不要降级为未记录的手工 SSH 上线。

## 执行顺序

1. 读取当前操作所需的仓库规则与 Git 状态；涉及构建或发布时再看现有 Docker/CI/部署实现，沿用项目技术栈。
2. 只核对当前操作所需的项目与工作项；涉及提交/合并时检查保护规则，涉及部署时再检查 Runner、Registry 与 Environments。
3. 当前开发工作关联已有禅道需求（已接入禅道的项目）或 GitLab Issue（未接入禅道的仓库）；分支、MR、推送与发布按当前授权执行，不因使用本技能自动创建。只读任务不创建资源。
4. 按变更风险实现并验证；不要为了接入流程改造无关代码。
5. 在授权的交付范围内执行所需 CI；包含生产部署时必须串行。
6. 获准更新工作项时回填该交付物的验证证据；满足完成标准后同步关闭 Issue。发布任务补充镜像 SHA、环境、健康、冒烟和回滚证据。

## 按需读取

- 创建或维护里程碑、Issue、标签、看板、分支、MR 或完成状态时，读取 [references/workflow.md](references/workflow.md)。
- 设计或修改 `.gitlab-ci.yml`、Runner、Registry、Environments、部署、数据库迁移或回滚时，读取 [references/cicd-contract.md](references/cicd-contract.md)。

## 常见错误

| 错误 | 正确处理 |
|---|---|
| `workflow::done` 但 Issue 仍开放 | 验收通过后同步关闭 |
| 先直推 `main`，以后补 MR | 建分支和 MR；条件不够就停止 |
| Webhook/Job 绿灯等于上线成功 | 继续核对版本、健康与业务冒烟 |
| CI 阻塞后手工 SSH 上线 | 报告阻塞；仅执行已授权且可审计的发布路径 |
| 文档/研究 Issue 也要求生产部署 | 按交付物验收，不强加部署门禁 |
| 里程碑未查重就新建，出现同名 | 先查组级与项目级；重名合并到组级 |
| 动了别人创建的 issue/里程碑/命名 | 非本人创建一律不动，冲突先报告 |
