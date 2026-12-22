/**
 * 状态：业务状态 → 语义色调。默认“圆点 + 文字”，不只靠颜色；需要更醒目时用 variant="tag"。
 * 禁止实心（solid）状态标签：白字在成功 / 警告色上对比度不达标。
 */
import type { ReactNode } from 'react';
import { Badge, Tag, theme } from 'antd';

export type StatusTone = 'success' | 'processing' | 'warning' | 'error' | 'default';

interface StatusTagProps {
  tone: StatusTone;
  children: ReactNode;
  variant?: 'dot' | 'tag';
}

/** antd 状态 Tag 的文字直接用状态主色（成功 2.3、警告 1.9），这里改用对比度达标的 *Text 令牌。 */
function useToneColors(tone: StatusTone) {
  const { token } = theme.useToken();
  switch (tone) {
    case 'success':
      return { color: token.colorSuccessText, background: token.colorSuccessBg, borderColor: token.colorSuccessBorder };
    case 'warning':
      return { color: token.colorWarningText, background: token.colorWarningBg, borderColor: token.colorWarningBorder };
    case 'error':
      return { color: token.colorErrorText, background: token.colorErrorBg, borderColor: token.colorErrorBorder };
    case 'processing':
      return { color: token.colorInfoText, background: token.colorInfoBg, borderColor: token.colorInfoBorder };
    default:
      return { color: token.colorTextSecondary, background: token.colorFillQuaternary, borderColor: token.colorBorderSecondary };
  }
}

export function StatusTag({ tone, children, variant = 'dot' }: StatusTagProps) {
  const colors = useToneColors(tone);
  if (variant === 'tag') return <Tag variant="outlined" style={colors}>{children}</Tag>;
  return <Badge status={tone} text={children} />;
}

/**
 * 定义一组业务状态，集中维护文案与色调：
 * const ORDER_STATUS = defineStatus({ pending: { text: '待发货', tone: 'processing' }, ... });
 * ORDER_STATUS.render('pending')；ORDER_STATUS.options 可直接给 Select / Tabs 用。
 */
export function defineStatus<K extends string>(map: Record<K, { text: string; tone: StatusTone }>) {
  const keys = Object.keys(map) as K[];
  return {
    map,
    keys,
    text: (k: K) => map[k].text,
    render: (k: K, variant?: 'dot' | 'tag') => (
      <StatusTag tone={map[k].tone} variant={variant}>
        {map[k].text}
      </StatusTag>
    ),
    options: keys.map((k) => ({ value: k, label: map[k].text })),
  };
}
