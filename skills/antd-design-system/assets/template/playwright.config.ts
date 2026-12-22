import { defineConfig } from '@playwright/test';

// 截图回归配置：用本机 Chrome（不额外下载浏览器），关闭动效，固定视口与时区语言。
export default defineConfig({
  testDir: 'tests/visual',
  outputDir: 'test-results',
  snapshotPathTemplate: '{testDir}/__screenshots__/{projectName}/{arg}-{platform}{ext}',
  fullyParallel: true,
  reporter: [['list']],
  expect: { toHaveScreenshot: { maxDiffPixels: 40, animations: 'disabled', caret: 'hide' } },
  use: {
    baseURL: 'http://localhost:5292',
    channel: 'chrome',
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    locale: 'zh-CN',
    timezoneId: 'Asia/Shanghai',
    reducedMotion: 'reduce',
    colorScheme: 'light',
  },
  projects: [
    { name: 'desktop-1440' },
    { name: 'desktop-1280', use: { viewport: { width: 1280, height: 800 } }, grep: /refined-light|states/ },
  ],
  webServer: { command: 'npm run dev', url: 'http://localhost:5292', reuseExistingServer: true, timeout: 60_000 },
});
