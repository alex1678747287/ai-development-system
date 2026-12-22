# 组件：选型、默认值、v6 变更与机检

> 页面骨架用业务组件（`patterns.md` §0），其余直接用 antd 6。下列默认值已在 `DesignProvider` 统一配置，页面不要重复写，也不要覆盖。

## 1. 全局默认值（`DesignProvider` 已配置）

| 组件 | 默认 | 原因 |
|---|---|---|
| 语言 | `zhCN` + `dayjs.locale('zh-cn')` | 不导入 dayjs 中文时日期选择器从周日开始 |
| Button | `autoInsertSpace: false` | 默认会把两个字的按钮渲染成"查 询" |
| Form | 必填星号、无冒号、提交失败滚动并聚焦到第一个错误 | — |
| Input / Select / DatePicker | `allowClear` | 筛选和表单都要能一键清空 |
| RangePicker | 分隔符 `~` | 与 `formatDateRange` 一致 |
| Pagination | 显示每页条数切换 | — |
| Drawer / Modal | 焦点陷阱、关闭后焦点回到触发元素；Modal 垂直居中 | 键盘与读屏可用 |
| Card | 品牌为轻阴影时无边框 + 阴影，否则描边 | 由 `brands.ts` 的 `surface` 决定 |
| message | 同时最多 3 条 | 批量操作时不刷屏 |

## 2. 页面里必须写的属性

| 场景 | 写法 |
|---|---|
| 数据表 | `<Table size="medium" rowKey=… scroll={{ x }} />`；数字列 `align: 'right'` + `.ds-num`；操作列 `fixed: 'right'`，最多露出 2 个操作 + "更多" |
| 表单 | `layout="vertical"`；文本字段 `validateTrigger="onBlur"` 配合 `useProgressiveValidation`（出错后改为边输边校验）；选择类控件 `style={{ width: '100%' }}` |
| 详情抽屉 | 用 `DetailDrawer`（默认 `size="large"`、关闭即销毁） |
| 表单弹窗 | `destroyOnHidden`，或 Form `preserve={false}` |
| 纯图标按钮 | 中文 `aria-label`（antd 图标自带英文图标名，读屏会读出 "delete"） |
| 装饰性图标 | `aria-hidden` |
| 状态 | `StatusTag` / `defineStatus().render()`，不直接写 `<Tag color="success">` |
| 危险操作 | `useConfirmDanger()`，极高风险传 `requireText` |

## 3. 选型

- 布局：页面和区块用 `Flex` + 令牌 `gap`；按钮组用 `Space` 或 `Space.Compact`；栅格表单用 `Row`/`Col`。
- 列表：数据列表用 `Table`；轻量列表用 `Flex` 自排（`List` 已弃用，新组件 `Listy` 自 6.6 起提供）。
- 数据范围切换（今日 / 近 7 天）用 `Segmented`；页内分类用 `Tabs`。
- 重要筛选放在表格上方 `FilterBar`，不依赖表头筛选图标（键盘无法聚焦）。
- 图表：antd 不带图表。用 `@ant-design/plots` 或其他库时，颜色从 `theme.useToken()` 取，不要用库的默认色板。
- **ProComponents**：支持 antd 6 的只有 3.x beta，正式项目暂不引入；需要 ProTable 那类能力时，用 `FilterBar + Table` 组合。

## 4. v6 弃用与替代（`ds:check` 会拦截）

| 旧写法 | 新写法 |
|---|---|
| `List` | `Listy` 或 `Flex` |
| `Button.Group` / `Input.Group` / `addonBefore` / `addonAfter` | `Space.Compact` |
| `Dropdown.Button` | `Space.Compact` + `Button` + `Dropdown` |
| `Tabs.TabPane`、`Collapse.Panel`、`Timeline.Item`、`Breadcrumb.Item` | `items` |
| `destroyOnClose` 等 `destroy*` | `destroyOnHidden` |
| `Space direction` / `split`，`Steps direction` | `orientation` / `separator` |
| `bodyStyle` `headStyle` `maskStyle` `valueStyle` 等 `*Style` | `styles={{ body, header, mask, content }}` |
| `dropdownClassName` `dropdownStyle` `dropdownRender` `overlayStyle` | `classNames` / `styles.popup` / `popupRender` |
| Card `bordered` | `variant="outlined" \| "borderless"` |
| Drawer `width` / `height` | `size` |
| Modal `maskClosable` / `autoFocusButton` / `focusTriggerAfterClose` | `mask.closable` / `focusable.*` |
| Alert `message`、notification `message` / `btn` | `title` / `actions` |
| `iconPosition` | `iconPlacement` |
| `size="default"` / `size="middle"` | `size="medium"` |
| `color="xx-inverse"` | `variant="solid"` |
| `Statistic.Countdown`、`BackTop` | `Statistic.Timer`、`FloatButton.BackTop` |

升级 antd 时先看浏览器控制台的 `Warning: [antd: …] … is deprecated`，再把新出现的旧名补进 `scripts/ds-check.mjs`。

## 5. 机检与验证

```bash
npm run ds:check      # 锁版本、写死样式、弃用 API、用法约定、文案、对比度、格式化自测
scripts/verify --quick  # 类型检查 + ds:check（pre-push 用）
scripts/verify          # 再加生产构建（完整层，CI 与交付前用）
scripts/verify --visual # 再加截图回归（Playwright，见 visual-quality.md §5）
```

`ds:check` 规则：
1. 设计相关依赖（antd、colors、lucide-react、recharts、dayjs）锁精确版本，已安装版本与声明一致，antd 在 6.7 以上。
2. `src/design/` 以外不得出现色值、数字字号、数字 z-index、`!important`。
3. 第 4 节的弃用写法。
4. 纯图标按钮缺 `aria-label`、Table 未写 `size`、页面里出现 `ConfigProvider`、直接用 `compactAlgorithm`、直接用状态色 Tag、引用 `@ant-design/icons`、`dangerouslySetInnerHTML`。
5. 界面文案出现开发用语（MVP、TODO、Mock、Demo、敬请期待、开发中、接口…），中文后接三个英文句点。
6. 所有品牌 × 亮暗 × 紧凑的对比度配对。
7. `scripts/format.test.mjs`。

正则只看单个 JSX 标签，跨组件的问题（例如表单宽度不一致）仍需截图自检：`npm run shots` 出图，按 `visual-quality.md` §3 评分表逐张检查。
