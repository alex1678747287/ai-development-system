/**
 * 详情抽屉：立即打开，先用列表行已有字段渲染头部，正文加载时显示骨架。
 * 焦点锁定在抽屉内，Esc 关闭，关闭后焦点回到触发按钮（全局默认见 DesignProvider）。
 */
import type { ReactNode } from 'react';
import { Drawer, Skeleton } from 'antd';

interface DetailDrawerProps {
  open: boolean;
  title: ReactNode;
  onClose: () => void;
  loading?: boolean;
  /** 右上角操作，最多 1 个主按钮 */
  extra?: ReactNode;
  footer?: ReactNode;
  /** default ≈ 378，large ≈ 736；复杂详情用 large */
  size?: 'default' | 'large';
  children?: ReactNode;
}

export function DetailDrawer({ open, title, onClose, loading, extra, footer, size = 'large', children }: DetailDrawerProps) {
  return (
    <Drawer open={open} title={title} onClose={onClose} extra={extra} footer={footer} size={size} destroyOnHidden keyboard>
      {loading ? <Skeleton active paragraph={{ rows: 8 }} /> : children}
    </Drawer>
  );
}
