#!/usr/bin/env node
// 拦截绕过设计令牌的硬编码：色值、px 字号、数字 z-index、!important，以及 Tailwind 任意值。
//
// 用法：
//   node scripts/check-ui.mjs [目录...]            全量扫描（默认 src）
//   node scripts/check-ui.mjs --changed [基准]     只查相对基准（默认 HEAD）新增/修改的行，含未跟踪文件
//                                                 适合存量较多的项目：新代码零容忍，存量分批清理
// 单行豁免：在该行写注释 ui-check-ignore 并注明原因。命中即退出码 1，可接入 pre-commit / CI。
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, extname, relative } from 'node:path';
import { execFileSync } from 'node:child_process';

const EXTS = new Set(['.css', '.scss', '.less', '.vue', '.tsx', '.jsx', '.ts', '.js', '.html', '.svelte']);
const SKIP_DIRS = new Set(['node_modules', 'dist', 'build', '.git', '.next', '.nuxt', 'coverage', 'public', 'assets', 'adapters']);
// 令牌产物与组件库适配层是唯一允许出现原始值的地方
const SKIP_FILES = /(^|\/)tokens(\.tailwind)?\.(css|json)$|(^|\/)theme-adapter\.|\.min\.|\.d\.ts$|(^|\/)DESIGN\.md$/;

export const RULES = [
  {
    id: '写死色值',
    re: /(?<![\w&-])#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b|\b(?:rgba?|hsla?|oklch|oklab)\(/,
    hint: '改用项目的颜色令牌或主题变量',
  },
  {
    id: '数字 z-index',
    re: /z-index\s*:\s*-?\d+|zIndex\s*:\s*['"]?-?\d+|(?<![\w-])-?z-(?:\d+|\[\d+\])(?![\w-])/,
    hint: '改用项目的层级令牌',
  },
  {
    id: '!important',
    re: /!important|(?<=["'\s])![a-z][\w-]*-|(?<=["'\s])[a-z][\w:-]*-[\w\[\]#.-]+!(?=["'\s])/,
    hint: '覆盖组件库样式请集中写在项目规定的统一位置',
  },
  {
    id: 'px 字号',
    re: /font-size\s*:\s*\d+(?:\.\d+)?px|fontSize\s*:\s*['"]?\d+(?:px)?['"]?\s*[,}]|(?<![\w-])text-\[\d+(?:\.\d+)?(?:px|rem)\]/,
    hint: '改用项目的字号令牌或文字样式类',
  },
  {
    id: 'Tailwind 任意色值',
    re: /(?<![\w-])(?:bg|text|border|ring|fill|stroke|outline|from|via|to|shadow|decoration|divide|accent|caret)-\[(?:#|rgb|hsl|oklch)/,
    hint: '改用项目主题里定义的颜色类',
  },
];

export function scanLine(line) {
  if (line.includes('ui-check-ignore')) return [];
  const hits = RULES.filter((r) => r.re.test(line));
  // Tailwind 任意色值已单独报告，不再重复计为写死色值
  return hits.some((r) => r.id === 'Tailwind 任意色值') ? hits.filter((r) => r.id !== '写死色值') : hits;
}

const eligible = (p) => EXTS.has(extname(p)) && !SKIP_FILES.test(p) && !p.split('/').some((seg) => SKIP_DIRS.has(seg));

// ---------- 全量模式 ----------
function walk(p, out) {
  let st;
  try { st = statSync(p); } catch { return; }
  if (st.isDirectory()) {
    if (SKIP_DIRS.has(p.split('/').pop())) return;
    for (const f of readdirSync(p)) walk(join(p, f), out);
  } else if (eligible(p)) {
    readFileSync(p, 'utf8').split(/\r?\n/).forEach((text, i) => {
      for (const rule of scanLine(text)) out.push({ file: relative(process.cwd(), p), line: i + 1, rule, text });
    });
  }
}

// ---------- 增量模式：只看新增/修改的行 ----------
function git(args) {
  return execFileSync('git', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
}

function scanChanged(base, out) {
  const diff = git(['diff', '-U0', '--no-color', '--diff-filter=ACMR', base, '--']);
  let file = null;
  let lineNo = 0;
  for (const l of diff.split('\n')) {
    if (l.startsWith('+++ ')) file = l.startsWith('+++ b/') ? l.slice(6) : null;
    else if (l.startsWith('@@')) lineNo = Number(l.match(/\+(\d+)/)[1]);
    else if (file && l.startsWith('+')) {
      if (eligible(file)) for (const rule of scanLine(l.slice(1))) out.push({ file, line: lineNo, rule, text: l.slice(1) });
      lineNo++;
    }
  }
  // 未跟踪的新文件整份检查
  for (const f of git(['ls-files', '--others', '--exclude-standard']).split('\n').filter(Boolean)) {
    if (eligible(f) && existsSync(f)) walk(f, out);
  }
}

// ---------- 输出 ----------
function report(hits, scope) {
  if (!hits.length) {
    console.log(`✔ ${scope}未发现绕过设计令牌的硬编码`);
    return 0;
  }
  for (const h of hits) console.log(`${h.file}:${h.line}  [${h.rule.id}] ${h.text.trim().slice(0, 100)}\n    → ${h.rule.hint}`);
  const by = hits.reduce((a, h) => ((a[h.rule.id] = (a[h.rule.id] ?? 0) + 1), a), {});
  console.log(`\n✖ ${scope}共 ${hits.length} 处：${Object.entries(by).map(([k, v]) => `${k} ${v}`).join('，')}`);
  console.log('  确属必要时在该行加注释 ui-check-ignore 并写明原因。');
  return 1;
}

function main(argv) {
  const hits = [];
  const i = argv.indexOf('--changed');
  if (i >= 0) {
    const base = argv[i + 1] && !argv[i + 1].startsWith('-') ? argv[i + 1] : 'HEAD';
    scanChanged(base, hits);
    return report(hits, `相对 ${base} 的改动中`);
  }
  const roots = argv.length ? argv : ['src'];
  roots.forEach((r) => walk(r, hits));
  return report(hits, '');
}

if (process.argv[1]?.endsWith('check-ui.mjs')) {
  try {
    process.exit(main(process.argv.slice(2)));
  } catch (e) {
    console.error(`✖ ${e.message}`);
    process.exit(2);
  }
}
