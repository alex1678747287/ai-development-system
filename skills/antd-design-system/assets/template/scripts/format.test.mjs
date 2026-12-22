// 格式化函数自测：node scripts/format.test.mjs
import assert from 'node:assert/strict';
import * as f from '../src/design/format.ts';
const cases = [
  [f.formatMoney(1280), '¥1,280.00'], [f.formatMoney(-12), '-¥12.00'], [f.formatMoney(1280, { symbol: false }), '1,280.00'],
  [f.formatMoney(null), '—'], [f.formatMoney(0), '¥0.00'], [f.formatNumber(12480), '12,480'], [f.formatNumber(2.345, { digits: 2 }), '2.35'],
  [f.formatNumber(Number.NaN), '—'], [f.formatPercent(0.0235), '2.35%'], [f.formatPercent(0.123, { sign: true, digits: 1 }), '+12.3%'],
  [f.formatPercent(-0.04, { sign: true, digits: 1 }), '-4.0%'], [f.formatCompact(9999), '9,999'], [f.formatCompact(32800), '3.28 万'],
  [f.formatCompact(120000000), '1.2 亿'], [f.formatCompact(567000, { money: true }), '¥56.7 万'], [f.formatCompact(-32800), '-3.28 万'],
  [f.formatDate('2026-12-10T14:05:09'), '2026-12-10'], [f.formatDateTime('2026-12-10T14:05:09'), '2026-12-10 14:05'],
  [f.formatDateTime('2026-12-10T14:05:09', { seconds: true }), '2026-12-10 14:05:09'], [f.formatDate(''), '—'], [f.formatDate('bad'), '—'],
  [f.formatDateRange('2026-12-01', '2026-12-07'), '2026-12-01 ~ 2026-12-07'],
  [f.formatDuration(820), '820 毫秒'], [f.formatDuration(12400), '12.4 秒'], [f.formatDuration(3000), '3 秒'],
  [f.formatDuration(185000), '3 分 05 秒'], [f.formatDuration(3720000), '1 小时 02 分'], [f.formatDuration(null), '—'],
];
cases.forEach(([got, want], i) => assert.equal(got, want, `case ${i}`));
console.log(`format: ${cases.length} 项通过`);
