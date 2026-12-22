/**
 * 构成条：一个整体拆成几部分（渠道占比、预算分配）。细条 + 下方图例（名称、占比、数值），
 * 各段之间留 2px 间隙区分，不画描边；颜色按分类固定顺序取，超过 5 类合并为“其他”。
 */
import { Flex, Typography, theme } from 'antd';
import { formatPercent } from '../../design/format.ts';
import { useExpression } from '../../design/useExpression.ts';

export interface Segment {
  key: string;
  name: string;
  value: number;
}

export function SegmentedBar({ segments, format, label }: { segments: Segment[]; format: (v: number) => string; label: string }) {
  const { token } = theme.useToken();
  const { chart } = useExpression();
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  return (
    <Flex vertical gap={token.marginMD}>
      <div role="img" aria-label={`${label}：${segments.map((s) => `${s.name} ${formatPercent(s.value / total, { digits: 1 })}`).join('，')}`} style={{ display: 'flex', gap: 2, height: 10 }}>
        {segments.map((s, i) => (
          <div key={s.key} style={{ flex: s.value, background: chart.series[i], borderRadius: 5, minWidth: s.value > 0 ? 4 : 0 }} />
        ))}
      </div>
      <Flex vertical gap={token.marginSM}>
        {segments.map((s, i) => (
          <Flex key={s.key} justify="space-between" align="center" gap={token.marginSM}>
            <Flex align="center" gap={token.marginXS}>
              <span aria-hidden style={{ width: 8, height: 8, borderRadius: 2, background: chart.series[i] }} />
              <Typography.Text>{s.name}</Typography.Text>
            </Flex>
            <Flex gap={token.marginSM} align="baseline">
              <Typography.Text type="secondary" className="ds-num" style={{ fontSize: token.fontSizeSM }}>{formatPercent(s.value / total, { digits: 1 })}</Typography.Text>
              <span className="ds-num" style={{ fontWeight: token.fontWeightStrong, minWidth: 88, textAlign: 'end' }}>{format(s.value)}</span>
            </Flex>
          </Flex>
        ))}
      </Flex>
    </Flex>
  );
}
