/**
 * 页头：页面标题（h1）+ 说明 + 主操作（右侧）。标题字号字重由表现方向决定，页面里不自己写标题样式。
 * 表现方向开启“横带”时，页头铺在一条带品牌色调的渐变横带上，延伸到内容区两侧。
 */
import type { ReactNode } from 'react';
import { Breadcrumb, Flex, Typography, theme } from 'antd';
import { useExpression } from '../design/useExpression.ts';

interface PageHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  /** 层级 ≥ 3 时才传 */
  breadcrumb?: { title: ReactNode; href?: string }[];
  /** 主操作放最右，最多 1 个主按钮 */
  extra?: ReactNode;
  children?: ReactNode;
}

export function PageHeader({ title, description, breadcrumb, extra, children }: PageHeaderProps) {
  const { token } = theme.useToken();
  const x = useExpression();
  const band = x.bandBg
    ? { margin: `-${x.pagePadding}px -${x.pagePadding}px ${x.gap}px`, padding: `${x.pagePadding}px ${x.pagePadding}px ${x.gap}px`, background: x.bandBg }
    : { marginBottom: x.gap };
  return (
    <Flex vertical gap={token.marginXS} style={band}>
      {breadcrumb && <Breadcrumb items={breadcrumb} />}
      <Flex justify="space-between" align="center" gap={token.marginMD} wrap>
        <Flex vertical gap={token.marginXXS} style={{ minWidth: 0 }}>
          <h1 style={{ margin: 0, ...x.title, color: token.colorText, letterSpacing: '-0.01em' }}>{title}</h1>
          {description && <Typography.Text type="secondary">{description}</Typography.Text>}
        </Flex>
        {extra && <Flex gap={token.marginXS} wrap align="center">{extra}</Flex>}
      </Flex>
      {children}
    </Flex>
  );
}
