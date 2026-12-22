---
name: ui-check
description: 界面改动的三个检查与辅助脚本：查文字截断与溢出、查新增的写死样式、Stitch 大文件上传下载与等待。界面改完要自检或用 Stitch 出稿时按需调用；不规定设计流程。
---

# ui-check：界面检查脚本

只提供脚本，不规定流程。什么时候出稿、谁来定稿，以项目规范和 `ai-engineering-workflow` 的前端产品闸门为准。

| 用途 | 命令 |
|---|---|
| 查截断与溢出 | `node <本 skill>/scripts/check-overflow.mjs <页面网址> [宽x高 ...] [--wait 文字] [--allow-scroll 选择器]` |
| 查新增的写死样式 | `node <本 skill>/scripts/check-ui.mjs --changed` |
| Stitch 辅助 | `node <本 skill>/scripts/stitch.mjs <call｜upload-design-md｜screens｜download｜wait> ...` |

- **check-overflow**：在装有 Playwright 的项目目录下运行。报告被省略号截断或被裁掉的文字、整页横向溢出、被悬浮元素遮住的可点元素；有问题时退出码为 1。它只判断元素中心点，部分遮挡仍要看截图。
- **check-ui**：查新增的写死色值、px 字号、数字 z-index、`!important`。项目有自己的样式检查命令时用项目的，不用这个。
- **stitch**：Stitch 生成要数分钟，超时不要重复提交，用 `wait <projectId> <已有页面数>` 查询。提示词与稿件里不放密钥和真实敏感业务数据。
