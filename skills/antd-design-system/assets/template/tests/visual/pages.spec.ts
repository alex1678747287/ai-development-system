/**
 * 截图回归：每页 × 表现方向 × 亮暗，和已确认的基线逐像素比对，防止改一处坏一片。
 * 首次或有意改版后：npm run test:visual:update 更新基线，并把新基线截图给人确认。
 * 基线按系统区分（字体渲染不同），文件名带 -darwin / -linux 后缀。
 */
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { EXTRA, PAGES, VARIANTS, url } from './pages.ts';

async function settle(page: Page) {
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.fonts.ready);
  // 懒加载页面出现前是骨架屏，等骨架屏消失
  await expect(page.locator('main .ant-skeleton, .ant-layout-content .ant-skeleton')).toHaveCount(0);
}

for (const v of VARIANTS) {
  test.describe(v.name, () => {
    for (const p of PAGES) {
      test(p, async ({ page }) => {
        await page.goto(url(`page=${p}&${v.query}`));
        await settle(page);
        await expect(page).toHaveScreenshot(`${p}-${v.name}.png`, { fullPage: true });
      });
    }
  });
}

test.describe('states', () => {
  for (const s of EXTRA) {
    test(s.name, async ({ page }) => {
      await page.goto(url(s.query));
      await settle(page);
      await expect(page).toHaveScreenshot(`${s.name}.png`);
    });
  }
});
