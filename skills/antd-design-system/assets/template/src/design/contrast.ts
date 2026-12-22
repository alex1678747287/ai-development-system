/** 颜色解析与 WCAG 对比度计算。令牌推导与 ds:check 共用，保证运行时与机检口径一致。 */

export type RGBA = [number, number, number, number];

export function parseColor(input: string): RGBA {
  const c = input.trim();
  if (c.startsWith('#')) {
    let h = c.slice(1);
    if (h.length === 3 || h.length === 4) h = [...h].map((x) => x + x).join('');
    const a = h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1;
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), a];
  }
  const m = c.match(/rgba?\(([^)]+)\)/);
  if (!m) throw new Error(`无法解析颜色：${input}`);
  const p = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
  return [p[0], p[1], p[2], p[3] ?? 1];
}

/** 把半透明前景色压到背景上，得到实际显示的不透明颜色。 */
export function flatten(fg: RGBA, bg: RGBA): RGBA {
  const a = fg[3];
  return [fg[0] * a + bg[0] * (1 - a), fg[1] * a + bg[1] * (1 - a), fg[2] * a + bg[2] * (1 - a), 1];
}

function luminance([r, g, b]: RGBA): number {
  const f = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

/** 前景对背景的对比度；背景本身半透明时先压到 base 上。 */
export function contrast(fg: string, bg: string, base = '#ffffff'): number {
  const bgSolid = flatten(parseColor(bg), parseColor(base));
  const fgSolid = flatten(parseColor(fg), bgSolid);
  const a = luminance(fgSolid);
  const b = luminance(bgSolid);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

export function toHex([r, g, b]: RGBA): string {
  return `#${[r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
}

/** 按比例混合两种不透明颜色，ratio 为 a 的占比。 */
export function mix(a: string, b: string, ratio: number): string {
  const ca = parseColor(a);
  const cb = parseColor(b);
  return toHex([0, 1, 2].map((i) => ca[i] * ratio + cb[i] * (1 - ratio)) as unknown as RGBA);
}

/** 在候选色里按顺序挑第一个对所有背景都达标的颜色；都不达标时返回最后一个。 */
export function pickPassing(candidates: string[], bgs: string[], target: number, base = '#ffffff'): string {
  for (const c of candidates) {
    if (bgs.every((bg) => contrast(c, bg, base) >= target)) return c;
  }
  return candidates[candidates.length - 1];
}

/** 给定纯色 rgb（如 0,0,0），从低到高提高透明度，返回第一个对所有背景都达标的 rgba。 */
export function pickAlpha(rgb: string, bgs: string[], target: number, base = '#ffffff', from = 0.3): string {
  for (let a = from; a <= 1.0001; a += 0.01) {
    const c = `rgba(${rgb}, ${a.toFixed(2)})`;
    if (bgs.every((bg) => contrast(c, bg, base) >= target)) return c;
  }
  return `rgba(${rgb}, 1)`;
}
