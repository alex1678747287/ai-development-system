/**
 * 设计系统入口：主题（品牌 / 亮暗 / 紧凑 / 减少动效）、中文语言包、团队统一的组件默认值。
 * 应用只在最外层包一次，页面里不再写 ConfigProvider。
 */
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { App as AntApp, ConfigProvider, theme as antdTheme } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';
import { LucideProvider } from 'lucide-react';
import { BRANDS, DEFAULT_BRAND, DEFAULT_EXPRESSION, EXPRESSIONS } from './brands.ts';
import type { Brand, Expression } from './brands.ts';
import { CSS_VAR_KEY, buildTheme } from './theme.ts';
import type { Mode } from './theme.ts';
import './global.css';

dayjs.locale('zh-cn');

export type ModePreference = Mode | 'system';

interface DesignState {
  brand: Brand;
  expression: Expression;
  mode: Mode;
  modePreference: ModePreference;
  compact: boolean;
  reducedMotion: boolean;
  setModePreference: (m: ModePreference) => void;
  setCompact: (v: boolean) => void;
}

const DesignContext = createContext<DesignState | null>(null);

const STORAGE = { mode: 'ds:mode', compact: 'ds:compact' } as const;

function useMedia(query: string): boolean {
  const [match, setMatch] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mql = window.matchMedia(query);
    const on = () => setMatch(mql.matches);
    mql.addEventListener('change', on);
    return () => mql.removeEventListener('change', on);
  }, [query]);
  return match;
}

/** 开发环境允许用地址参数预览：?expr=airy&dark=1&compact=1&motion=0（motion=0 关闭动效，截图用） */
function previewParam(name: string): string | null {
  return import.meta.env.DEV ? new URLSearchParams(window.location.search).get(name) : null;
}

/** 状态：品牌、亮暗偏好（含跟随系统）、紧凑、减少动效；偏好写入本地存储。 */
function useDesignState(brandKey?: string): DesignState {
  const brand = BRANDS[previewParam('brand') ?? brandKey ?? DEFAULT_BRAND] ?? BRANDS[DEFAULT_BRAND];
  const expression = EXPRESSIONS[previewParam('expr') ?? DEFAULT_EXPRESSION] ?? EXPRESSIONS[DEFAULT_EXPRESSION];
  const [modePreference, setModePreferenceState] = useState<ModePreference>(() => {
    const p = previewParam('dark');
    if (p !== null) return p === '1' ? 'dark' : 'light';
    return (localStorage.getItem(STORAGE.mode) as ModePreference | null) ?? 'system';
  });
  const [compact, setCompactState] = useState(() => previewParam('compact') === '1' || localStorage.getItem(STORAGE.compact) === '1');
  const systemDark = useMedia('(prefers-color-scheme: dark)');
  const reducedMotion = useMedia('(prefers-reduced-motion: reduce)') || previewParam('motion') === '0';
  const mode: Mode = modePreference === 'system' ? (systemDark ? 'dark' : 'light') : modePreference;

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add(CSS_VAR_KEY);
    root.dataset.theme = mode;
    root.dataset.motion = reducedMotion ? 'reduce' : 'full';
    root.style.colorScheme = mode;
  }, [mode, reducedMotion]);

  return useMemo<DesignState>(
    () => ({
      brand,
      expression,
      mode,
      modePreference,
      compact,
      reducedMotion,
      setModePreference: (m) => {
        localStorage.setItem(STORAGE.mode, m);
        setModePreferenceState(m);
      },
      setCompact: (v) => {
        localStorage.setItem(STORAGE.compact, v ? '1' : '0');
        setCompactState(v);
      },
    }),
    [brand, expression, mode, modePreference, compact, reducedMotion],
  );
}

const OVERLAY_FOCUS = { trap: true, focusTriggerAfterClose: true };

export function DesignProvider({ children, brand }: { children: ReactNode; brand?: string }) {
  const state = useDesignState(brand);
  const { mode, compact, reducedMotion } = state;
  const { expression } = state;
  const config = useMemo(() => buildTheme({ brand: state.brand, mode, compact, reducedMotion, expression }), [state.brand, mode, compact, reducedMotion, expression]);
  const shadow = useMemo(() => antdTheme.getDesignToken(config).boxShadowTertiary, [config]);
  const elevated = state.brand.surface === 'elevated';
  // 卡片：品牌为轻阴影时无边框 + 阴影；表现方向为“柔和投影”时保留描边再加投影
  const card = elevated
    ? { variant: 'borderless' as const, styles: { root: { boxShadow: shadow } } }
    : expression.cardShadow === 'soft'
      ? { variant: 'outlined' as const, styles: { root: { boxShadow: shadow } } }
      : { variant: 'outlined' as const };

  return (
    <DesignContext.Provider value={state}>
      <ConfigProvider
        locale={zhCN}
        theme={config}
        wave={{ disabled: reducedMotion }}
        button={{ autoInsertSpace: false }}
        form={{ requiredMark: true, colon: false, scrollToFirstError: { focus: true, block: 'center' } }}
        input={{ allowClear: true }}
        select={{ allowClear: true }}
        datePicker={{ allowClear: true }}
        rangePicker={{ separator: '~' }}
        pagination={{ showSizeChanger: true }}
        drawer={{ focusable: OVERLAY_FOCUS }}
        modal={{ focusable: OVERLAY_FOCUS, centered: true }}
        card={card}
      >
        <AntApp message={{ maxCount: 3 }} notification={{ placement: 'topRight' }}>
          <LucideProvider size={16} strokeWidth={expression.iconStroke}>
            {children}
          </LucideProvider>
        </AntApp>
      </ConfigProvider>
    </DesignContext.Provider>
  );
}

export function useDesign(): DesignState {
  const ctx = useContext(DesignContext);
  if (!ctx) throw new Error('useDesign 必须在 DesignProvider 内使用');
  return ctx;
}
