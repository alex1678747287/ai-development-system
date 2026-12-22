# 语言与工具

从目标目录向上查就近配置、锁定版本、工作区脚本和 CI 命令，使用项目已有工具。以下只选适用项。先看脚本是否带自动写入和下载，评审用只读模式。不因缺少建议工具安装依赖、升级版本、全仓重排或修改严格级别。需要格式化时限定本次内容，若会重排无关区域，保留原文并定点调整。

| 技术栈 | 编码关注点 | 已有检查可选 |
|---|---|---|
| Go | 小接口靠近调用方，错误保留原因，传递 context，检查协程退出、资源关闭、事务边界 | gofmt -l 或 goimports -l 指定文件，既有 golangci-lint 配置，相关包测试 |
| TypeScript / React | 在外部输入处收窄类型，用可辨识联合表达互斥状态，处理过期异步响应和卸载清理 | 项目 tsc 类型检查、ESLint、Prettier --check |
| Vue | 避免原地修改 props，派生值与副作用分离，核对事件载荷和响应式更新 | 现有 vue-tsc、eslint-plugin-vue、组件测试 |
| Python | 明确可变默认值和异常边界，资源用上下文管理，异步清理不吞取消 | 现有 Ruff check 与 format --check、Pyright 或 mypy、定点 pytest |
| Rust | 用类型表达合法状态，明确所有权与错误传播，核对持锁期间的等待和失败清理 | 仓库配置的 rustfmt、Clippy、目标 crate 测试 |

格式器统一排版，静态检查保留语义、依赖和风险规则。同类工具结论冲突时核对项目约定，避免直接禁用规则。工具通过仍要验证业务契约。

参考 [Uber Go](https://github.com/uber-go/guide/blob/master/style.md) 和 [Prettier 与 lint](https://github.com/prettier/prettier/blob/main/docs/integrating-with-linters.md)。
