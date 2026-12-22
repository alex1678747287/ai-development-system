/**
 * 排行条形列表：名称 + 细条（占比）+ 右对齐数值。比表格更适合“前 N 名”这类一眼比大小的场景。
 * 条宽相对最大值；颜色只用一种（排行不是分类），数值用正文色。
 */
import type { ReactNode } from 'react';
import { Flex, Typography, theme } from 'antd';
import { useExpression } from '../../design/useExpression.ts';

export interface BarListItem {
  key: string | number;
  label: ReactNode;
  /** 名称下方的辅助信息，如 SKU */
  meta?: ReactNode;
  value: number;
  /** 条形右侧的附加标记，如库存预警 */
  extra?: ReactNode;
}

export function BarList({ items, format }: { items: BarListItem[]; format: (v: number) => string }) {
  const { token } = theme.useToken();
  const { chart, motion } = useExpression();
  const max = Math.max(...items.map((i) => i.value), 1);
  return (
    <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: token.marginMD }}>
      {items.map((item, idx) => (
        <li key={item.key}>
          <Flex justify="space-between" align="baseline" gap={token.marginSM}>
            <Flex align="baseline" gap={token.marginXS} style={{ minWidth: 0 }}>
              <span className="ds-num" style={{ color: token.colorTextTertiary, fontSize: token.fontSizeSM, width: token.fontSize }}>{idx + 1}</span>
              <Flex vertical style={{ minWidth: 0 }}>
                <Typography.Text ellipsis>{item.label}</Typography.Text>
                {item.meta && <Typography.Text type="secondary" style={{ fontSize: token.fontSizeSM }}>{item.meta}</Typography.Text>}
              </Flex>
            </Flex>
            <Flex align="center" gap={token.marginXS} style={{ flex: 'none' }}>
              {item.extra}
              <span className="ds-num" style={{ fontWeight: token.fontWeightStrong }}>{format(item.value)}</span>
            </Flex>
          </Flex>
          <div aria-hidden style={{ marginTop: token.marginXS, marginInlineStart: token.fontSize + token.marginXS, height: 6, borderRadius: 3, background: token.colorFillTertiary }}>
            <div
              style={{
                width: `${(item.value / max) * 100}%`,
                height: '100%',
                borderRadius: 3,
                background: chart.series[0],
                transition: motion.enabled ? `width ${motion.slow}ms ${motion.easing}` : undefined,
              }}
            />
          </div>
        </li>
      ))}
    </ol>
  );
}
