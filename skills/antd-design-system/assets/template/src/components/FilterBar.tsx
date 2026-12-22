/**
 * 筛选栏：默认露出前 3 个条件，其余收进“展开”；回车即查询；重置恢复初始值后立即查询。
 * 子元素直接写 <Form.Item name=...>，不要再包 Form。
 */
import { Children, useState } from 'react';
import type { ReactNode } from 'react';
import { Button, Card, Col, Flex, Form, Row, theme } from 'antd';
import type { FormInstance } from 'antd';
import { ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';

interface FilterBarProps<V extends object> {
  children: ReactNode;
  onSearch: (values: V) => void;
  onReset?: () => void;
  form?: FormInstance<V>;
  initialValues?: Partial<V>;
  loading?: boolean;
  /** 收起时露出的条件数，默认 3 */
  visibleCount?: number;
}

export function FilterBar<V extends object>({ children, onSearch, onReset, form, initialValues, loading, visibleCount = 3 }: FilterBarProps<V>) {
  const { token } = theme.useToken();
  const [innerForm] = Form.useForm<V>();
  const f = form ?? innerForm;
  const [expanded, setExpanded] = useState(false);
  const items = Children.toArray(children);
  const collapsible = items.length > visibleCount;

  const reset = () => {
    f.resetFields();
    onReset?.();
    onSearch(f.getFieldsValue());
  };

  return (
    <Card styles={{ body: { paddingBlockEnd: token.paddingXS } }} style={{ marginBottom: token.marginMD }}>
      <Form<V> form={f} layout="vertical" initialValues={initialValues} onFinish={onSearch} requiredMark={false}>
        <Row gutter={token.marginMD}>
          {items.map((child, i) => (
            <Col key={i} xs={24} md={12} xl={6} style={collapsible && !expanded && i >= visibleCount ? { display: 'none' } : undefined}>
              {child}
            </Col>
          ))}
          <Col xs={24} md={12} xl={6} style={{ marginInlineStart: 'auto' }}>
            <Form.Item label=" " colon={false}>
              <Flex gap={token.marginXS} justify="flex-end" wrap>
                <Button type="primary" htmlType="submit" loading={loading}>
                  查询
                </Button>
                <Button icon={<RotateCcw aria-hidden />} onClick={reset}>
                  重置
                </Button>
                {collapsible && (
                  <Button type="link" onClick={() => setExpanded(!expanded)} icon={expanded ? <ChevronUp aria-hidden /> : <ChevronDown aria-hidden />} iconPlacement="end">
                    {expanded ? '收起' : '展开'}
                  </Button>
                )}
              </Flex>
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Card>
  );
}
