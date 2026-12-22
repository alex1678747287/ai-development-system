/** 示范页用的样例数据（结构与真实接口一致，替换为接口调用即可）。 */
import { defineStatus } from '../components/index.ts';

export const ORDER_STATUS = defineStatus({
  pending: { text: '待发货', tone: 'processing' },
  shipped: { text: '已发货', tone: 'warning' },
  done: { text: '已完成', tone: 'success' },
  refunding: { text: '退款中', tone: 'error' },
  closed: { text: '已关闭', tone: 'default' },
});
export type OrderStatus = keyof typeof ORDER_STATUS.map;

export interface Order {
  id: string;
  buyer: string;
  phone: string;
  product: string;
  qty: number;
  amount: number;
  status: OrderStatus;
  channel: string;
  createdAt: string;
}

const NAMES = ['王晓明', '李佳怡', '陈子涵', '赵一鸣', '孙梦瑶', '周思远', '吴可欣', '郑浩然'];
export const PRODUCTS = ['轻薄羽绒服 男款 连帽', '加绒直筒牛仔裤', '羊毛混纺围巾 礼盒装', '运动速干短袖 三件装', '保暖内衣套装 女款'];
export const CHANNELS = ['抖音直播', '商品卡', '短视频', '搜索'];
const STATUSES: OrderStatus[] = ['pending', 'shipped', 'done', 'refunding', 'closed', 'done', 'pending', 'done'];
const PRICES = [299, 169, 129, 99.9, 159];

export const ORDERS: Order[] = Array.from({ length: 46 }, (_, i) => ({
  id: `DD20261210-${(8812 - i * 7).toString().padStart(4, '0')}`,
  buyer: NAMES[i % NAMES.length],
  phone: `138****${(1024 + i * 37).toString().slice(-4)}`,
  product: PRODUCTS[i % PRODUCTS.length],
  qty: (i % 3) + 1,
  amount: Math.round(PRICES[i % 5] * ((i % 3) + 1) * 100) / 100,
  status: STATUSES[i % STATUSES.length],
  channel: CHANNELS[i % 4],
  createdAt: `2026-12-${String(10 - Math.floor(i / 6)).padStart(2, '0')}T${String(9 + (i % 12)).padStart(2, '0')}:${String((i * 13) % 60).padStart(2, '0')}:00`,
}));

export const METRICS = [
  { title: '成交金额', value: 1286530.42, kind: 'money', delta: 0.124, goodWhen: 'up', hint: '已支付订单金额，不含退款' },
  { title: '订单数', value: 8642, kind: 'number', delta: 0.061, goodWhen: 'up' },
  { title: '退款率', value: 0.0231, kind: 'percent', delta: -0.004 / 0.0271, goodWhen: 'down' },
  { title: '投放消耗', value: 214380.5, kind: 'money', delta: -0.032, goodWhen: 'down' },
] as const;

export const TOP_PRODUCTS = [
  { key: 1, name: PRODUCTS[0], sku: 'YR-2041', sales: 1820, amount: 545818, stock: 312 },
  { key: 2, name: PRODUCTS[1], sku: 'NZ-1187', sales: 1544, amount: 262480, stock: 48 },
  { key: 3, name: PRODUCTS[2], sku: 'WJ-0932', sales: 1206, amount: 155574, stock: 0 },
  { key: 4, name: PRODUCTS[3], sku: 'DX-3310', sales: 986, amount: 98502, stock: 1290 },
  { key: 5, name: PRODUCTS[4], sku: 'NY-2208', sales: 874, amount: 139840, stock: 205 },
];

/** 近 30 天成交（本期 / 上期同日），看板主趋势图与主数字共用，保证两处数字一致。 */
export const SALES_TREND = Array.from({ length: 30 }, (_, i) => {
  const d = new Date(2026, 10, 11 + i);
  const date = `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const weekend = d.getDay() === 0 || d.getDay() === 6 ? 9000 : 0;
  const current = Math.round((36000 + 7000 * Math.sin(i / 3.2) + i * 520 + weekend + ((i * 7919) % 2300)) * 100 + ((i * 4793) % 97)) / 100;
  const previous = Math.round((current * (0.84 + ((i * 31) % 9) / 100) - 1200) * 100) / 100;
  return { date, current, previous };
});
export const SALES_TOTAL = SALES_TREND.reduce((s, r) => s + r.current, 0);
export const SALES_DELTA = SALES_TOTAL / SALES_TREND.reduce((s, r) => s + r.previous, 0) - 1;

export const SIDE_METRICS = [
  { title: '订单数', value: 8642, kind: 'number', delta: 0.061, goodWhen: 'up', trend: [240, 262, 251, 280, 295, 288, 310, 302, 331, 318, 345, 352] },
  { title: '退款率', value: 0.0231, kind: 'percent', delta: -0.148, goodWhen: 'down', trend: [3.1, 2.9, 3.0, 2.8, 2.7, 2.75, 2.6, 2.5, 2.45, 2.4, 2.35, 2.31] },
  { title: '投放消耗', value: 214380.5, kind: 'compactMoney', delta: -0.032, goodWhen: 'down', trend: [19, 18.5, 18.8, 18.1, 17.9, 18.2, 17.6, 17.8, 17.2, 17.5, 17.1, 16.9] },
] as const;

export const CHANNEL_MIX = [
  { key: 'live', name: '抖音直播', value: 562300 },
  { key: 'card', name: '商品卡', value: 318420 },
  { key: 'video', name: '短视频', value: 236150 },
  { key: 'search', name: '搜索', value: 112860 },
];
