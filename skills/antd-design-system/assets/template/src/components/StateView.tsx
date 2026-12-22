/**
 * 区块 / 页面的非数据状态：加载、空、错误、无权限。默认文案遵循 references/content.md 公式，
 * 业务侧应传入具体对象（如“还没有投放计划”），不要停留在“暂无数据”。
 */
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Button, Flex, Skeleton, Typography, theme } from 'antd';
import { Illustration } from './Illustration.tsx';
import type { IllustrationName } from './Illustration.tsx';

export type StateKind = 'empty' | 'error' | 'forbidden' | 'loading';

interface StateViewProps {
  kind: StateKind;
  title?: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  onRetry?: () => void;
  /** section：卡片 / 表格内；page：整页 */
  size?: 'section' | 'page';
  /** 加载骨架行数，尽量与最终布局同高 */
  rows?: number;
  /** 空状态是否由筛选 / 搜索造成（换成“无结果”插画） */
  searching?: boolean;
}

const DEFAULTS: Record<Exclude<StateKind, 'loading'>, { title: string; description: string }> = {
  empty: { title: '这里还没有内容', description: '' },
  error: { title: '加载失败', description: '网络或服务暂时不可用，请稍后重试' },
  forbidden: { title: '无权查看', description: '你没有该页面的查看权限，联系管理员开通' },
};

/** 加载指示延迟 200ms 出现，避免快请求闪烁 */
function useDelayed(ms: number): boolean {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setShow(true), ms);
    return () => window.clearTimeout(t);
  }, [ms]);
  return show;
}

function Loading({ rows }: { rows: number }) {
  const show = useDelayed(200);
  return (
    <div aria-busy="true" aria-live="polite">
      {show ? <Skeleton active paragraph={{ rows }} /> : null}
      <span style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>加载中…</span>
    </div>
  );
}

export function StateView({ kind, title, description, action, onRetry, size = 'section', rows = 4, searching }: StateViewProps) {
  const { token } = theme.useToken();
  if (kind === 'loading') return <Loading rows={rows} />;

  const d = DEFAULTS[kind];
  const t = title ?? d.title;
  const desc = description ?? d.description;
  const retry = kind === 'error' && onRetry ? <Button onClick={onRetry}>重新加载</Button> : null;
  const actions = action ?? retry;

  const art: IllustrationName = kind === 'empty' ? (searching ? 'search' : 'empty') : kind;
  const page = size === 'page';
  return (
    <Flex
      vertical
      align="center"
      gap={token.marginXS}
      role={kind === 'error' ? 'alert' : undefined}
      style={{ paddingBlock: page ? token.paddingXL * 2 : token.paddingXL, textAlign: 'center' }}
    >
      <Illustration name={art} size={page ? 200 : 140} />
      <Typography.Text strong style={{ fontSize: page ? token.fontSizeHeading4 : token.fontSizeLG, marginTop: token.marginXS }}>{t}</Typography.Text>
      {desc && <Typography.Text type="secondary" style={{ maxWidth: 420 }}>{desc}</Typography.Text>}
      {actions && <div style={{ marginTop: token.marginSM }}>{actions}</div>}
    </Flex>
  );
}
