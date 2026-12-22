/**
 * 趋势图（面积 / 折线）。规则见 references/foundations.md「图表」：
 * 2px 线、10% 左右的淡填充、只画水平细网格、单一纵轴；≥ 2 条序列必须有图例；
 * 悬停十字线 + 一个提示框列出该时刻全部序列（数值在前、名称在后）；为读屏附带隐藏数据表。
 */
import { useId } from 'react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { TooltipContentProps } from 'recharts';
import { Flex, theme } from 'antd';
import { useExpression } from '../../design/useExpression.ts';

export interface TrendSeries {
  key: string;
  name: string;
  /** 对比基线（上期、目标）：用弱化灰线、不填充，把视觉让给本期 */
  muted?: boolean;
}

/** 序列颜色：对比基线用弱化灰，其余按分类色固定顺序取（跳过基线占用的位次）。 */
function seriesColors(series: TrendSeries[], palette: readonly string[], muted: string): string[] {
  let n = 0;
  return series.map((s) => (s.muted ? muted : palette[n++]));
}

type Row = Record<string, string | number>;

interface TrendChartProps {
  data: Row[];
  xKey: string;
  series: TrendSeries[];
  /** 提示框与读屏表格里的数值格式 */
  format: (v: number) => string;
  /** 纵轴刻度格式（通常用简写：万 / 亿） */
  axisFormat?: (v: number) => string;
  xFormat?: (v: string) => string;
  height?: number;
  /** 图表用途，读屏会读出 */
  label: string;
}

function LegendRow({ series, colors }: { series: TrendSeries[]; colors: string[] }) {
  const { token } = theme.useToken();
  return (
    <Flex gap={token.marginMD} wrap style={{ fontSize: token.fontSizeSM, color: token.colorTextSecondary }}>
      {series.map((s, i) => (
        <Flex key={s.key} align="center" gap={token.marginXXS}>
          <span aria-hidden style={{ width: 12, height: 2, borderRadius: 1, background: colors[i] }} />
          {s.name}
        </Flex>
      ))}
    </Flex>
  );
}

interface TooltipExtra {
  series: TrendSeries[];
  colors: string[];
  format: (v: number) => string;
  xFormat?: (v: string) => string;
}

/** 悬停提示：数值在前（加粗）、序列名在后，用短线标识序列，不用色块。 */
function TrendTooltip({ active, payload, label: x, series, colors, format, xFormat }: TooltipContentProps & TooltipExtra) {
  const { token } = theme.useToken();
  const { chart } = useExpression();
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: token.colorBgElevated, boxShadow: token.boxShadowSecondary, borderRadius: token.borderRadiusLG, padding: `${token.paddingXS}px ${token.paddingSM}px`, minWidth: 140 }}>
      <div style={{ fontSize: token.fontSizeSM, color: chart.textSecondary, marginBottom: token.marginXXS }}>{xFormat ? xFormat(String(x)) : String(x)}</div>
      {payload.map((p) => {
        const i = series.findIndex((s) => s.key === p.dataKey);
        return (
          <Flex key={String(p.dataKey)} align="center" gap={token.marginXS} style={{ lineHeight: 1.8 }}>
            <span aria-hidden style={{ width: 10, height: 2, borderRadius: 1, background: colors[i] }} />
            <span className="ds-num" style={{ color: chart.text, fontWeight: token.fontWeightStrong }}>{format(Number(p.value))}</span>
            <span style={{ color: chart.textSecondary, fontSize: token.fontSizeSM }}>{series[i]?.name}</span>
          </Flex>
        );
      })}
    </div>
  );
}

/** 读屏用的数据表：图表的全部数值都能不靠鼠标读到。 */
function SrTable({ data, xKey, series, format, label }: { data: Row[]; xKey: string; series: TrendSeries[]; format: (v: number) => string; label: string }) {
  return (
    <table className="ds-sr-only">
      <caption>{label}</caption>
      <thead>
        <tr>
          <th scope="col">日期</th>
          {series.map((s) => <th key={s.key} scope="col">{s.name}</th>)}
        </tr>
      </thead>
      <tbody>
        {data.map((row) => (
          <tr key={String(row[xKey])}>
            <th scope="row">{String(row[xKey])}</th>
            {series.map((s) => <td key={s.key}>{format(Number(row[s.key]))}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function TrendChart({ data, xKey, series, format, axisFormat, xFormat, height = 240, label }: TrendChartProps) {
  const { token } = theme.useToken();
  const { chart, motion } = useExpression();
  const uid = useId().replace(/:/g, '');
  const colors = seriesColors(series, chart.series, token.colorBorder);
  const tick = { fill: chart.textSecondary, fontSize: token.fontSizeSM };

  return (
    <Flex vertical gap={token.marginSM}>
      {series.length > 1 && <LegendRow series={series} colors={colors} />}
      <div role="img" aria-label={label} style={{ width: '100%', height }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
            <defs>
              {series.map((s, i) => (
                <linearGradient key={s.key} id={`${uid}-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={colors[i]} stopOpacity={chart.fillOpacity * 2} />
                  <stop offset="100%" stopColor={colors[i]} stopOpacity={0} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid vertical={false} stroke={chart.grid} />
            <XAxis dataKey={xKey} tick={tick} tickLine={false} axisLine={{ stroke: chart.axis }} tickFormatter={xFormat} minTickGap={24} />
            <YAxis tick={tick} tickLine={false} axisLine={false} tickFormatter={axisFormat ?? format} width="auto" />
            <Tooltip content={(p: TooltipContentProps) => <TrendTooltip {...p} series={series} colors={colors} format={format} xFormat={xFormat} />} cursor={{ stroke: chart.axis, strokeWidth: 1 }} isAnimationActive={false} />
            {series.map((s, i) => (
              <Area
                key={s.key}
                type="monotone"
                dataKey={s.key}
                name={s.name}
                stroke={colors[i]}
                fill={s.muted ? 'none' : `url(#${uid}-${s.key})`}
                strokeWidth={s.muted ? 1.5 : 2}
                activeDot={{ r: 4, stroke: chart.surface, strokeWidth: 2, fill: colors[i] }}
                dot={false}
                isAnimationActive={motion.enabled}
                animationDuration={motion.slow * 2}
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <SrTable data={data} xKey={xKey} series={series} format={format} label={label} />
    </Flex>
  );
}
