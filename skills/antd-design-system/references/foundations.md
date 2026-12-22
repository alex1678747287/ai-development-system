# 基础：令牌、颜色、排版、亮暗、密度与表现层

> 适用 antd 6.7+。所有数值都由模板 `src/design/` 生成，页面只读令牌，不写死。机检口径见 `components.md` §5。

## 1. 令牌层结构（模板 `src/design/`）

| 文件 | 职责 | 谁能改 |
|---|---|---|
| `brands.ts` | 品牌方向（主色、中性色冷暖、圆角、侧栏深浅、卡片描边或阴影）、中性底色、状态色种子、字体栈；表现方向 `EXPRESSIONS`、图表配色 `CHART_SERIES`、插画底色 | 项目选定品牌、表现方向时改一次 |
| `expression.ts` / `useExpression.ts` | 表现层令牌：区块间距、页面内边距、标题与主数字字号、卡片投影、页头横带、图表与插画颜色、动效时长 | 只在规范升级时改 |
| `contrast.ts` | WCAG 对比度计算（先按实际背景展平透明度） | 不改 |
| `theme.ts` | `buildTheme()`：种子 → antd 算法 → 按对比度纠正 → 组件级适配；`contrastPairs()` 给机检用 | 只在规范升级时改 |
| `DesignProvider.tsx` | 唯一的 `ConfigProvider`：主题、中文语言包、组件默认值、亮暗/紧凑偏好、减少动效、lucide 图标默认尺寸与线宽 | 只在规范升级时改 |
| `format.ts` | 金额、数字、百分比、万/亿、日期的唯一格式化入口 | 只在规范升级时改 |
| `global.css` | body 底色与字号、等宽数字 `.ds-num`、焦点框、`.ds-mono`、`.ds-sr-only`、入场动效 `.ds-enter`、整行按钮 `.ds-row-button`、Markdown 令牌绑定 `.ds-markdown` | 只在规范升级时改 |

令牌层（`src/design/`）是唯一允许出现色值、字号数字、层级数字的地方；`ds:check` 扫描时跳过它，其余目录一律报错。

## 2. 颜色

**对比度底线**（机检强制，每个品牌 × 亮暗 × 紧凑都要过）：
- 文字 ≥ 4.5：正文、次要文字、说明文字、占位文字、链接、状态文字（在各自浅底上）、主按钮文字、危险按钮白字。
- 控件与图标 ≥ 3：输入框边框、主色控件、焦点环、成功/警告图标。

**antd 默认值为什么不能直接用**（已逐项计算，见审计）：说明文字 3.35、链接 4.10、成功/警告/错误文字 2.3/1.9/3.3、控件边框 1.41、焦点环 1.3–2.9。模板的 `theme.ts` 会自动从色板里挑出最接近原设计且达标的值，换任何主色都成立。

**两个 antd 机制要知道**：
1. 直接在 `token` 里覆盖种子令牌（`colorPrimary`、`colorLink`、`colorError` 等）会被 antd 丢掉，必须放进算法链末尾的自定义算法（模板里叫 `correction`）。非种子令牌（`colorPrimaryBg`、`colorErrorText`…）可以正常覆盖。
2. 暗色算法会把主色压暗，压在深底上常常看不清；模板在暗色下重新挑主色，挑不到"白字也够清楚"的色阶时，主按钮改用深色文字。

**用法约定**：
- 读颜色只用 `theme.useToken()` 的 `token.colorXxx`，或 CSS 里的 `var(--ant-color-xxx)`。
- 状态色只表达状态（成功、警告、错误、进行中），不拿来装饰；状态展示用 `StatusTag`（圆点 + 文字，不只靠颜色）。
- 涨跌色由指标的好坏方向决定（`MetricCard` 的 `goodWhen`），不固定"红涨绿跌"。
- 禁止实心（solid）状态标签：白字在成功/警告色上不达标。

## 3. 品牌方向

**默认方向：晴空 `clear`**（2026-12-10 用户选定）——蓝 `#2563eb`、冷灰中性色、圆角 6、浅色侧栏、卡片描边。新项目直接用，不再出稿。

项目确需自己的品牌色时，在 `brands.ts` 照 `Brand` 接口加一项并改 `DEFAULT_BRAND`：主色白底需 ≥ 4.5，跑 `npm run ds:check` 看各模式是否都达标，再用 `?brand=<key>&dark=0|1` 截 3 个示范页的亮暗图给用户确认。以下两组参数比较过、未采用，可作起点：

| 备选 | 主色 | 中性色 | 圆角 | 侧栏 | 卡片 | 气质 |
|---|---|---|---|---|---|---|
| 墨夜 | 靛 `#4f46e5` | `neutral` | 10 | 深色 | `elevated` | 品牌感强 |
| 松石 | 青绿 `#0e7c66` | `warm` | 4 | 浅色 | `outlined` | 偏稳重 |

## 4. 排版

- 字体栈：系统字体，包含苹方、微软雅黑、Noto Sans SC，不加载网络字体（Tauri 桌面端同样可用）。
- 字号：正文 14，小字 12，标题用 `token.fontSizeHeading1–5`；**不出现 12 以下的字**。
- 数字：金额、数量、日期、指标数值加 `className="ds-num"`（等宽数字），表格数字列右对齐。
- 页面标题只用 `PageHeader`（h1），卡片标题由 `Card title` 提供，不手写 `<h3>`。

## 5. 间距、圆角、层级

- 间距只用令牌：`token.marginXXS / XS / SM / MD / LG / XL`、`paddingXS…XL`；区块之间 `marginMD`（16），页面内边距 `paddingLG`（24）。
- 圆角由品牌决定：基础 `borderRadius`，小 `borderRadiusSM`（基础 −2），大 `borderRadiusLG`（基础 +2）；勾选框圆角封顶 4。
- 层级：吸顶/吸底栏用 `token.zIndexBase + 10`（与 antd Affix 一致），浮层交给 antd，不写数字 z-index。

## 6. 亮暗、紧凑、减少动效

- 亮暗：默认跟随系统，用户可在右上角切换"亮色 / 暗色 / 跟随系统"，偏好存本地（`ds:mode`）。`DesignProvider` 同步 `<html data-theme>` 和 `color-scheme`。
- 紧凑：只压缩控件高度和间距，**保留 14px 字号**（antd `compactAlgorithm` 会降到 12/10，模板已纠正）；小/大控件高度取偶数 22/36。禁止页面直接用 `compactAlgorithm`。
- 减少动效：系统开启"减少动态效果"时关闭 `motion` 和点击波纹；antd 多数浮层动画本身不响应该设置，必须靠这一步。
- 开发环境可用地址参数预览：`?expr=airy&dark=1&compact=1&motion=0`（有多个品牌时加 `brand=<key>`；`motion=0` 关闭动效，截图用），生产构建不生效。

## 7. CSS 变量

antd 6 的 `--ant-*` 变量声明在 `.ds` 类上（模板固定 `cssVar.key = 'ds'`），不在 `:root`。`DesignProvider` 已把这个类挂到 `<html>`，所以全局 CSS 和自定义组件都能用 `var(--ant-color-primary)` 等变量。不要再写第二个带 `theme` 的 `ConfigProvider`，否则子树会生成另一套变量类。

## 8. 桌面端（Rust）

- **Tauri / Wry**：界面就是网页，直接用本模板；系统字体栈与亮暗跟随在 WebView 里同样生效。窗口标题栏用系统原生的，不自绘。
- **原生 Rust 界面（egui、iced、Slint 等）**：本规范的交互、文案、无障碍条款照样适用；颜色可用 `theme.getDesignToken(buildTheme(...))` 在 Node 里导出 JSON 再转成 Rust 常量。模板暂未提供现成的导出脚本。

## 9. 表现方向（在品牌之上）

品牌决定“什么颜色”，表现方向决定“多大、多松、多有分量”。页面不自己写标题字号、区块间距、卡片投影，统一用 `useExpression()`：

| 令牌 | 精致克制 `refined`（默认，用户已确认） | 通透舒展 `airy`（备选） |
|---|---|---|
| 区块间距 `gap` | 16 | 24 |
| 页面内边距 `pagePadding` | 24 | 32 |
| 页标题 `title` | 22 / 600 | 26 / 700 |
| 主数字 `hero` | 44 | 56 |
| 卡片 | 描边、无投影 | 描边 + 轻投影 |
| 页头横带 `bandBg` | 无 | 主色浅底渐变 |
| 图表填充 `chart.fillOpacity` | 0.08 | 0.16 |
| 图标线宽 | 1.5 | 1.75 |

- 默认 `refined` 已由用户确认，新项目直接用；只有用户点名要更舒展的风格时才改 `DEFAULT_EXPRESSION` 为 `airy`。
- 页面构图规则：一页一个焦点（看板一个主数字 + 主趋势图），次要信息退后（小字、灰色、迷你趋势）。

## 10. 图表

组件：`TrendChart`（面积 / 折线）、`Sparkline`（迷你趋势）、`BarList`（排行）、`SegmentedBar`（构成），基于 recharts 3，颜色全部取自 `useExpression().chart`。

- 分类色固定顺序（亮 / 暗各一套，已用配色校验脚本验证色觉障碍可分）；超过 5 类合并为“其他”，不生成新颜色。
- 对比基线（上期、目标）用灰线、不填充，把视觉让给本期。
- 线 2px，淡填充，只画水平细网格，只有一条纵轴；≥ 2 条序列必须有图例。
- 悬停提示：数值在前（加粗）、序列名在后；每个图表附带读屏用的隐藏数据表。
- 状态色不用于序列；涨跌用 `Delta`（箭头 + “上升 / 下降”文字，颜色按好坏），比率类指标的变化用 `unit="points"`（个百分点）。
- 一个视图只有一个主数字；大数字用比例数字，表格列用等宽数字。

## 11. 图标与插画

- 图标统一用 `lucide-react`，不用 `@ant-design/icons`（`ds:check` 拦截）。尺寸 16、线宽随表现方向，由 `LucideProvider` 统一，页面不传 `size`/`strokeWidth`（特殊场景除外）。装饰性图标加 `aria-hidden`，纯图标按钮必须有 `aria-label`。
- 插画用 `Illustration`（`empty`、`search`、`error`、`forbidden`、`welcome`、`done`），线稿 + 主色点缀 + 浅色底，颜色取令牌，亮暗自动适配；只用于空状态、错误页、欢迎页，不做装饰。

## 12. 动效

- 时长：快 120（悬停、按下）、标准 200（展开、切换）、慢 320（页面入场、图表）；缓动 `cubic-bezier(0.2, 0, 0, 1)`。
- 页面切换内容淡入上移 4px（`.ds-enter`）；图表首次绘制动画；其余交给 antd。
- 系统开启“减少动态效果”或 `?motion=0` 时全部关闭（`useExpression().motion.enabled`）。
