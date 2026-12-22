// 自评截图：把全部页面 × 表现方向 × 亮暗截成图，放进 shots/，供 AI 和人按 references/visual-quality.md 的评分表逐张检查。
// 用法：先 npm run dev，再 npm run shots [页面名…]；不比对基线，只出图。截图回归用 npm run test:visual。
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { EXTRA, PAGES, VARIANTS, url } from '../tests/visual/pages.ts';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const OUT = join(ROOT, 'shots');
const BASE = process.env.SHOTS_BASE_URL ?? 'http://localhost:5292';
const only = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'zh-CN', reducedMotion: 'reduce' });
const page = await ctx.newPage();
const jobs = [
  ...VARIANTS.flatMap((v) => PAGES.filter((p) => !only.length || only.includes(p)).map((p) => ({ name: `${p}-${v.name}`, query: `page=${p}&${v.query}`, full: true }))),
  ...EXTRA.map((s) => ({ name: s.name, query: s.query, full: false })),
];
for (const j of jobs) {
  await page.goto(BASE + url(j.query));
  await page.waitForLoadState('networkidle');
  await page.locator('.ant-layout-content .ant-skeleton').first().waitFor({ state: 'detached' }).catch(() => {});
  await page.screenshot({ path: join(OUT, `${j.name}.png`), fullPage: j.full });
  console.log(`✓ ${j.name}`);
}
await browser.close();
console.log(`共 ${jobs.length} 张，保存在 shots/`);
