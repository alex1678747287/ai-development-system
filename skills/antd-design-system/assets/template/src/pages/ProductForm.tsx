import { App, Button, Card, Cascader, Checkbox, Col, DatePicker, Flex, Form, Input, InputNumber, Progress, Radio, Row, Select, Steps, Switch, Typography, Upload, theme } from 'antd';
import { Circle, CircleCheck, ImagePlus } from 'lucide-react';
import { Illustration, PageHeader, useProgressiveValidation } from '../components/index.ts';
import { formatMoney, useExpression } from '../design/index.ts';

const CATEGORIES = [
  { value: 'men', label: '男装', children: [{ value: 'down', label: '羽绒服' }, { value: 'jeans', label: '牛仔裤' }] },
  { value: 'women', label: '女装', children: [{ value: 'knit', label: '针织衫' }, { value: 'thermal', label: '保暖内衣' }] },
];

const normFile = (e: { fileList?: unknown[] } | unknown[]) => (Array.isArray(e) ? e : e?.fileList);

function BasicSection() {
  return (
    <Card title="基础信息">
      <Row gutter={24}>
        <Col xs={24} md={12}>
          <Form.Item name="title" label="商品标题" rules={[{ required: true, message: '请输入商品标题' }, { max: 30, message: '商品标题不能超过 30 个字' }]}>
            <Input showCount maxLength={30} placeholder="如 轻薄羽绒服 男款 连帽" />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item name="category" label="类目" rules={[{ required: true, message: '请选择类目' }]}>
            <Cascader options={CATEGORIES} placeholder="请选择类目" />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item name="brand" label="品牌">
            <Select showSearch placeholder="请搜索或选择品牌" options={['自有品牌', '北岸', '暖冬'].map((v) => ({ value: v, label: v }))} />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item name="price" label="售价" rules={[{ required: true, message: '请输入售价' }]} extra="不能高于近 30 天最低价的 1.5 倍">
            <InputNumber prefix="¥" min={0} precision={2} style={{ width: '100%' }} placeholder="0.00" />
          </Form.Item>
        </Col>
        <Col span={24}>
          <Form.Item name="images" label="商品主图" valuePropName="fileList" getValueFromEvent={normFile} rules={[{ required: true, message: '请至少上传 1 张主图' }]} extra="建议 800×800 以上，最多 5 张，第 1 张为封面">
            <Upload listType="picture-card" beforeUpload={() => false} maxCount={5} accept="image/*">
              <Flex vertical align="center" gap="small">
                <ImagePlus aria-hidden size={20} />
                <span>上传图片</span>
              </Flex>
            </Upload>
          </Form.Item>
        </Col>
      </Row>
    </Card>
  );
}

function TradeSection() {
  return (
    <Card title="交易设置">
      <Row gutter={24}>
        <Col xs={24} md={12}>
          <Form.Item name="shipping" label="发货时效">
            <Radio.Group optionType="button" options={[{ value: '24h', label: '24 小时' }, { value: '48h', label: '48 小时' }, { value: 'presale', label: '预售' }]} />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item name="saleTime" label="上架时间" extra="不选则审核通过后立即上架">
            <DatePicker showTime={{ format: 'HH:mm' }} format="YYYY-MM-DD HH:mm" style={{ width: '100%' }} placeholder="请选择上架时间" />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item name="services" label="服务承诺">
            <Checkbox.Group options={[{ value: 'seven', label: '7 天无理由退货' }, { value: 'freight', label: '运费险' }, { value: 'fast', label: '极速退款' }]} />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item name="onSale" label="审核通过后自动上架" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Col>
        <Col span={24}>
          <Form.Item name="desc" label="卖点描述">
            <Input.TextArea rows={3} showCount maxLength={200} placeholder="一句话说明商品最打动人的地方" />
          </Form.Item>
        </Col>
      </Row>
    </Card>
  );
}

/** 右侧预览：随填写实时更新，让用户看到买家视角，并知道还差哪几项。 */
function PreviewAside() {
  const { token } = theme.useToken();
  const x = useExpression();
  const form = Form.useFormInstance();
  const values = Form.useWatch([], form) as Record<string, unknown> | undefined;
  const title = (values?.title as string | undefined)?.trim();
  const price = values?.price as number | undefined;
  const images = (values?.images as unknown[] | undefined) ?? [];
  const checks = [
    { label: '商品标题', ok: Boolean(title) },
    { label: '类目', ok: Boolean((values?.category as unknown[] | undefined)?.length) },
    { label: '售价', ok: typeof price === 'number' },
    { label: '商品主图', ok: images.length > 0 },
  ];
  const done = checks.filter((c) => c.ok).length;
  return (
    <Flex vertical gap={x.gap} style={{ position: 'sticky', top: 56 + x.gap }}>
      <Card title="买家看到的样子">
        <Flex vertical gap={token.marginSM}>
          <div style={{ aspectRatio: '1 / 1', borderRadius: token.borderRadiusLG, background: token.colorFillQuaternary, display: 'grid', placeItems: 'center' }}>
            {images.length ? <Typography.Text type="secondary">已上传 {images.length} 张主图</Typography.Text> : <Illustration name="empty" size={120} />}
          </div>
          <Typography.Text strong ellipsis={{ tooltip: title }} style={{ fontSize: token.fontSizeLG }}>{title || '商品标题'}</Typography.Text>
          <span style={{ ...x.stat, color: token.colorErrorText }}>{typeof price === 'number' ? formatMoney(price) : formatMoney(0)}</span>
        </Flex>
      </Card>
      <Card title="完成度" extra={<Typography.Text type="secondary" className="ds-num">{done} / {checks.length}</Typography.Text>}>
        <Progress percent={(done / checks.length) * 100} showInfo={false} size="small" aria-label="必填项完成度" />
        <Flex vertical gap={token.marginXS} style={{ marginTop: token.marginSM }}>
          {checks.map((c) => (
            <Flex key={c.label} align="center" gap={token.marginXS} style={{ color: c.ok ? token.colorText : token.colorTextTertiary }}>
              {c.ok ? <CircleCheck aria-hidden color={token.colorSuccessText} /> : <Circle aria-hidden />}
              {c.label}
              <span className="ds-sr-only">{c.ok ? '已完成' : '未完成'}</span>
            </Flex>
          ))}
        </Flex>
      </Card>
    </Flex>
  );
}

export default function ProductForm() {
  const { token } = theme.useToken();
  const x = useExpression();
  const { message } = App.useApp();
  const [form] = Form.useForm();
  const onValuesChange = useProgressiveValidation(form);

  return (
    <div style={{ maxWidth: 1240 }}>
      <PageHeader title="新建商品" description="提交后进入平台审核，通常 2 小时内完成" />
      <Form
        form={form}
        layout="vertical"
        validateTrigger="onBlur"
        onValuesChange={onValuesChange}
        initialValues={{ shipping: '48h', onSale: true, services: ['seven'] }}
        onFinish={() => message.success('基础信息已保存')}
        onFinishFailed={({ errorFields }) => message.error(`还有 ${errorFields.length} 项未完成，请检查标红的字段`)}
      >
        <Row gutter={[x.gap, x.gap]}>
          <Col xs={24} xl={16}>
            <Flex vertical gap={x.gap}>
              <Card>
                <Steps size="small" current={0} items={[{ title: '基础信息' }, { title: '规格与库存' }, { title: '详情页' }, { title: '提交审核' }]} />
              </Card>
              <BasicSection />
              <TradeSection />
              {/* 底部操作栏吸底；层级与 antd Affix 一致，压住选中态单选按钮等自带层级的控件，但低于浮层 */}
              <Card style={{ position: 'sticky', bottom: 0, zIndex: token.zIndexBase + 10, boxShadow: token.boxShadowSecondary }}>
                <Flex justify="space-between" align="center" gap={token.marginXS}>
                  <Typography.Text type="secondary">带 * 的为必填项</Typography.Text>
                  <Flex gap={token.marginXS}>
                    <Button onClick={() => message.success('草稿已保存')}>存为草稿</Button>
                    <Button type="primary" htmlType="submit">下一步</Button>
                  </Flex>
                </Flex>
              </Card>
            </Flex>
          </Col>
          <Col xs={0} xl={8}>
            <PreviewAside />
          </Col>
        </Row>
      </Form>
    </div>
  );
}
