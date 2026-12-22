// 设计系统机检：npm run ds:check
// 1 依赖锁版本  2 写死样式  3 v6 弃用 API  4 无障碍与用法约定  5 对比度（品牌 × 亮暗 × 紧凑）  6 格式化自测
// 令牌层 src/design/ 是唯一允许写色值、字号、层级数字的地方，扫描时跳过。
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { BRANDS } from '../src/design/brands.ts';
import { buildTheme, contrastPairs } from '../src/design/theme.ts';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SRC = join(ROOT, 'src');
const TOKEN_LAYER = join(SRC, 'design');
const ANTD_BASELINE = [6, 7, 0]; // 规范按 6.7 写成，低于此版本需复核弃用清单
const problems = [];
const report = (where, rule, hint) => problems.push({ where, rule, hint });

// 1 依赖：设计相关依赖必须锁精确版本，且已安装版本与声明一致
const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
const require = createRequire(join(ROOT, 'package.json'));
for (const name of ['antd', '@ant-design/colors', 'lucide-react', 'recharts', 'dayjs']) {
  const want = pkg.dependencies?.[name];
  if (!want) { report('package.json', `缺少依赖 ${name}`, '按模板补齐'); continue; }
  if (!/^\d+\.\d+\.\d+$/.test(want)) report('package.json', `${name} 未锁精确版本（${want}）`, '去掉 ^ / ~，升级时整体复核');
  const got = JSON.parse(readFileSync(require.resolve(`${name}/package.json`), 'utf8')).version;
  if (got !== want) report('package.json', `${name} 已安装 ${got}，声明 ${want}`, '重新安装依赖');
}
const antdVer = (pkg.dependencies?.antd ?? '0.0.0').split('.').map(Number);
const cmp = antdVer.map((v, i) => v - ANTD_BASELINE[i]).find((d) => d !== 0) ?? 0;
if (antdVer[0] !== 6 || cmp < 0) report('package.json', `antd ${pkg.dependencies?.antd} 不在规范基线 6.7+ 内`, '升级到 6.7 以上的 6.x');

// 2–4 源码扫描
const files = [];
(function walk(dir) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(tsx?|css|less|scss)$/.test(f)) files.push(p);
  }
})(SRC);

const STYLE_RULES = [
  [/#[0-9a-fA-F]{3,8}\b(?![\w-])/, '写死色值', '改用 theme.useToken() 的令牌或 var(--ant-*)'],
  [/\b(rgba?|hsla?)\(\s*\d/, '写死色值', '改用令牌'],
  [/font-?[sS]ize\s*[:=]\s*['"{]?\s*\d/, '写死字号', '改用 token.fontSize* 或 Typography'],
  [/z-?[iI]ndex\s*:\s*\d/, '写死层级', '改用 token.zIndexBase / zIndexPopupBase 加减'],
  [/!important/, '使用 !important', '提高选择器精度或改组件令牌'],
];
const API_RULES = [
  [/<List[\s>.]/, 'List 已弃用', '改用 Listy 或 Flex 列表'],
  [/\b(Button|Input)\.Group\b/, 'Button.Group / Input.Group 已弃用', '改用 Space.Compact'],
  [/\bDropdown\.Button\b/, 'Dropdown.Button 已弃用', '改用 Space.Compact + Button + Dropdown'],
  [/\b(Tabs\.TabPane|Collapse\.Panel|Timeline\.Item|Breadcrumb\.(Item|Separator)|Mentions\.Option)\b/, '子组件写法已弃用', '改用 items'],
  [/\bStatistic\.Countdown\b|<BackTop\b/, '组件已弃用', 'Statistic.Timer / FloatButton.BackTop'],
  [/\bdestroy(OnClose|InactiveTabPane|InactivePanel|PopupOnHide|TooltipOnHide)\b/, 'destroy* 已弃用', '改用 destroyOnHidden'],
  [/<Space(\.Compact)?\b[^>]*\b(direction|split)=/, 'Space direction / split 已弃用', '改用 orientation / separator'],
  [/<(Steps|Splitter)\b[^>]*\b(direction|layout)=/, 'direction 已弃用', '改用 orientation'],
  [/\b(bodyStyle|headStyle|headerStyle|footerStyle|maskStyle|drawerStyle|contentWrapperStyle|valueStyle|labelStyle|contentStyle|wrapperStyle)\b/, '*Style 属性已弃用', '改用 styles={{ ... }}'],
  [/\boverlay(Inner)?(Style|ClassName)\b|\b(dropdownClassName|dropdownStyle|dropdownRender|onDropdownVisibleChange|dropdownMatchSelectWidth)\b/, '浮层属性已弃用', '改用 classNames / styles.popup / popupRender'],
  [/<Card\b[^>]*\bbordered\b/, 'Card bordered 已弃用', '改用 variant'],
  [/\b(addonBefore|addonAfter)=/, 'addonBefore / addonAfter 已弃用', '改用 Space.Compact'],
  [/<Drawer\b[^>]*\b(width|height)=/, 'Drawer width / height 已弃用', '改用 size'],
  [/<Modal\b[^>]*\b(maskClosable|autoFocusButton|focusTriggerAfterClose)=/, 'Modal 属性已弃用', '改用 mask.closable / focusable.*'],
  [/<Alert\b[^>]*\b(message|closeText)=/, 'Alert message 已弃用', '改用 title'],
  [/notification\.\w+\(\s*\{[^}]*\b(message|btn)\s*:/, 'notification message / btn 已弃用', '改用 title / actions'],
  [/\b(iconPosition|expandIconPosition|labelPlacement|progressDot|orientationMargin)=/, '位置类属性已弃用', '改用 *Placement / titlePlacement 等新名'],
  [/\bautoInsertSpaceInButton\b/, 'autoInsertSpaceInButton 已弃用', '改用 ConfigProvider button.autoInsertSpace'],
  [/size=["']default["']/, "size='default' 已弃用", "改用 'medium'"],
  [/size=["']middle["']/, "size='middle' 是旧名", "改用 'medium'"],
  [/color=["']\w+-inverse["']/, '*-inverse 已弃用', "改用 variant='solid'"],
];
const USAGE_RULES = [
  [/<Button\b(?!(?:[^>]|=>)*aria-label)(?:[^>]|=>)*\bicon=\{[^}]*\}(?:[^>]|=>)*\/>/, '纯图标按钮缺少 aria-label', '补中文 aria-label，否则读屏读出英文图标名'],
  [/<Table\b(?:<\w+>)?(?=\s)(?!(?:[^>]|=>)*\bsize=)/, 'Table 未指定 size', "数据表写 size='medium'（不写是 large，一屏行数太少）"],
  [/<ConfigProvider\b/, '页面里出现 ConfigProvider', '主题与默认值只在 DesignProvider 配一次'],
  [/\bcompactAlgorithm\b/, '直接使用 compactAlgorithm', '用 DesignProvider 的紧凑开关（保留 14px 字号）'],
  [/<Tag\b[^>]*\bcolor=["'](success|warning|error|processing)["']/, '直接用状态色 Tag', '改用 StatusTag（文字对比度已校正）'],
  [/from\s+['"]@ant-design\/icons['"]/, '使用 @ant-design/icons', '图标统一用 lucide-react（尺寸、线宽由 LucideProvider 统一）'],
  [/\bdangerouslySetInnerHTML\b/, '直接注入 HTML', '用组件渲染结构化数据；富文本先经过白名单清洗再显示'],
];
const COPY_RULES = [
  [/['"`>][^'"`<]*\b(MVP|TODO|WIP|Mock|mock|Demo|demo|Lorem|Sprint|Phase)\b/, '界面文案含开发用语', '换成业务语言'],
  [/['"`>][^'"`<]*(敬请期待|开发中|功能完善中|接口|阶段[一二三四]|测试数据)/, '界面文案含开发元话语', '换成业务语言'],
  [/['"`>][^'"`<]*[一-龥][^'"`<]*\.\.\./, '中文文案用了三个英文句点', '改用省略号 …'],
];

const lineOf = (text, idx) => text.slice(0, idx).split('\n').length;
const stripComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' ')).replace(/(^|[^:])\/\/.*$/gm, (m, p) => p + ' '.repeat(m.length - p.length));

for (const file of files) {
  const rel = relative(ROOT, file);
  const code = stripComments(readFileSync(file, 'utf8'));
  const inTokenLayer = file.startsWith(TOKEN_LAYER);
  const groups = [...(inTokenLayer ? [] : STYLE_RULES), ...(file.endsWith('.tsx') ? [...API_RULES, ...(inTokenLayer ? USAGE_RULES.slice(0, 2) : USAGE_RULES), ...COPY_RULES] : [])];
  for (const [re, rule, hint] of groups) {
    const g = new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g');
    for (const m of code.matchAll(g)) report(`${rel}:${lineOf(code, m.index)}`, rule, hint);
  }
}

// 5 对比度：每个品牌 × 亮暗 × 紧凑都要过
for (const brand of Object.values(BRANDS)) for (const mode of ['light', 'dark']) for (const compact of [false, true]) {
  for (const r of contrastPairs(buildTheme({ brand, mode, compact }))) {
    if (r.ratio < r.min) report(`品牌 ${brand.name} ${mode}${compact ? ' 紧凑' : ''}`, `${r.name} 对比度 ${r.ratio.toFixed(2)} < ${r.min}`, `${r.fg} on ${r.bg}，在 brands.ts 换主色或在 theme.ts 调候选色阶`);
  }
}

// 6 格式化自测
try {
  execFileSync(process.execPath, [join(ROOT, 'scripts/format.test.mjs')], { stdio: 'pipe' });
} catch (e) {
  report('scripts/format.test.mjs', '格式化自测失败', String(e.stderr || e.message).split('\n').slice(0, 6).join(' '));
}

if (problems.length) {
  for (const p of problems) console.log(`✗ ${p.where}  ${p.rule} → ${p.hint}`);
  console.log(`\nds:check 未通过：${problems.length} 项`);
  process.exit(1);
}
console.log(`ds:check 通过：${files.length} 个源文件，${Object.keys(BRANDS).length} 个品牌 × 亮暗 × 紧凑对比度全部达标，格式化自测通过`);
