// 截图清单：截图回归（pages.spec.ts）与自评截图（scripts/shots.mjs）共用。新增页面时在这里加一行。
export const PAGES = ['dashboard', 'orders', 'product'] as const;

export const VARIANTS = [
  { name: 'refined-light', query: 'expr=refined' },
  { name: 'refined-dark', query: 'expr=refined&dark=1' },
  { name: 'airy-light', query: 'expr=airy' },
  { name: 'airy-dark', query: 'expr=airy&dark=1' },
] as const;

/** 额外状态：页面特有的空态、展开态等，按需加一行，如 { name: 'orders-empty', query: 'page=orders&empty=1' } */
export const EXTRA: { name: string; query: string }[] = [];

export const url = (query: string) => `/?motion=0&${query}`;
