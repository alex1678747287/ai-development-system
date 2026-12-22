/**
 * 表现层：把表现方向（brands.ts 的 Expression）换算成页面可直接用的值。
 * 页面用 useExpression() 读取：主数字字号、区块间距、卡片投影、页头横带、图表配色、动效时长。
 * 颜色一律从 antd 令牌或 brands.ts 推导，不在这里新造色值。
 */
import type { GlobalToken } from 'antd';
import { CHART_SERIES, ILLUSTRATION_WASH } from './brands.ts';
import type { Expression } from './brands.ts';
import type { Mode } from './theme.ts';

export interface ExpressionTokens {
  expr: Expression;
  /** 页面内区块之间的间距 */
  gap: number;
  /** 卡片内边距 */
  cardPadding: number;
  /** 内容区四周留白 */
  pagePadding: number;
  /** 页面标题 */
  title: { fontSize: number; fontWeight: number; lineHeight: number };
  /** 每页唯一的主数字 */
  hero: { fontSize: number; fontWeight: number; lineHeight: number; letterSpacing: string };
  /** 指标卡上的数字 */
  stat: { fontSize: number; fontWeight: number; lineHeight: number };
  /** 卡片投影（none 时为空字符串） */
  cardShadow: string;
  /** 卡片悬停投影：可点击卡片使用 */
  cardShadowHover: string;
  /** 页头横带底色（不启用时为 undefined） */
  bandBg?: string;
  chart: {
    series: readonly string[];
    grid: string;
    axis: string;
    text: string;
    textSecondary: string;
    surface: string;
    fillOpacity: number;
  };
  illustration: { wash: string; ink: string; accent: string; accentSoft: string };
  motion: { fast: number; base: number; slow: number; easing: string; enabled: boolean };
  iconStroke: number;
}

export function expressionTokens(expr: Expression, token: GlobalToken, mode: Mode, reducedMotion: boolean): ExpressionTokens {
  const dark = mode === 'dark';
  const comfortable = expr.density === 'comfortable';
  return {
    expr,
    gap: comfortable ? token.marginLG : token.marginMD,
    cardPadding: comfortable ? token.paddingLG : token.padding,
    pagePadding: comfortable ? token.paddingXL : token.paddingLG,
    title: { fontSize: expr.titleSize, fontWeight: expr.titleWeight, lineHeight: 1.3 },
    hero: { fontSize: expr.heroSize, fontWeight: 600, lineHeight: 1.1, letterSpacing: '-0.02em' },
    stat: { fontSize: Number(comfortable ? token.fontSizeHeading3 : token.fontSizeHeading4), fontWeight: 600, lineHeight: 1.25 },
    cardShadow: expr.cardShadow === 'soft' ? token.boxShadowTertiary : '',
    cardShadowHover: token.boxShadowSecondary,
    bandBg: expr.headerBand ? `linear-gradient(180deg, ${token.colorPrimaryBg} 0%, ${token.colorBgLayout} 100%)` : undefined,
    chart: {
      series: dark ? CHART_SERIES.dark : CHART_SERIES.light,
      grid: token.colorBorderSecondary,
      axis: token.colorBorder,
      text: token.colorText,
      textSecondary: token.colorTextTertiary,
      surface: token.colorBgContainer,
      fillOpacity: expr.chartFill,
    },
    illustration: {
      wash: dark ? ILLUSTRATION_WASH.dark : ILLUSTRATION_WASH.light,
      ink: token.colorTextTertiary,
      accent: token.colorPrimary,
      accentSoft: token.colorPrimaryBgHover,
    },
    motion: {
      fast: reducedMotion ? 0 : 120,
      base: reducedMotion ? 0 : 200,
      slow: reducedMotion ? 0 : 320,
      easing: 'cubic-bezier(0.2, 0, 0, 1)',
      enabled: !reducedMotion,
    },
    iconStroke: expr.iconStroke,
  };
}
