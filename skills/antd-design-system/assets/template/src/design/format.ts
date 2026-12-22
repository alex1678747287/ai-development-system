/**
 * 数字、金额、日期、空值的统一格式化。界面上不直接调用 toFixed / toLocaleString / dayjs().format。
 * 规则见 references/content.md 与 references/patterns.md §8。
 */
import dayjs from 'dayjs';

export const EMPTY_TEXT = '—';

type Num = number | null | undefined;

const isNum = (v: Num): v is number => typeof v === 'number' && Number.isFinite(v);

function grouped(v: number, digits: number): string {
  return new Intl.NumberFormat('zh-CN', { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(v);
}

function trimZeros(s: string): string {
  return s.includes('.') ? s.replace(/\.?0+$/, '') : s;
}

/** 金额（元）：¥1,280.00；负数 -¥12.00 */
export function formatMoney(v: Num, { symbol = true, digits = 2 }: { symbol?: boolean; digits?: number } = {}): string {
  if (!isNum(v)) return EMPTY_TEXT;
  const body = grouped(Math.abs(v), digits);
  return `${v < 0 ? '-' : ''}${symbol ? '¥' : ''}${body}`;
}

/** 数值：12,480；digits: 2 → 2.35 */
export function formatNumber(v: Num, { digits = 0 }: { digits?: number } = {}): string {
  if (!isNum(v)) return EMPTY_TEXT;
  return grouped(v, digits);
}

/** 比例转百分比：0.0235 → 2.35%；sign: true → +2.35% */
export function formatPercent(v: Num, { digits = 2, sign = false }: { digits?: number; sign?: boolean } = {}): string {
  if (!isNum(v)) return EMPTY_TEXT;
  const pct = v * 100;
  const prefix = sign && pct > 0 ? '+' : '';
  return `${prefix}${pct.toFixed(digits)}%`;
}

/** 大数缩写（仅指标卡、图表轴、窄空间）：< 1 万原样；3.28 万；1.2 亿；money: true → ¥56.7 万 */
export function formatCompact(v: Num, { money = false }: { money?: boolean } = {}): string {
  if (!isNum(v)) return EMPTY_TEXT;
  const abs = Math.abs(v);
  const sign = v < 0 ? '-' : '';
  const cur = money ? '¥' : '';
  if (abs < 1e4) return money ? formatMoney(v) : formatNumber(v);
  const [n, unit] = abs >= 1e8 ? [abs / 1e8, '亿'] : [abs / 1e4, '万'];
  return `${sign}${cur}${trimZeros(n.toFixed(2))} ${unit}`;
}

type DateInput = string | number | Date | dayjs.Dayjs | null | undefined;

/** 日期：2026-12-10 */
export function formatDate(v: DateInput): string {
  if (v === null || v === undefined || v === '') return EMPTY_TEXT;
  const d = dayjs(v);
  return d.isValid() ? d.format('YYYY-MM-DD') : EMPTY_TEXT;
}

/** 日期时间：2026-12-10 14:05；seconds: true → 2026-12-10 14:05:09 */
export function formatDateTime(v: DateInput, { seconds = false }: { seconds?: boolean } = {}): string {
  if (v === null || v === undefined || v === '') return EMPTY_TEXT;
  const d = dayjs(v);
  return d.isValid() ? d.format(seconds ? 'YYYY-MM-DD HH:mm:ss' : 'YYYY-MM-DD HH:mm') : EMPTY_TEXT;
}

/** 日期范围：2026-12-01 ~ 2026-12-07 */
export function formatDateRange(start: DateInput, end: DateInput): string {
  return `${formatDate(start)} ~ ${formatDate(end)}`;
}

/** 时长（毫秒）：820 毫秒；12.4 秒；3 分 05 秒；1 小时 02 分 */
export function formatDuration(ms: Num): string {
  if (!isNum(ms) || ms < 0) return EMPTY_TEXT;
  if (ms < 1000) return `${Math.round(ms)} 毫秒`;
  const s = ms / 1000;
  if (s < 60) return `${trimZeros(s.toFixed(1))} 秒`;
  const total = Math.round(s);
  const pad = (n: number) => String(n).padStart(2, '0');
  if (total < 3600) return `${Math.floor(total / 60)} 分 ${pad(total % 60)} 秒`;
  return `${Math.floor(total / 3600)} 小时 ${pad(Math.floor((total % 3600) / 60))} 分`;
}
