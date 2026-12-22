import { Suspense, lazy, useState } from 'react';
import { Avatar, Badge, Button, Dropdown, theme } from 'antd';
import { Bell, LayoutDashboard, PackagePlus, Palette, ReceiptText } from 'lucide-react';
import { AppShell, StateView } from './components/index.ts';
import type { NavItem } from './components/index.ts';
import { useDesign } from './design/index.ts';
import type { ModePreference } from './design/index.ts';

// 页面按路由懒加载：首屏只下载当前页
const Dashboard = lazy(() => import('./pages/Dashboard.tsx'));
const OrderList = lazy(() => import('./pages/OrderList.tsx'));
const ProductForm = lazy(() => import('./pages/ProductForm.tsx'));

const PAGES = {
  dashboard: { label: '经营看板', group: '经营', icon: <LayoutDashboard aria-hidden />, el: <Dashboard /> },
  orders: { label: '订单管理', group: '经营', icon: <ReceiptText aria-hidden />, el: <OrderList /> },
  product: { label: '新建商品', group: '经营', icon: <PackagePlus aria-hidden />, el: <ProductForm /> },
} as const;
type PageKey = keyof typeof PAGES;

const NAV: NavItem[] = (Object.keys(PAGES) as PageKey[]).map((k) => ({ key: k, label: PAGES[k].label, icon: PAGES[k].icon, group: PAGES[k].group }));

function initialPage(): PageKey {
  const k = new URLSearchParams(window.location.search).get('page');
  return k && k in PAGES ? (k as PageKey) : 'dashboard';
}

function AppearanceMenu() {
  const { modePreference, setModePreference, compact, setCompact } = useDesign();
  const modes: { key: ModePreference; label: string }[] = [
    { key: 'light', label: '亮色' },
    { key: 'dark', label: '暗色' },
    { key: 'system', label: '跟随系统' },
  ];
  return (
    <Dropdown
      trigger={['click']}
      menu={{
        selectable: true,
        selectedKeys: [modePreference, ...(compact ? ['compact'] : [])],
        items: [
          { type: 'group', label: '外观', children: modes.map((m) => ({ key: m.key, label: m.label })) },
          { type: 'divider' },
          { key: 'compact', label: compact ? '紧凑布局（已开启）' : '紧凑布局' },
        ],
        onClick: ({ key }) => (key === 'compact' ? setCompact(!compact) : setModePreference(key as ModePreference)),
      }}
    >
      <Button type="text" aria-label="外观设置" icon={<Palette aria-hidden />} />
    </Dropdown>
  );
}

export default function App() {
  const [page, setPage] = useState<PageKey>(initialPage);
  const { token } = theme.useToken();
  const go = (k: string) => k in PAGES && setPage(k as PageKey);
  return (
    <AppShell
      productName="商家后台"
      logo={
        <Avatar shape="square" size={28} style={{ background: token.colorPrimary, color: token.colorTextLightSolid, flex: 'none' }}>
          商
        </Avatar>
      }
      nav={NAV}
      activeKey={page}
      onNavigate={go}
      headerExtra={
        <>
          <AppearanceMenu />
          <Badge count={5} size="small">
            <Button type="text" aria-label="通知，5 条未读" icon={<Bell aria-hidden />} />
          </Badge>
          <Avatar size={28}>刘</Avatar>
        </>
      }
    >
      <Suspense fallback={<StateView kind="loading" size="page" />}>{PAGES[page].el}</Suspense>
    </AppShell>
  );
}
