# 让依赖方向可验证

在项目规则、现有分层和架构决定中找出一条有依据的约束。明确源模块、目标模块、允许的公共入口和例外，举出一对合法与违规导入。区分直接依赖、传递依赖、运行时调用与数据写入。

- Go 优先使用仓库已有的 depguard 或边界测试。若无现成检查，在已授权的本地 Go 模块中，可将下方路径换成真实包路径，核对编译器选中的直接导入。命令从模块根目录执行，先把 SKILL_DIR 指向本技能目录。保留项目的 vendor、构建标签与平台约定，缺依赖时报告未覆盖。
- TypeScript / Vue 优先沿用已有 ESLint 导入限制或项目依赖图，核实 tsconfig 别名、相对路径、barrel 再导出、动态导入和工作区包。已有检查未覆盖时定点读源码，说明盲区。
- 共享表、跨租户写入和状态回调可能完全绕过导入关系。直接核实写入者、事务谓词、权限与契约测试。

```sh
set -o pipefail
GOTOOLCHAIN=local GOPROXY=off go list -mod=readonly -json ./internal/domain/... |
  python3 "$SKILL_DIR/scripts/go_boundary.py" --source example.org/app/internal/domain --deny example.org/app/internal/http
```

只在整条管道成功时报告检查通过。脚本按完整包前缀匹配，支持多个 `--deny`。退出码 1 表示发现越层，2 表示输入不完整、无匹配或参数有误。结果仅覆盖输入包、当前构建配置和直接导入，不包含测试文件、传递路径或运行时依赖。

若用户明确要求接入约束，先在隔离样例验证能放行合法导入且能捕获违规，再比较基线与本次新增。既有违规单独报告，不顺带全仓重构或放宽规则。区分本地检查通过、项目命令接入及 CI 已运行。

参考 [VS Code 分层规则](https://github.com/microsoft/vscode/blob/main/.eslint-plugin-local/code-layering.ts) 和 [depguard](https://github.com/OpenPeeDeeP/depguard)。
