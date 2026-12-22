# 平台风格：Apple HIG 与 Material 3

只描述设计语言的特征以及怎样翻译成网页或桌面 Web 界面的令牌。具体数值（字号阶梯、缓动曲线、圆角刻度、状态层透明度）写入代码前，到官方规范核对：Apple Human Interface Guidelines（developer.apple.com/design/human-interface-guidelines），Material 3（m3.material.io）。本文不替代官方规范。

## Apple HIG（macOS 桌面工作台的参照）

| 维度 | 特征 | 翻译到 Web |
| --- | --- | --- |
| 层级 | 侧边栏 + 内容区 + 检查器（inspector）三栏；工具栏只放当前视图操作 | 左侧导航、中间列表、右侧详情抽屉；工具栏随视图变化 |
| 材质 | 侧栏与浮层用半透明材质（vibrancy），内容区不透明 | `backdrop-filter: blur()` + 半透明背景，仅用于侧栏和浮层；不支持时退回实色 |
| 排版 | 系统字体（SF），正文偏小而清晰，层级靠字重而非字号 | `font-family: system-ui, -apple-system, ...`；正文 13–14px，标题靠字重 |
| 颜色 | 中性底色 + 系统强调色；语义色（红/橙/绿）只用于状态 | 一个强调色令牌 + 语义状态令牌；同时设计浅色与深色 |
| 形状 | 连续圆角，控件小圆角、窗口与卡片大圆角 | 同心圆角；可用 `corner-shape: squircle` 渐进增强 |
| 控件 | 分段控件、开关、弹出按钮、搜索框置于工具栏 | 平台惯例优先于自创控件 |
| 动效 | 弹簧感、短而克制，强调连续性 | 可中断过渡；尊重减弱动效设置 |
| 交互 | 全键盘可达；⌘ 快捷键；右键菜单 | 常用操作给快捷键与右键菜单 |

## Material 3（Google）

| 维度 | 特征 | 翻译到 Web |
| --- | --- | --- |
| 颜色 | 从种子色生成 tonal palette；用色调表面（surface container 各级）表示层级，而非重阴影 | 语义令牌：primary / on-primary / surface / surface-container-* / outline |
| 形状 | 圆角刻度（none 到 full），按组件大小选级；按钮常用全圆角 | 圆角令牌按刻度命名，组件只引用令牌 |
| 排版 | 五类字阶（Display / Headline / Title / Body / Label），各有大中小 | 字阶令牌化；后台以 Title/Body/Label 为主 |
| 状态层 | 悬停、聚焦、按下、拖动用叠加透明层表达，不改底色 | 伪元素叠加 `currentColor` 低透明度层 |
| 动效 | 强调型缓动 + 时长令牌；新版 Expressive 引入弹簧物理 | 缓动与时长做成令牌，不在组件里写死 |
| 组件 | 导航栏/导航轨、FAB、卡片、Chip、Snackbar | 桌面后台慎用 FAB；Chip 适合筛选，Snackbar 适合可撤销反馈 |

## 两者融合到一个桌面工作台时

- **结构学苹果**：三栏、工具栏、检查器抽屉、键盘优先，符合 macOS 用户习惯。
- **色彩与状态学 Material**：tonal 表面层级 + 状态层 + 语义令牌，便于浅/深色主题和品牌色替换。
- **只选一套圆角与动效体系**，不要两边各取一半，导致同一页面出现两种圆角语言。
- **信息密度服从任务**：多店铺工作台是高频高密度场景，比两家默认的移动端密度更紧凑；可点区域仍满足最小目标尺寸。

## 不要做的事

- 不使用 Apple 或 Google 的商标与 App 图标；不打包 SF Pro 字体文件，Web 端用 `system-ui` 调用系统字体。SF Symbols 受 Apple 许可限制，跨平台界面用项目已有图标库或 Material Symbols（使用前核对其许可）。
- 不把移动端模式（底部标签栏、大标题下拉收起、FAB）原样搬到桌面工作台。
- 不为了“像”而牺牲项目已确认的令牌与组件；风格变化先改令牌，再改组件。
