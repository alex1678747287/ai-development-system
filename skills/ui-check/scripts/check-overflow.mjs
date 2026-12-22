#!/usr/bin/env node
// 截断与溢出检测：在真实渲染的页面上找出"检查脚本查不出、肉眼容易漏"的四类问题。
// 用法（在装有 Playwright 的项目目录下运行）：
//   node check-overflow.mjs <页面网址> [宽x高 ...] [--wait <出现后才开始检查的文字>] [--allow-scroll <允许横向滚动的选择器>]
//   例：node check-overflow.mjs http://127.0.0.1:4174/app/plans 1440x900 1024x768 --wait 投放计划
// 有问题时退出码为 1。
import { createRequire } from 'node:module';
import { join } from 'node:path';

const argv = process.argv.slice(2);
const flags = {};
const rest = [];
for (let i = 0; i < argv.length; i++) {
  if (argv[i].startsWith('--')) flags[argv[i].slice(2)] = argv[++i];
  else rest.push(argv[i]);
}
const [url, ...sizes] = rest;
if (!url) {
  console.error('用法：node check-overflow.mjs <页面网址> [宽x高 ...] [--wait 文字] [--allow-scroll 选择器]');
  process.exit(2);
}

function loadChromium() {
  const require = createRequire(join(process.cwd(), 'package.json'));
  for (const name of ['@playwright/test', 'playwright', 'playwright-core']) {
    try {
      return require(name).chromium;
    } catch {}
  }
  throw new Error('当前目录的项目里找不到 Playwright：请在装有 @playwright/test 或 playwright 的项目目录下运行');
}

// 在页面里执行：返回四类问题
function inspect(allowScroll) {
  const text = (e) => (e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40);
  const visible = (e) => {
    const r = e.getBoundingClientRect();
    const s = getComputedStyle(e);
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none';
  };
  const out = { truncated: [], clipped: [], pageOverflow: null, scrollers: [], covered: [] };
  const seen = new Set();
  const add = (list, item) => {
    const k = JSON.stringify(item);
    if (!seen.has(k)) { seen.add(k); list.push(item); }
  };
  for (const e of document.querySelectorAll('body *')) {
    if (!visible(e) || !text(e)) continue;
    const s = getComputedStyle(e);
    // 1. 省略号截断
    if (s.textOverflow === 'ellipsis' && e.scrollWidth > e.clientWidth + 1) add(out.truncated, { text: text(e), shown: e.clientWidth, needed: e.scrollWidth });
    // 2. 文字被裁掉（溢出隐藏但没有省略号，且自身直接含文字）
    const ownText = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (ownText && s.textOverflow !== 'ellipsis' && (s.overflowX === 'hidden' || s.overflowY === 'hidden') &&
        (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 2)) {
      add(out.clipped, { text: text(e), box: `${e.clientWidth}x${e.clientHeight}`, content: `${e.scrollWidth}x${e.scrollHeight}` });
    }
    // 3b. 区域内横向滚动（如表格），列出供判断
    if ((s.overflowX === 'auto' || s.overflowX === 'scroll') && e.scrollWidth > e.clientWidth + 1 && !(allowScroll && e.matches(allowScroll))) {
      add(out.scrollers, { area: e.className?.toString().slice(0, 50) || e.tagName, shown: e.clientWidth, needed: e.scrollWidth });
    }
  }
  // 3. 整页横向溢出
  const de = document.documentElement;
  if (de.scrollWidth > de.clientWidth + 1) out.pageOverflow = { shown: de.clientWidth, needed: de.scrollWidth };
  // 4. 可点元素被悬浮元素遮住
  const clickable = [...document.querySelectorAll('a, button, input, select, textarea, [role=button], [role=link], [tabindex]')].filter(visible);
  for (const e of clickable) {
    const r = e.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) continue;
    const top = document.elementFromPoint(x, y);
    if (!top || top === e || e.contains(top) || top.contains(e)) continue;
    let p = top, fixed = null;
    while (p && p !== document.body) {
      const ps = getComputedStyle(p).position;
      if (ps === 'fixed' || ps === 'sticky') { fixed = p; break; }
      p = p.parentElement;
    }
    if (fixed && !fixed.contains(e)) add(out.covered, { target: text(e) || e.getAttribute('aria-label') || e.tagName, by: fixed.className?.toString().slice(0, 50) || fixed.tagName });
  }
  return out;
}

const chromium = loadChromium();
let browser;
try {
  browser = await chromium.launch({ channel: 'chrome' });
} catch {
  browser = await chromium.launch();
}
let problems = 0;
for (const size of sizes.length ? sizes : ['1440x900']) {
  const [width, height] = size.split('x').map(Number);
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto(url, { waitUntil: 'load' });
  if (flags.wait) await page.getByText(flags.wait).first().waitFor({ timeout: 15000 });
  await page.waitForTimeout(1000);
  const r = await page.evaluate(inspect, flags['allow-scroll'] ?? null);
  await page.close();
  console.log(`\n== ${size} ==`);
  const show = (title, list, fmt) => {
    if (!list.length) return console.log(`✔ ${title}：无`);
    problems += list.length;
    console.log(`✖ ${title}：${list.length} 处`);
    for (const i of list.slice(0, 20)) console.log(`   ${fmt(i)}`);
  };
  show('文字被省略号截断', r.truncated, (i) => `"${i.text}"（显示 ${i.shown}px，需要 ${i.needed}px）`);
  show('文字被裁掉', r.clipped, (i) => `"${i.text}"（容器 ${i.box}，内容 ${i.content}）`);
  show('可点元素被悬浮元素遮住', r.covered, (i) => `"${i.target}" 被 ${i.by} 遮住`);
  if (r.pageOverflow) { problems++; console.log(`✖ 整页横向溢出：视口 ${r.pageOverflow.shown}px，内容 ${r.pageOverflow.needed}px`); }
  else console.log('✔ 整页横向溢出：无');
  if (r.scrollers.length) console.log(`ℹ 区域内横向滚动（请判断是否可接受）：${r.scrollers.map((i) => `${i.area} ${i.shown}/${i.needed}`).join('；')}`);
}
await browser.close();
process.exit(problems ? 1 : 0);
