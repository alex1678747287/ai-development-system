---
name: antd-design-system
description: 已选定 Ant Design 的项目所用的 UI/UX 设计系统（Ant Design 6 + React）：令牌层与表现方向、业务组件与图表、页面模式、交互与文案、无障碍验收、参照库与评分表、ds:check 机检与截图回归，附可直接复制的模板工程。仅在项目已采用或用户指定 Ant Design 时使用；已有规范的老项目不使用。
---

# Ant Design 6 设计系统

已选用本系统的项目按此实现和验收。老项目沿用各自已确认的规范，不迁移。

## 何时用

- 明确指定 Ant Design 的 Web 前端、后台管理页面和 Tauri 桌面端界面。
- 已接入本系统的项目里新增页面或组件。
- 不适用：已有确认过视觉规范的项目（千川风格走 `qianchuan-design-system`）；Vue 项目；原生 Rust 界面只取交互、文案、无障碍条款（见 `references/foundations.md` §8）。

## 新项目起步

> **优先级：用户给的参考优先于默认方向。** 用户给了参考网站、截图或设计稿时，视觉（配色、字体、间距、密度、圆角、投影）以参考为准，走 `design-fidelity`；默认的晴空和精致克制只在没有参考时使用。参考的取值写成 `brands.ts` 里的新品牌方向和表现方向（不在页面里写死，`ds:check` 照常通过），组件、交互、文案、无障碍规则照常沿用本技能。只有用户明确说“参考一下 / 借鉴它的某一点”时，才只借鉴布局或交互、保留默认方向（与 `ai-engineering-workflow` 前端产品闸门的消歧规则一致）；说法拿不准时问一句“照着还原，还是只借鉴布局”。

1. 复制模板：`cp -R <本技能目录>/assets/template <新项目>`，`npm install`，`npm run dev`（默认端口 5292，冲突就改 `package.json`）。
2. 品牌方向：默认“晴空”（蓝 `#2563eb`、冷灰、圆角 6、浅色侧栏、卡片描边），用户已确认，新项目直接用，不再出稿。项目确需自己的品牌色时，按 `references/foundations.md` §3 新增方向，跑 `ds:check`，再把 3 个示范页的亮暗截图给用户确认。
3. 表现方向：默认“精致克制 `refined`”（紧凑、细线无投影，像 Linear / Vercel），用户已确认，新项目直接用，不再出方向对比稿。“通透舒展 `airy`”保留为备选，只有用户点名要更舒展的风格时才改 `DEFAULT_EXPRESSION`。
4. 按需删掉示范页（`src/pages/`），保留 `src/design/` 和 `src/components/`；同步删 `tests/visual/pages.ts` 里的页面并重建截图基线。
5. 写页面前先读 `references/patterns.md` 选页面模式，再读对应章节的 `ux.md`、`content.md`。

## 做页面的五步（每个新页面或改版都走）

1. **先找参照**：从 `references/visual-quality.md` §2 选 2～3 个参照，写一句借鉴点。
2. **规范即代码**：只用令牌、`useExpression()` 和业务组件，`scripts/verify` 机检。
3. **多稿选定**：品牌与表现方向已定，不出方向稿；新页面或改版出 2 个构图稿（主次安排、区块划分不同）的真实页面截图，用户选定再细化；日常维护（加列、改文案、修样式）不出稿。本条是出稿规则的唯一真源，其他规则文件只引用这里。
4. **截图自评**：`npm run shots` 出图，按评分表逐张打分，不过关就改；定稿后 `npm run test:visual:update` 建基线。
5. **真实数据 + 全状态**：非整数金额、长名称、空值，以及加载、空、错误、无权限、成功都要截图看到。

## 硬性规则

- 只在 `DesignProvider` 配一次主题和组件默认值；页面里不写 `ConfigProvider`。
- 颜色、字号、间距、圆角、层级只读令牌（`theme.useToken()` 或 `var(--ant-*)`）；令牌层 `src/design/` 以外不写色值、数字字号、数字 z-index、`!important`。
- 页面骨架用业务组件：`AppShell`、`PageHeader`、`FilterBar`、`MetricCard`、`StatusTag`、`DetailDrawer`、`StateView`、`useConfirmDanger`；图表用 `TrendChart` 等封装（颜色来自令牌）。
- 标题字号、区块间距、卡片投影、图表填充由表现方向决定（`useExpression()`），页面不自己写。
- 图标只用 `lucide-react`；不用 `dangerouslySetInnerHTML`，结构化数据用组件渲染。
- 金额、数字、日期只用 `src/design/format.ts`，空值统一显示 `—`。
- 每个数据区都有加载、空、错误、无权限四种状态（`StateView`）。
- 文字对比度 ≥ 4.5，控件与图标 ≥ 3，换主色后由 `ds:check` 复核。
- 界面文案用业务语言，不出现开发用语。
- antd 版本锁精确版本；不引入 ProComponents（支持 antd 6 的仍是 beta）。

## 文档地图

| 文件 | 内容 |
|---|---|
| `references/foundations.md` | 令牌层结构、颜色与对比度、品牌方向、排版、间距、亮暗、紧凑、减少动效、CSS 变量、桌面端、表现方向、图表、图标与插画、动效 |
| `references/visual-quality.md` | 做页面的五步、参照库、评分表、自评截图、截图回归 |
| `references/components.md` | 全局默认值、页面必写属性、组件选型、v6 弃用对照、`ds:check` 规则 |
| `references/patterns.md` | 业务组件清单与看板、列表、表单、详情、设置、空模块的页面模式 |
| `references/ux.md` | 反馈、加载、校验、危险操作分级、导航与状态保持等交互规则 |
| `references/content.md` | 语气、句式、按钮动词、数字与单位、术语表 |
| `references/a11y-acceptance.md` | 无障碍与交付验收清单 |
| `assets/template/` | 模板工程（令牌层与表现层、业务组件与图表、后台 3 页示范、机检、自评截图与截图回归） |

## 验证

```bash
scripts/verify --quick  # 类型检查 + ds:check（pre-push 用）
scripts/verify          # 再加生产构建（完整层，CI 与交付前用）
scripts/verify --visual # 再加截图回归（Playwright + 本机 Chrome）
npm run shots         # 自评截图：全部页面 × 2 个方向 × 亮暗，存到 shots/（需先 npm run dev）
node scripts/token-report.mjs   # 调主色时看每个品牌 × 亮暗的对比度明细
```
