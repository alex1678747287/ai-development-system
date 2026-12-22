/**
 * 迷你趋势线：指标卡里用，不带坐标轴和提示框。整条线用弱化色，最后一个点用品牌色标出“现在”。
 * 只表达走势，具体数值看卡片上的主数字。
 */
import { Line, LineChart, ResponsiveContainer } from 'recharts';
import { theme } from 'antd';
import { useExpression } from '../../design/useExpression.ts';

export function Sparkline({ data, height = 36, label }: { data: number[]; height?: number; label: string }) {
  const { token } = theme.useToken();
  const { chart } = useExpression();
  const points = data.map((v, i) => ({ i, v }));
  const last = points.length - 1;
  return (
    <div role="img" aria-label={label} style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={points} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
          <Line
            type="monotone"
            dataKey="v"
            stroke={token.colorTextTertiary}
            strokeWidth={1.5}
            isAnimationActive={false}
            dot={(p: { index?: number; cx?: number; cy?: number }) =>
              p.index === last ? <circle key="end" cx={p.cx} cy={p.cy} r={3.5} fill={chart.series[0]} stroke={chart.surface} strokeWidth={2} /> : <g key={p.index} />
            }
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
