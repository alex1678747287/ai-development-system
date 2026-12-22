/**
 * 渐进式校验：首次在失焦时校验；字段一旦出错，之后每次输入立即重校验，错误改对就消失。
 * 用法：const onValuesChange = useProgressiveValidation(form);
 *       <Form form={form} validateTrigger="onBlur" onValuesChange={onValuesChange}>
 */
import type { FormInstance } from 'antd';

export function useProgressiveValidation<V extends object>(form: FormInstance<V>) {
  return (changed: Partial<V>) => {
    const names = Object.keys(changed).filter((k) => form.getFieldError(k as never).length > 0);
    if (names.length) void form.validateFields(names as never[]).catch(() => undefined);
  };
}
