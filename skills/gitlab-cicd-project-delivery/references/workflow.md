# GitLab 工作流契约

## 里程碑：跟实际项目走

- 里程碑以**实际要交付的项目/发布**为单位，建在项目所属顶层组级（如 `example-group`，可跨项目聚合多个仓库）；先有项目要交付，再建里程碑，不预设固定条数。当前月的里程碑清单只是当期项目快照，随项目增减；周期结束交付完成即关闭。
- 领导规划全局里程碑；成员按自己实际负责的项目自行新建或关联。
- **命名**：`YYYY-MM + 业务可读产品名`（如 `202609-智能体平台 v1.0`）。标题禁用内部代号与技术黑话；一句话业务描述必填，写"替代什么人工活、交付什么可演示结果"。
- **防撞名**：新建前先查组级与各相关项目级里程碑；发现重名先报告并合并到组级，项目级里程碑默认不用（挂不了其他项目的 issue，跨项目工作必须组级）。
- 汇报第一步是里程碑进度百分比——按 issue 开/闭计算，这是唯一完成口径。

## 看板

- 每项目每月建一个「`YYYY-MM 总体进度`」看板，按月新建防膨胀；看板上可直接临时加 issue（如临时 bug）。
- 四列：`Backlog(需求池) → workflow::ready(已准备好) → workflow::development(正在做) → Closed(已完成)`。
- 拖中间列 = 自动换 workflow 标签；拖到 Closed = 关闭 issue。
- 中间态（design/review/testing）不单列看板列，通过 label 体现；保持四列不膨胀。

## Issue：五要素 + 业务可读

创建时五要素一次到位，缺一不可：

1. **业务可读标题**：写"什么人能用它完成什么"；技术黑话、接口路径、内部代号不进标题
2. **正文** = 目标 + 完成标准两节
3. **指派人**（`--assignee`）
4. 一个 `type::*` + 一个当前 `workflow::*` 标签
5. **里程碑 + 截止日期**

正文模板：

```markdown
## 目标
<业务结果：谁在界面上能完成什么、替代什么人工活>

## 完成标准
- [ ] <可演示的结果，不是测试断言>
```

- 技术细节（接口路径、架构术语、验收范围细则）放评论或 MR；改写正文时原文完整归档到评论，零丢失。
- 粒度可大可小，不做硬性要求；3–5 天只是参考值。
- 子任务慎用，会让整体变碎。
- 现有类型标签：`type::bug`、`type::documentation`、`type::feature`、`type::improvement`、`type::research`。

## 状态与进入条件

| 状态 | 进入条件 |
|---|---|
| `workflow::backlog` | 已记录，但范围或依赖尚未就绪 |
| `workflow::ready` | 范围、验收、依赖和负责人明确 |
| `workflow::development` | 已建立关联分支并开始实现 |
| `workflow::review` | MR 已打开，等待审核或 CI |
| `workflow::testing` | 代码审核通过，正在环境或业务验收 |
| `workflow::done` | 对应交付物验收完成；同时关闭 Issue |

`workflow::design` 只用于确有独立设计阶段的工作。阻塞时保留最接近事实的工作流标签，在 Issue 评论写清阻塞证据；不要发明 `status::blocked`。

文档和研究任务以文档、结论或验证结果为完成证据，不要求生产部署。代码任务只有在适用的 CI/CD 和验收门禁通过后才能完成。

## glab 命令表（本站实测可用）

| 动作 | 命令 |
|---|---|
| 查组里程碑 | `glab api "groups/<group>/milestones?state=active"`（如 `example-group`） |
| 建组里程碑 | `glab api -X POST "groups/<group>/milestones" -f title="…" -f due_date="YYYY-MM-DD" -f description="…"` |
| 建月度看板 | `glab api -X POST "projects/<id>/boards" -f name="YYYY-MM 总体进度"` |
| 加看板列 | `glab api -X POST "projects/<id>/boards/<bid>/lists" -f label_id=<标签id>` |
| 建 issue 五要素 | `glab issue create -R <repo> -t "…" -d "…" -l "type::feature,workflow::ready" -a <user> -m "<里程碑名>" --due-date YYYY-MM-DD -y` |
| 状态流转（=拖列） | `glab issue update <iid> -R <repo> --unlabel workflow::ready --label workflow::development` |
| 完成（两条同步） | `glab issue update <iid> -R <repo> --label workflow::done` + `glab issue close <iid> -R <repo>` |
| 改标题/迁里程碑 | `glab issue update <iid> -R <repo> -t "…" -m "<里程碑名>"`（标题变更有时间线记录，可追溯） |
| 查项目数值 id | `glab api "projects/<url编码路径>"`；组标签 id：`glab api "groups/<group>/labels"` |

注意：glab 无 board 子命令，看板搭建走 `glab api`；本站 milestones 端点不支持 `search` 参数；`groups/.../milestones/<id>` 返回中无 `issue_stats`，统计用 `.../milestones/<id>/issues` 自行计数。

## 分支与 MR

- 默认在 `dev-<username>` 上开发，开工先快进到最新默认分支；只有并行或需要隔离时才从最新默认分支创建 `<username>/<issue-iid>-<slug>`，合并后当轮删除。
- MR 描述包含关联单号（使用 GitLab Issues 的仓库写 `Closes #<iid>`；已接入禅道的项目写 `ZenTao #<需求ID>`，不两头建单）、变更摘要、验证证据、部署影响和回滚方法。
- 默认指派非作者审核；符合下述本人仓库合并例外时可以免除该项。保护分支不允许直接推送。
- 必需 CI 未通过或阻塞讨论未解决时不得合并；生产条件缺失时不得部署。不包含发布的 MR 不追加生产环境验收。

### 本人仓库合并例外

- 通过 `glab` 查询当前登录用户和项目，核实项目 `creator_id` 是当前用户，或项目位于该用户拥有的个人命名空间。仅有 Maintainer/Owner 权限不等同于本人创建。
- 只有核实符合上述条件，且用户在当前任务明确要求合并时，才可免除非作者审核。其他仓库继续要求非作者审核；无法核实时不假定例外成立。
- 仍须走 MR、完成相称验证和必需 CI、解决阻塞讨论、遵守平台保护要求，并回读合并状态与结果提交。不得为使用例外而关闭平台审批或分支保护。合并授权不自动包含部署。

## 版本 Tag

- 每次上线发布（含前端、后端各自独立发布）都打一个版本 Tag；一天内的全部提交归入当天同一个 Tag，不按 MR 拆分。
- 命名 `vYYYY.M.D`（如 `v2026.10.20`）。同一天再次发布时递增后缀：`v2026.10.20.2`、`v2026.10.20.3`；先 `git ls-remote --tags` 查重。
- Tag 打在本次实际部署的提交上（通常为合并后的 `main` HEAD），用带附注的 Tag（`git tag -a`），附注写：本次包含的提交范围（`git log --oneline <上个Tag>..HEAD`）、镜像/产物 SHA、目标环境、健康与冒烟结论。
- 发布未打 Tag 不算完成；补打须指向当时部署的提交，不得事后移到别的提交。Tag 推送前先在本地验证指向；受保护 Tag 的移动/删除按平台保护规则单独审批。

## 完成证据

回填到 Issue/MR 的证据只写已验证事实：流水线链接、提交 SHA/镜像版本、环境、健康检查、关键冒烟、数据库迁移结果和回滚入口。随后添加 `workflow::done` 并关闭 Issue，保证看板与里程碑一致。

## 硬边界：资源归属

- **非用户创建的资源（别人的 issue、里程碑、命名改动）一律不动**；发现重复、归属冲突或别人改过的命名，先报告、等授权再操作。
- 看板/里程碑查询默认只读；删除里程碑前必须确认其下 issue 已清空。
