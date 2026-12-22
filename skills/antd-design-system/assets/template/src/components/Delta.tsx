/**
 * 环比 / 同比：颜色按业务好坏（goodWhen）决定，不按涨跌；箭头 + “上升 / 下降”文字一起表达方向，不只靠颜色。
 */
import { theme } from 'antd';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { EMPTY_TEXT, formatPercent } from '../design/format.ts';

interface DeltaProps {
  /** 比例值：0.124 = 上升 12.4% */
  value?: number | null;
  goodWhen?: 'up' | 'down';
  /** 对比口径，如“较上周期”；不传则只显示变化 */
  label?: string;
  size?: 'sm' | 'md';
  /** 比率类指标（退款率、转化率）的变化用“个百分点”，不要用百分比 */
  unit?: 'percent' | 'points';
}

function magnitude(v: number, unit: 'percent' | 'points'): string {
  return unit === 'points' ? `${(v * 100).toFixed(2)} 个百分点` : formatPercent(v, { digits: 1 });
}

export function Delta({ value, goodWhen = 'up', label, size = 'sm', unit = 'percent' }: DeltaProps) {
  const { token } = theme.useToken();
  const has = typeof value === 'number' && Number.isFinite(value);
  const up = has && value > 0;
  const flat = has && value === 0;
  const good = has && !flat && up === (goodWhen === 'up');
  const color = !has || flat ? token.colorTextTertiary : good ? token.colorSuccessText : token.colorErrorText;
  const fontSize = size === 'sm' ? token.fontSizeSM : token.fontSize;
  const Arrow = up ? ArrowUpRight : ArrowDownRight;

  return (
    <span style={{ fontSize, color: token.colorTextTertiary, display: 'inline-flex', alignItems: 'center', gap: token.marginXXS, flexWrap: 'wrap' }}>
      {label && <span>{label}</span>}
      <span className="ds-num" style={{ color, display: 'inline-flex', alignItems: 'center', gap: 2, fontWeight: token.fontWeightStrong }}>
        {!has ? EMPTY_TEXT : flat ? '持平' : (
          <>
            <Arrow aria-hidden size={fontSize + 2} />
            {up ? '上升' : '下降'} {magnitude(Math.abs(value), unit)}
          </>
        )}
      </span>
    </span>
  );
}
