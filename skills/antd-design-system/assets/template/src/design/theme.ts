/**
 * 令牌层：由品牌方向 + 亮暗 + 紧凑 + 减少动效生成 antd ThemeConfig。
 *
 * 做法：先让 antd 算法推导一遍，再按对比度纠正不达标的值，保证换任何主色都满足
 * 正文 ≥ 4.5、控件与图标 ≥ 3。注意 antd 会丢弃对“种子令牌”（colorPrimary、colorLink、
 * colorError 等）的直接覆盖，所以这类纠正放在算法链末尾的 correction 算法里；
 * 其余令牌走 token 覆盖。机检（ds:check）复用同一份代码，口径一致。
 */
import { theme as antdTheme } from 'antd';
import type { ThemeConfig } from 'antd';
import type { MapToken, MappingAlgorithm } from 'antd/es/theme/interface';
import { generate } from '@ant-design/colors';
import { DARK_SIDER_BG, FONT_FAMILY, FONT_FAMILY_CODE, INK, NEUTRAL_SURFACES, STATUS_SEEDS } from './brands.ts';
import type { Brand, Expression } from './brands.ts';
import { contrast, mix, pickAlpha, pickPassing } from './contrast.ts';

export type Mode = 'light' | 'dark';

export interface ThemeOptions {
  brand: Brand;
  mode: Mode;
  compact?: boolean;
  reducedMotion?: boolean;
  /** 表现方向：影响卡片内边距、标题字号等 */
  expression?: Expression;
}

/** antd 把 --ant-* 变量声明在 .ds 类上；DesignProvider 会把这个类挂到 <html>，全局 CSS 才能读到。 */
export const CSS_VAR_KEY = 'ds';
export const TEXT_MIN = 4.5;
export const UI_MIN = 3;
const INK_ON_LIGHT = 'rgba(0, 0, 0, 0.88)';

type Algorithm = MappingAlgorithm;
type Status = 'success' | 'warning' | 'error';

interface Ctx {
  brand: Brand;
  dark: boolean;
  surf: { layout: string; container: string };
  ink: string;
  base: string;
  bgs: string[];
}

/** 构建主题：种子 → antd 推导 → 按对比度纠正 → 组件级适配。 */
export function buildTheme(o: ThemeOptions): ThemeConfig {
  const dark = o.mode === 'dark';
  const surf = NEUTRAL_SURFACES[o.brand.neutral][o.mode];
  const ctx: Ctx = {
    brand: o.brand,
    dark,
    surf,
    ink: dark ? INK.dark : INK.light,
    base: dark ? '#000000' : '#ffffff',
    bgs: [surf.layout, surf.container],
  };
  const seeds = {
    colorPrimary: o.brand.primary,
    colorInfo: o.brand.primary,
    colorSuccess: STATUS_SEEDS.success,
    colorWarning: STATUS_SEEDS.warning,
    colorError: STATUS_SEEDS.error,
    borderRadius: o.brand.radius,
    fontFamily: FONT_FAMILY,
    fontFamilyCode: FONT_FAMILY_CODE,
    fontSize: 14,
    motion: !o.reducedMotion,
  };
  const primary = dark ? darkPrimary(ctx) : o.brand.primary;
  const onPrimary = contrast('#ffffff', primary) >= TEXT_MIN ? '#ffffff' : INK_ON_LIGHT;
  const colors = colorTokens(ctx, primary);
  const seedFixes = {
    colorPrimary: primary,
    colorInfo: primary,
    colorLink: colors.colorLink,
    colorLinkHover: colors.colorLinkHover,
    colorLinkActive: colors.colorLinkActive,
    colorError: colors.colorError,
  };
  const correction: Algorithm = (seed, map) => ({ ...map, ...(o.compact ? compactFixes(seed) : {}), ...seedFixes }) as MapToken;

  const algorithm: Algorithm[] = [dark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm];
  if (o.compact) algorithm.push(antdTheme.compactAlgorithm);
  algorithm.push(correction);

  return {
    algorithm,
    cssVar: { key: CSS_VAR_KEY },
    hashed: false,
    token: { ...seeds, ...colors },
    components: componentTokens(ctx, { primary, onPrimary, link: colors.colorLink }, o.expression),
  };
}

/**
 * 紧凑模式只压缩控件高度与间距，不缩字号：antd compactAlgorithm 会把正文降到 12、小字降到 10，
 * 中文后台不可读；小 / 大控件高度取偶数，避免 21、35 这类奇数像素糊边。
 */
function compactFixes(seed: Parameters<Algorithm>[0]): Partial<MapToken> {
  const full = antdTheme.defaultAlgorithm(seed);
  const fontKeys = (Object.keys(full) as Array<keyof MapToken>).filter((k) => /^(fontSize|lineHeight|fontHeight)/.test(k));
  return { ...Object.fromEntries(fontKeys.map((k) => [k, full[k]])), controlHeightSM: 22, controlHeightLG: 36 };
}

/**
 * 暗色主色：antd 暗色算法会把主色压暗，压在深底上看不清。
 * 优先取“深底上 ≥ 3 且白字 ≥ 4.5”的色阶；不存在时取深底上 ≥ 4.5 的更亮色阶，按钮文字改深色。
 */
function darkPrimary(ctx: Ctx): string {
  const palette = generate(ctx.brand.primary);
  const onBg = (c: string) => contrast(c, ctx.surf.container, '#000000');
  const whiteOk = palette.slice(4, 8).find((c) => onBg(c) >= UI_MIN && contrast('#ffffff', c) >= TEXT_MIN);
  return whiteOk ?? pickPassing(palette.slice(0, 6).reverse(), ctx.bgs, TEXT_MIN, '#000000');
}

/** 由浅到深（亮色）/ 由深到浅（暗色）的候选色，越往后对比度越高。 */
function ladder(ctx: Ctx, seed: string): string[] {
  return ctx.dark ? generate(seed).slice(0, 6).reverse() : generate(seed).slice(5);
}

function tint(ctx: Ctx, color: string, ratio: number): string {
  return mix(color, ctx.surf.container, ratio);
}

function statusTokens(ctx: Ctx, key: Status) {
  const seed = STATUS_SEEDS[key];
  const bg = tint(ctx, seed, ctx.dark ? 0.16 : 0.08);
  const text = pickPassing(ladder(ctx, seed), [bg, ...ctx.bgs], TEXT_MIN, ctx.base);
  return { bg, border: tint(ctx, seed, ctx.dark ? 0.45 : 0.35), text };
}

/** 颜色纠正：说明文字、占位、链接、状态文字、控件边框按对比度挑值。 */
function colorTokens(ctx: Ctx, primary: string) {
  const { dark, surf, ink, base, bgs } = ctx;
  const palette = generate(ctx.brand.primary);
  const primaryBg = tint(ctx, primary, dark ? 0.18 : 0.08);
  const ok = statusTokens(ctx, 'success');
  const warn = statusTokens(ctx, 'warning');
  const err = statusTokens(ctx, 'error');
  const link = pickPassing(dark ? [primary, ...ladder(ctx, ctx.brand.primary)] : [primary, ...palette.slice(6)], [...bgs, primaryBg], TEXT_MIN, base);
  const tertiary = pickAlpha(ink, bgs, TEXT_MIN, base, 0.4);
  return {
    colorBgLayout: surf.layout,
    colorBgContainer: surf.container,
    colorBgElevated: dark ? mix('#ffffff', surf.container, 0.06) : '#ffffff',
    colorTextTertiary: tertiary,
    colorTextDescription: tertiary,
    colorTextPlaceholder: pickAlpha(ink, [surf.container], TEXT_MIN, base, 0.4),
    // 表单控件边框是识别控件的唯一线索，需 ≥ 3:1；卡片、表格、分割线用次级边框
    colorBorder: pickAlpha(ink, [surf.container], UI_MIN, base, 0.2),
    colorBorderSecondary: mix(dark ? '#ffffff' : '#000000', surf.container, dark ? 0.1 : 0.08),
    colorSplit: dark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
    colorLink: link,
    colorLinkHover: dark ? palette[2] : palette[4],
    colorLinkActive: dark ? palette[4] : palette[6],
    colorPrimaryBg: primaryBg,
    colorPrimaryBgHover: tint(ctx, primary, dark ? 0.26 : 0.14),
    // antd 的键盘焦点环、滑块轨道都用 colorPrimaryBorder（默认是浅色阶，对比仅 1.3–2.9），
    // 这里改成与链接同色，保证焦点环 ≥ 3:1（按钮的焦点环也取它，组件层不要再覆盖）
    colorPrimaryBorder: link,
    colorPrimaryBorderHover: link,
    // 暗色下错误色同时用于文字，取对底色达标的值；实心危险按钮在组件层用更深的色
    colorError: dark ? err.text : STATUS_SEEDS.error,
    colorSuccessBg: ok.bg,
    colorSuccessBorder: ok.border,
    colorSuccessText: ok.text,
    colorWarningBg: warn.bg,
    colorWarningBorder: warn.border,
    colorWarningText: warn.text,
    colorErrorBg: err.bg,
    colorErrorBorder: err.border,
    colorErrorText: err.text,
    colorInfoBg: primaryBg,
    colorInfoBorder: tint(ctx, primary, dark ? 0.5 : 0.35),
    colorInfoText: link,
    borderRadiusXS: 2,
    borderRadiusSM: Math.max(2, ctx.brand.radius - 2),
    borderRadiusLG: ctx.brand.radius + 2,
    lineWidthFocus: 2,
  };
}

/** 组件级适配：应用壳尺寸、侧栏、选中态文字、主按钮与实心危险按钮文字。 */
function componentTokens(ctx: Ctx, c: { primary: string; onPrimary: string; link: string }, expr?: Expression): ThemeConfig['components'] {
  const { dark, surf } = ctx;
  const b = ctx.brand;
  const siderBg = b.sider === 'dark' && !dark ? DARK_SIDER_BG : surf.container;
  const red = generate(STATUS_SEEDS.error);
  const roomy = expr?.density === 'comfortable';
  return {
    Layout: { headerBg: surf.container, siderBg, bodyBg: surf.layout, headerHeight: 56, headerPadding: '0 16px', lightSiderBg: surf.container },
    Menu: {
      itemHeight: 40,
      itemBorderRadius: b.radius,
      itemMarginInline: 8,
      itemSelectedColor: c.link,
      darkItemBg: siderBg,
      darkSubMenuItemBg: siderBg,
      darkItemSelectedBg: c.primary,
      darkItemSelectedColor: c.onPrimary,
    },
    Tabs: { itemSelectedColor: c.link, itemActiveColor: c.link, itemHoverColor: c.link },
    Pagination: { itemActiveColor: c.link, itemActiveColorHover: c.link },
    Button: {
      primaryColor: c.onPrimary,
      colorError: pickPassing(red.slice(5), ['#ffffff'], TEXT_MIN),
      colorErrorHover: red[5],
      colorErrorActive: red[7],
      primaryShadow: 'none',
      dangerShadow: 'none',
      defaultShadow: 'none',
    },
    // 勾选框、单选框是 16px 小控件，大圆角会让方框看起来像单选圆点
    Checkbox: { borderRadiusSM: Math.min(4, b.radius - 2) },
    Card: { headerFontSize: roomy ? 16 : 15, bodyPadding: roomy ? 24 : 20, headerPadding: roomy ? 24 : 20, headerHeight: roomy ? 60 : 52 },
    Table: { headerBg: dark ? mix('#ffffff', surf.container, 0.04) : mix(surf.layout, surf.container, 0.6), headerSplitColor: 'transparent' },
    Statistic: { contentFontSize: 26 },
  };
}

/** ds:check 与令牌测试使用：返回需要校验的配对及其对比度。 */
export function contrastPairs(config: ThemeConfig) {
  const t = antdTheme.getDesignToken(config);
  const algos = Array.isArray(config.algorithm) ? config.algorithm : [config.algorithm];
  const base = algos.includes(antdTheme.darkAlgorithm) ? '#000000' : '#ffffff';
  const btn = (config.components?.Button ?? {}) as { colorError?: string; primaryColor?: string };
  const menu = (config.components?.Menu ?? {}) as { itemSelectedColor?: string };
  const pairs: Array<[string, string, string, number]> = [
    ['正文 / 容器', t.colorText, t.colorBgContainer, TEXT_MIN],
    ['次要文字 / 容器', t.colorTextSecondary, t.colorBgContainer, TEXT_MIN],
    ['说明文字 / 容器', t.colorTextTertiary, t.colorBgContainer, TEXT_MIN],
    ['说明文字 / 页面底', t.colorTextTertiary, t.colorBgLayout, TEXT_MIN],
    ['占位文字 / 容器', t.colorTextPlaceholder, t.colorBgContainer, TEXT_MIN],
    ['链接 / 容器', t.colorLink, t.colorBgContainer, TEXT_MIN],
    ['链接 / 页面底', t.colorLink, t.colorBgLayout, TEXT_MIN],
    ['菜单选中文字 / 选中底', menu.itemSelectedColor ?? t.colorPrimary, t.colorPrimaryBg, TEXT_MIN],
    ['主按钮文字 / 主色', btn.primaryColor ?? t.colorTextLightSolid, t.colorPrimary, TEXT_MIN],
    ['危险按钮白字 / 危险色', t.colorTextLightSolid, btn.colorError ?? t.colorError, TEXT_MIN],
    ['错误文字 / 容器', t.colorError, t.colorBgContainer, TEXT_MIN],
    ['成功文字 / 成功底', t.colorSuccessText, t.colorSuccessBg, TEXT_MIN],
    ['警告文字 / 警告底', t.colorWarningText, t.colorWarningBg, TEXT_MIN],
    ['错误文字 / 错误底', t.colorErrorText, t.colorErrorBg, TEXT_MIN],
    ['信息文字 / 信息底', t.colorInfoText, t.colorInfoBg, TEXT_MIN],
    ['控件边框 / 容器', t.colorBorder, t.colorBgContainer, UI_MIN],
    ['主色控件 / 容器', t.colorPrimary, t.colorBgContainer, UI_MIN],
    ['焦点环 / 容器', t.colorPrimaryBorder, t.colorBgContainer, UI_MIN],
    ['焦点环 / 页面底', t.colorPrimaryBorder, t.colorBgLayout, UI_MIN],
    ['成功图标 / 容器', t.colorSuccess, t.colorBgContainer, UI_MIN],
    ['警告图标 / 容器', t.colorWarning, t.colorBgContainer, UI_MIN],
  ];
  return pairs.map(([name, fg, bg, min]) => ({ name, fg, bg, min, ratio: contrast(fg, bg, base) }));
}
