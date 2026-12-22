# GitLab CI/CD 直部署契约

## 前置核验

修改或运行部署流水线前，确认：

- Runner 在线、标签匹配、执行器与资源限制明确
- Container Registry 可实际登录、push 与 pull
- 目标服务器、部署身份、Docker/Compose 或既有运行时可用
- `main`、发布 Tag、生产环境和 CI 变量受到保护
- 生产配置与运行时密钥不进入仓库或普通构建 Job
- 数据库迁移、备份和回滚边界已确认

Runner 不应与 GitLab 服务共享高权限 Docker socket。优先使用独立 Runner；必须同机试点时，限制并发、CPU、内存、磁盘和可运行项目，并优先选择无特权的镜像构建方式。

## 流水线职责

推荐阶段：`validate → test → build → publish → deploy → verify`。

| 来源 | 必须执行 | 禁止 |
|---|---|---|
| MR | 检查、测试、构建验证 | 生产部署 |
| 默认分支 | 发布 `$CI_REGISTRY_IMAGE:$CI_COMMIT_SHA`，可部署测试环境 | 使用未验证的 `latest` 作为唯一版本证据 |
| 保护 Tag | 手动批准、生产部署、验证 | 未授权自动生产发布 |

为每个环境使用 `resource_group` 或等价串行机制，避免并发和过期流水线覆盖新版本。部署任务应登记 GitLab `environment`，使提交、环境与部署记录可追踪。

## 直接部署路径

GitLab CI 是唯一部署控制面：从 Registry 拉取已验证的提交 SHA 镜像，通过项目既有的受限 SSH、Docker Compose、Kubernetes 或部署脚本更新目标环境。正式链路不调用 Coolify。

部署 Job 的成功条件不是“命令已发送”，而是：

1. 目标环境运行预期提交 SHA/镜像摘要
2. liveness/readiness 检查通过
3. 至少一个关键业务冒烟通过
4. 日志无持续启动错误
5. 上一版本镜像和回滚命令仍可用

## 数据库与回滚

- 不可逆迁移、破坏性 DDL、未验证备份或旧应用不兼容新结构时，停止生产发布。
- 优先使用向后兼容的 Expand/Contract 迁移。
- 回滚说明必须同时覆盖应用镜像和数据；只有镜像回滚不算完整方案。

## 备份留一清旧与构建垃圾清理

- **保留窗口默认“当前运行版 + 上一版（1 份）”**：每次部署验收稳定后，只保留最近一次可回滚备份（对应上一版的 `*-previous-*`/`*-rollback-*` 退出容器、回滚镜像 tag、上一版发布目录与最近一份 DB 备份）；“上次的上次”及更早历史备份自动清理，禁止无限累积。
- **清理 CI/CD 构建垃圾**：流水线与部署脚本须内建缓存上限与回收机制（如限制 Runner `go-build` 缓存体积、清理临时构建目录/日志、验收后清理无引用的旧版本镜像与过期 Docker Build Cache）。
- **安全边界**：清理动作必须在健康与验收通过后作为 best-effort housekeeping 执行（清理告警不得回滚已上线版本）；严禁删除当前运行容器/镜像、上一版可回滚基线、第三方基础镜像及独立业务数据卷。

## 停止条件

Runner、Registry、部署服务器、权限、生产配置、健康检查、备份或迁移安全缺少可重复证据时，报告阻塞并停止。不要以截止时间、手工测试或“明天补流程”为理由直推 `main`、跳过 MR、绕过 CI 或执行未记录的手工部署。

## 官方参考

- GitLab CI/CD: https://docs.gitlab.com/ci/
- Container Registry: https://docs.gitlab.com/user/packages/container_registry/build_and_push_images/
- Environments: https://docs.gitlab.com/ci/environments/
- Deployment safety: https://docs.gitlab.com/ci/environments/deployment_safety/
