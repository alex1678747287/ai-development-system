/**
 * 场景插画：空、无结果、出错、无权限、欢迎、完成。线稿 + 一处品牌色点睛，颜色全部取令牌，亮暗自动适配。
 * 只用在状态区和欢迎区，不当装饰铺满页面；对读屏隐藏（旁边的文字已说明状态）。
 */
import type { ReactElement } from 'react';
import { theme } from 'antd';
import { useExpression } from '../design/useExpression.ts';

export type IllustrationName = 'empty' | 'search' | 'error' | 'forbidden' | 'welcome' | 'done';

interface Palette {
  wash: string;
  ink: string;
  line: string;
  paper: string;
  accent: string;
  accentSoft: string;
  danger: string;
}

const SCENES: Record<IllustrationName, (c: Palette) => ReactElement> = {
  empty: (c) => (
    <>
      <path d="M40 58 80 40l40 18v38L80 114 40 96Z" fill={c.paper} stroke={c.line} strokeWidth="2" strokeLinejoin="round" />
      <path d="M40 58 80 76l40-18M80 76v38" fill="none" stroke={c.line} strokeWidth="2" strokeLinejoin="round" />
      <path d="M40 58 26 44l40-18 14 14Z" fill={c.accentSoft} stroke={c.line} strokeWidth="2" strokeLinejoin="round" />
      <path d="M120 58l14-14-40-18-14 14Z" fill={c.paper} stroke={c.line} strokeWidth="2" strokeLinejoin="round" />
      <path d="M100 20v8M96 24h8" stroke={c.accent} strokeWidth="2" strokeLinecap="round" />
      <circle cx="58" cy="18" r="2.5" fill={c.accent} />
    </>
  ),
  search: (c) => (
    <>
      <rect x="38" y="26" width="64" height="80" rx="8" fill={c.paper} stroke={c.line} strokeWidth="2" />
      <path d="M50 44h40M50 56h32M50 68h36M50 80h20" stroke={c.ink} strokeWidth="2" strokeLinecap="round" opacity="0.5" />
      <circle cx="104" cy="82" r="18" fill={c.accentSoft} stroke={c.accent} strokeWidth="2.5" />
      <path d="m117 95 12 12" stroke={c.accent} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  error: (c) => (
    <>
      <path d="M50 92h62a20 20 0 0 0 2-40 28 28 0 0 0-53-6 22 22 0 0 0-11 46Z" fill={c.paper} stroke={c.line} strokeWidth="2" strokeLinejoin="round" />
      <path d="m84 58-10 16h14l-10 16" fill="none" stroke={c.danger} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M62 104h36" stroke={c.ink} strokeWidth="2" strokeLinecap="round" opacity="0.4" />
    </>
  ),
  forbidden: (c) => (
    <>
      <path d="M80 22 112 34v26c0 22-14 38-32 46-18-8-32-24-32-46V34Z" fill={c.paper} stroke={c.line} strokeWidth="2" strokeLinejoin="round" />
      <rect x="66" y="62" width="28" height="22" rx="4" fill={c.accentSoft} stroke={c.accent} strokeWidth="2" />
      <path d="M71 62v-6a9 9 0 0 1 18 0v6" fill="none" stroke={c.accent} strokeWidth="2" />
      <circle cx="80" cy="73" r="2.5" fill={c.accent} />
    </>
  ),
  welcome: (c) => (
    <>
      <rect x="44" y="40" width="72" height="58" rx="18" fill={c.paper} stroke={c.line} strokeWidth="2" />
      <path d="M80 40V28" stroke={c.line} strokeWidth="2" strokeLinecap="round" />
      <circle cx="80" cy="24" r="4" fill={c.accent} />
      <circle cx="66" cy="68" r="5" fill={c.ink} />
      <circle cx="94" cy="68" r="5" fill={c.ink} />
      <path d="M70 82c6 5 14 5 20 0" fill="none" stroke={c.ink} strokeWidth="2" strokeLinecap="round" />
      <path d="M126 36l3 8 8 3-8 3-3 8-3-8-8-3 8-3Z" fill={c.accent} />
      <path d="M30 70l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill={c.accentSoft} stroke={c.accent} strokeWidth="1" />
    </>
  ),
  done: (c) => (
    <>
      <circle cx="80" cy="66" r="32" fill={c.accentSoft} stroke={c.accent} strokeWidth="2.5" />
      <path d="m66 66 10 10 20-20" fill="none" stroke={c.accent} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="36" cy="40" r="3" fill={c.accent} />
      <circle cx="126" cy="34" r="2.5" fill={c.ink} />
      <rect x="120" y="96" width="6" height="6" rx="1" fill={c.accent} transform="rotate(20 123 99)" />
      <rect x="32" y="94" width="5" height="5" rx="1" fill={c.ink} transform="rotate(-15 34 96)" />
    </>
  ),
};

export function Illustration({ name, size = 160 }: { name: IllustrationName; size?: number }) {
  const { token } = theme.useToken();
  const { illustration } = useExpression();
  const c: Palette = {
    wash: illustration.wash,
    ink: illustration.ink,
    line: token.colorBorder,
    paper: token.colorBgContainer,
    accent: illustration.accent,
    accentSoft: illustration.accentSoft,
    danger: token.colorError,
  };
  return (
    <svg width={size} height={(size * 3) / 4} viewBox="0 0 160 120" aria-hidden focusable="false" style={{ display: 'block' }}>
      <ellipse cx="80" cy="66" rx="70" ry="46" fill={c.wash} />
      {SCENES[name](c)}
    </svg>
  );
}
