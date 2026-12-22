/**
 * 指标卡：指标名 + 数值 + 环比，可带迷你趋势线。
 * hero 变体是每页唯一的主数字（字号由表现方向决定），其余指标用默认变体，避免“人人都是重点”。
 */
import type { ReactNode } from 'react';
import { Card, Flex, Skeleton, Tooltip, Typography, theme } from 'antd';
import { Info } from 'lucide-react';
import { formatCompact, formatMoney, formatNumber, formatPercent } from '../design/format.ts';
import { useExpression } from '../design/useExpression.ts';
import { Delta } from './Delta.tsx';
import { Sparkline } from './charts/Sparkline.tsx';

export type MetricKind = 'money' | 'number' | 'percent' | 'compact' | 'compactMoney';

interface MetricCardProps {
  title: string;
  value: number | null | undefined;
  kind?: MetricKind;
  /** 环比，比例值：0.124 = 上升 12.4% */
  delta?: number | null;
  /** 数值上升是好事还是坏事（退款率、消耗类指标填 'down'） */
  goodWhen?: 'up' | 'down';
  comparisonLabel?: string;
  hint?: ReactNode;
  loading?: boolean;
  /** 近 N 期数值，画迷你趋势线 */
  trend?: number[];
  /** hero：每页唯一主数字；不包卡片时用 bare */
  variant?: 'default' | 'hero';
  bare?: boolean;
  /** hero 下方放趋势图等 */
  children?: ReactNode;
}

export function formatMetric(v: number | null | undefined, kind: MetricKind): string {
  switch (kind) {
    case 'money':
      return formatMoney(v);
    case 'percent':
      return formatPercent(v);
    case 'compact':
      return formatCompact(v);
    case 'compactMoney':
      return formatCompact(v, { money: true });
    default:
      return formatNumber(v);
  }
}

function MetricBody(p: MetricCardProps) {
  const { token } = theme.useToken();
  const x = useExpression();
  const hero = p.variant === 'hero';
  const numStyle = hero ? x.hero : x.stat;
  return (
    <Flex vertical gap={hero ? token.marginSM : token.marginXS}>
      <Typography.Text type="secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: token.marginXXS }}>
        {p.title}
        {p.hint && (
          <Tooltip title={p.hint}>
            <Info aria-label={`${p.title}说明`} size={14} tabIndex={0} />
          </Tooltip>
        )}
      </Typography.Text>
      <Flex align="flex-end" justify="space-between" gap={token.marginMD}>
        <Flex vertical gap={token.marginXXS} style={{ minWidth: 0 }}>
          {p.loading ? (
            <Skeleton.Input active size="large" />
          ) : (
            <span style={{ ...numStyle, color: token.colorText, whiteSpace: 'nowrap' }}>{formatMetric(p.value, p.kind ?? 'number')}</span>
          )}
          <Delta value={p.delta} goodWhen={p.goodWhen} label={p.comparisonLabel ?? '较上周期'} size={hero ? 'md' : 'sm'} />
        </Flex>
        {p.trend && !hero && (
          <div style={{ width: '42%', maxWidth: 120, flex: 'none' }}>
            <Sparkline data={p.trend} label={`${p.title}近 ${p.trend.length} 天走势`} />
          </div>
        )}
      </Flex>
      {p.children}
    </Flex>
  );
}

export function MetricCard(props: MetricCardProps) {
  if (props.bare) return <MetricBody {...props} />;
  return (
    <Card style={{ height: '100%' }}>
      <MetricBody {...props} />
    </Card>
  );
}
