/**
 * 品牌方向：品牌相关的色值、圆角都在这里改。令牌层 src/design/ 以外禁止写色值（ds:check 会拦）。
 * 默认方向是“晴空”。项目确需自己的品牌色时，照 Brand 接口新增一项并改 DEFAULT_BRAND，
 * 跑 ds:check 确认各模式对比度达标，再把三个示范页的亮暗截图给用户确认。
 */

export type NeutralTone = 'cool' | 'neutral' | 'warm';

export interface Brand {
  key: string;
  name: string;
  /** 品牌主色，白底对比度须 ≥ 4.5（ds:check 会校验） */
  primary: string;
  /** 中性色倾向：决定页面底色与分割线的冷暖 */
  neutral: NeutralTone;
  /** 基础圆角；小圆角 = 基础 - 2，大圆角 = 基础 + 2 */
  radius: number;
  /** 侧栏：浅色或深色 */
  sider: 'light' | 'dark';
  /** 卡片表现：描边或轻阴影 */
  surface: 'outlined' | 'elevated';
}

export const BRANDS: Record<string, Brand> = {
  clear: {
    key: 'clear',
    name: '晴空',
    primary: '#2563eb',
    neutral: 'cool',
    radius: 6,
    sider: 'light',
    surface: 'outlined',
  },
};

export const DEFAULT_BRAND = 'clear';

/** 各中性色倾向下的页面底色与容器底色（亮 / 暗）。 */
export const NEUTRAL_SURFACES: Record<NeutralTone, { light: { layout: string; container: string }; dark: { layout: string; container: string } }> = {
  cool: { light: { layout: '#f3f5f9', container: '#ffffff' }, dark: { layout: '#0c0e12', container: '#161a21' } },
  neutral: { light: { layout: '#f5f5f6', container: '#ffffff' }, dark: { layout: '#0d0d0f', container: '#18181b' } },
  warm: { light: { layout: '#f6f5f1', container: '#ffffff' }, dark: { layout: '#0f0e0c', container: '#1a1917' } },
};

/** 深色侧栏底色（亮色模式下使用 sider: 'dark' 时）。 */
export const DARK_SIDER_BG = '#111322';

/** 状态色种子（亮色）。实际用于文字的色值由 theme.ts 按对比度自动挑选。 */
export const STATUS_SEEDS = {
  success: '#16a34a',
  warning: '#d97706',
  error: '#dc2626',
} as const;

/** 黑 / 白文字基色（rgb 三元组），透明度由 theme.ts 按对比度计算。 */
export const INK = { light: '0, 0, 0', dark: '255, 255, 255' } as const;

/** 系统字体栈：不依赖网络字体，Tauri 桌面端同样可用。 */
export const FONT_FAMILY =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Noto Sans SC', 'Helvetica Neue', Arial, sans-serif";
export const FONT_FAMILY_CODE = "'SF Mono', 'JetBrains Mono', Menlo, Consolas, monospace";

/**
 * 表现方向：在品牌之上决定“气质”——字号对比、留白、卡片质感、图表浓淡、图标笔画。
 * 品牌管“是谁”（颜色、圆角），表现方向管“怎么说话”。
 */
export interface Expression {
  key: string;
  name: string;
  /** 一句话说明，给选稿时看 */
  summary: string;
  /** 页面区块间距：cozy 16 / comfortable 24 */
  density: 'cozy' | 'comfortable';
  /** 每页唯一的主数字（hero）字号 */
  heroSize: number;
  /** 页面标题字号与字重 */
  titleSize: number;
  titleWeight: number;
  /** 卡片质感：只描边 / 描边 + 柔和投影 */
  cardShadow: 'none' | 'soft';
  /** 页头是否放在带品牌色调的横带上 */
  headerBand: boolean;
  /** 面积图填充浓度 */
  chartFill: number;
  /** 图标笔画粗细 */
  iconStroke: number;
}

export const EXPRESSIONS: Record<string, Expression> = {
  refined: {
    key: 'refined',
    name: '精致克制',
    summary: '紧凑、细线、靠字重和对齐分层次，像 Linear、Vercel',
    density: 'cozy',
    heroSize: 44,
    titleSize: 22,
    titleWeight: 600,
    cardShadow: 'none',
    headerBand: false,
    chartFill: 0.08,
    iconStroke: 1.5,
  },
  airy: {
    key: 'airy',
    name: '通透舒展',
    summary: '留白大、主数字醒目、卡片轻投影、图表更饱满，像 Stripe',
    density: 'comfortable',
    heroSize: 56,
    titleSize: 26,
    titleWeight: 700,
    cardShadow: 'soft',
    headerBand: true,
    chartFill: 0.16,
    iconStroke: 1.75,
  },
};

/** 默认表现方向：精致克制（用户已确认）；airy 为备选，用户点名要更舒展的风格时再换 */
export const DEFAULT_EXPRESSION = 'refined';

/**
 * 图表分类色（固定顺序，不循环）：第 1 位是品牌蓝，其余沿用经色觉校验的默认色板。
 * 已用 dataviz 校验脚本验证：亮色（白底）、暗色（#161a21）相邻色对色弱与常规视觉均达标。
 * 亮色下 2–5 位对白底不足 3:1，必须配图例或直接标注，不能只靠颜色。
 */
export const CHART_SERIES = {
  light: ['#2563eb', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2', '#ec4647'],
  dark: ['#4f8ef7', '#e76624', '#00a888', '#d28e05', '#e24d8b', '#0aac23', '#9887ef', '#eb6263'],
} as const;

/** 插画用的柔和底色（亮 / 暗），其余颜色取主题令牌。 */
export const ILLUSTRATION_WASH = { light: '#eef3fd', dark: '#1c2433' } as const;
