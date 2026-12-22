import { useMemo } from 'react';
import { theme } from 'antd';
import { useDesign } from './DesignProvider.tsx';
import { expressionTokens } from './expression.ts';
import type { ExpressionTokens } from './expression.ts';

/** 读取当前表现方向换算后的值（主数字字号、区块间距、图表配色、动效等）。 */
export function useExpression(): ExpressionTokens {
  const { expression, mode, reducedMotion } = useDesign();
  const { token } = theme.useToken();
  return useMemo(() => expressionTokens(expression, token, mode, reducedMotion), [expression, token, mode, reducedMotion]);
}
