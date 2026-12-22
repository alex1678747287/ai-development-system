/**
 * 应用壳：左侧导航（可分组）+ 顶栏（导航搜索、右侧操作）+ 主内容区。
 * 导航包在 <nav> 地标里，当前页带 aria-current；内容区留白由表现方向决定。
 */
import { useState } from 'react';
import type { ReactNode } from 'react';
import { AutoComplete, Button, Flex, Input, Layout, Menu, Tooltip, Typography, theme } from 'antd';
import type { MenuProps } from 'antd';
import { PanelLeftClose, PanelLeftOpen, Search } from 'lucide-react';
import { useDesign } from '../design/DesignProvider.tsx';
import { useExpression } from '../design/useExpression.ts';

export interface NavItem {
  key: string;
  label: string;
  icon?: ReactNode;
  /** 分组名：相邻同组的项会归到一个分组标题下 */
  group?: string;
}

interface AppShellProps {
  productName: string;
  logo?: ReactNode;
  nav: NavItem[];
  activeKey: string;
  onNavigate: (key: string) => void;
  headerExtra?: ReactNode;
  children: ReactNode;
}

function menuItems(nav: NavItem[], activeKey: string): MenuProps['items'] {
  const toItem = (n: NavItem) => ({ key: n.key, icon: n.icon, label: <span aria-current={n.key === activeKey ? 'page' : undefined}>{n.label}</span> });
  const groups: { label?: string; items: NavItem[] }[] = [];
  for (const n of nav) {
    const last = groups[groups.length - 1];
    if (last && last.label === n.group) last.items.push(n);
    else groups.push({ label: n.group, items: [n] });
  }
  type Item = NonNullable<MenuProps['items']>[number];
  return groups.flatMap<Item>((g) => (g.label ? [{ type: 'group' as const, key: `g-${g.label}`, label: g.label, children: g.items.map(toItem) }] : g.items.map(toItem)));
}

/** 顶栏导航搜索：输入功能名直接跳转。 */
function NavSearch({ nav, onNavigate }: { nav: NavItem[]; onNavigate: (key: string) => void }) {
  const { token } = theme.useToken();
  const [value, setValue] = useState('');
  return (
    <AutoComplete
      value={value}
      onChange={setValue}
      onSelect={(k: string) => {
        onNavigate(k);
        setValue('');
      }}
      options={nav.filter((n) => !value || n.label.includes(value)).map((n) => ({ value: n.key, label: n.label }))}
      style={{ width: 280 }}
    >
      <Input prefix={<Search aria-hidden color={token.colorTextTertiary} />} placeholder="搜索功能，回车跳转" aria-label="搜索功能" allowClear={false} />
    </AutoComplete>
  );
}

export function AppShell({ productName, logo, nav, activeKey, onNavigate, headerExtra, children }: AppShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const { token } = theme.useToken();
  const { brand, mode } = useDesign();
  const x = useExpression();
  const darkSider = brand.sider === 'dark' && mode === 'light';
  const Toggle = collapsed ? PanelLeftOpen : PanelLeftClose;

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Layout.Sider
        width={232}
        collapsedWidth={64}
        collapsed={collapsed}
        trigger={null}
        theme={darkSider ? 'dark' : 'light'}
        style={{ borderInlineEnd: darkSider ? undefined : `${token.lineWidth}px solid ${token.colorBorderSecondary}` }}
      >
        {/* 侧栏背景随页面拉满，导航本身吸顶，长页面滚动时导航始终可见 */}
        <div style={{ position: 'sticky', top: 0, maxHeight: '100vh', overflowY: 'auto' }}>
        <Flex align="center" gap={token.marginSM} style={{ height: 56, paddingInline: collapsed ? 18 : token.paddingLG }}>
          {logo}
          {!collapsed && (
            <Typography.Text strong ellipsis style={{ fontSize: token.fontSizeLG, color: darkSider ? token.colorTextLightSolid : undefined }}>
              {productName}
            </Typography.Text>
          )}
        </Flex>
        <nav aria-label="主导航">
          <Menu
            mode="inline"
            theme={darkSider ? 'dark' : 'light'}
            selectedKeys={[activeKey]}
            onClick={(e) => onNavigate(e.key)}
            style={{ borderInlineEnd: 0, background: 'transparent' }}
            items={menuItems(nav, activeKey)}
          />
        </nav>
        </div>
      </Layout.Sider>
      <Layout>
        <Layout.Header style={{ borderBottom: `${token.lineWidth}px solid ${token.colorBorderSecondary}`, lineHeight: 'normal', position: 'sticky', top: 0, zIndex: token.zIndexBase + 10 }}>
          <Flex align="center" justify="space-between" style={{ height: '100%' }} gap={token.marginSM}>
            <Flex align="center" gap={token.marginSM}>
              <Tooltip title={collapsed ? '展开导航' : '收起导航'}>
                <Button type="text" aria-label={collapsed ? '展开导航' : '收起导航'} icon={<Toggle aria-hidden />} onClick={() => setCollapsed(!collapsed)} />
              </Tooltip>
              <NavSearch nav={nav} onNavigate={onNavigate} />
            </Flex>
            <Flex align="center" gap={token.marginXS}>
              {headerExtra}
            </Flex>
          </Flex>
        </Layout.Header>
        {/* --ds-page-padding / --ds-header-height：整屏页面（对话工作台）用来算可用高度 */}
        <Layout.Content style={{ padding: x.pagePadding, ['--ds-page-padding' as string]: `${x.pagePadding}px`, ['--ds-header-height' as string]: '64px' }}>
          <div key={activeKey} className="ds-enter">{children}</div>
        </Layout.Content>
      </Layout>
    </Layout>
  );
}
