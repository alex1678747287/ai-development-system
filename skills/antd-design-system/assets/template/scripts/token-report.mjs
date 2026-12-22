// 打印每个品牌 × 亮暗的对比度表（调试令牌用）
import { BRANDS } from '../src/design/brands.ts';
import { buildTheme, contrastPairs } from '../src/design/theme.ts';
for (const brand of Object.values(BRANDS)) for (const mode of ['light', 'dark']) {
  const rows = contrastPairs(buildTheme({ brand, mode }));
  const bad = rows.filter((r) => r.ratio < r.min);
  console.log(`\n[${brand.name} ${mode}] 不达标 ${bad.length} 项`);
  for (const r of rows) console.log(`${r.ratio < r.min ? '✗' : ' '} ${r.name.padEnd(14)} ${r.ratio.toFixed(2)} (≥${r.min})  ${r.fg} on ${r.bg}`);
}
