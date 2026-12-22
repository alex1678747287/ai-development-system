import { useMemo, useState } from 'react';
import { App, Avatar, Badge, Button, Card, DatePicker, Descriptions, Dropdown, Flex, Form, Input, Select, Space, Steps, Table, Tabs, Typography, theme } from 'antd';
import type { TableColumnsType } from 'antd';
import type { Dayjs } from 'dayjs';
import { Download, Ellipsis, Plus, Search } from 'lucide-react';
import { DetailDrawer, FilterBar, PageHeader, StateView, useConfirmDanger } from '../components/index.ts';
import type { StateKind } from '../components/index.ts';
import { formatDateTime, formatMoney } from '../design/index.ts';
import { CHANNELS, ORDERS, ORDER_STATUS } from './data.ts';
import type { Order, OrderStatus } from './data.ts';

interface Filters {
  keyword?: string;
  range?: [Dayjs, Dayjs];
  channels?: string[];
  status?: OrderStatus;
}

/** 示范用：?state=loading|empty|error|forbidden 预览列表区的各状态 */
function previewState(): StateKind | null {
  const s = new URLSearchParams(window.location.search).get('state');
  return s === 'loading' || s === 'empty' || s === 'error' || s === 'forbidden' ? s : null;
}

function applyFilters(rows: Order[], f: Filters, tab: string): Order[] {
  return rows.filter((r) => {
    if (tab !== 'all' && r.status !== tab) return false;
    if (f.keyword && !r.id.includes(f.keyword) && !r.buyer.includes(f.keyword)) return false;
    if (f.channels?.length && !f.channels.includes(r.channel)) return false;
    if (f.status && r.status !== f.status) return false;
    return true;
  });
}

/** 列定义：数字列右对齐等宽，操作列固定右侧，最多露出 2 个操作 + 更多。 */
function orderColumns(onDetail: (r: Order) => void, onShip: (r: Order) => void): TableColumnsType<Order> {
  return [
    { title: '订单号', dataIndex: 'id', width: 170, render: (v: string, r) => <Typography.Link className="ds-mono" onClick={() => onDetail(r)}>{v}</Typography.Link> },
    { title: '商品', dataIndex: 'product', ellipsis: true },
    {
      title: '买家',
      dataIndex: 'buyer',
      width: 150,
      render: (v: string, r) => (
        <Flex align="center" gap="small">
          <Avatar size={28} style={{ flex: 'none' }}>{v.slice(0, 1)}</Avatar>
          <Flex vertical style={{ lineHeight: 1.4 }}>
            <span>{v}</span>
            <Typography.Text type="secondary" style={{ fontSize: 'var(--ant-font-size-sm)' }}>{r.phone}</Typography.Text>
          </Flex>
        </Flex>
      ),
    },
    { title: '数量', dataIndex: 'qty', width: 70, align: 'right', render: (v: number) => <span className="ds-num">{v}</span> },
    { title: '实付金额', dataIndex: 'amount', width: 120, align: 'right', sorter: (a, b) => a.amount - b.amount, render: (v: number) => <span className="ds-num">{formatMoney(v)}</span> },
    { title: '渠道', dataIndex: 'channel', width: 100 },
    { title: '状态', dataIndex: 'status', width: 100, render: (s: OrderStatus) => ORDER_STATUS.render(s) },
    { title: '下单时间', dataIndex: 'createdAt', width: 150, sorter: (a, b) => a.createdAt.localeCompare(b.createdAt), render: (v: string) => <span className="ds-num">{formatDateTime(v)}</span> },
    {
      title: '操作',
      width: 130,
      fixed: 'right',
      render: (_, r) => (
        <Space size={0}>
          <Button type="link" size="small" onClick={() => onDetail(r)}>详情</Button>
          {r.status === 'pending' && <Button type="link" size="small" onClick={() => onShip(r)}>发货</Button>}
          <Dropdown menu={{ items: [{ key: 'note', label: '添加备注' }, { key: 'print', label: '打印面单' }, { type: 'divider' }, { key: 'close', label: '关闭订单', danger: true }] }}>
            <Button type="text" size="small" aria-label={`订单 ${r.id} 更多操作`} icon={<Ellipsis aria-hidden />} />
          </Dropdown>
        </Space>
      ),
    },
  ];
}

function OrderDetail({ order }: { order: Order }) {
  const { token } = theme.useToken();
  return (
    <Flex vertical gap={token.marginLG}>
            <Steps
              size="small"
              current={order.status === 'pending' ? 1 : order.status === 'shipped' ? 2 : 3}
              items={[{ title: '下单' }, { title: '付款' }, { title: '发货' }, { title: '完成' }]}
            />
            <Descriptions
              title="订单信息"
              column={2}
              bordered
              size="small"
              items={[
                { key: 'id', label: '订单号', children: order.id },
                { key: 'status', label: '状态', children: ORDER_STATUS.render(order.status) },
                { key: 'product', label: '商品', span: 2, children: `${order.product} × ${order.qty}` },
                { key: 'amount', label: '实付金额', children: <span className="ds-num">{formatMoney(order.amount)}</span> },
                { key: 'channel', label: '渠道', children: order.channel },
                { key: 'buyer', label: '买家', children: order.buyer },
                { key: 'phone', label: '手机号', children: order.phone },
                { key: 'addr', label: '收货地址', span: 2, children: '浙江省杭州市西湖区文三路 398 号' },
                { key: 'time', label: '下单时间', span: 2, children: formatDateTime(order.createdAt) },
              ]}
            />
          </Flex>
  );
}

export default function OrderList() {
  const { token } = theme.useToken();
  const { message } = App.useApp();
  const confirmDanger = useConfirmDanger();
  const [form] = Form.useForm<Filters>();
  const [filters, setFilters] = useState<Filters>({});
  const [tab, setTab] = useState('all');
  const [selected, setSelected] = useState<React.Key[]>([]);
  const [detail, setDetail] = useState<Order | null>(null);
  const forced = previewState();
  const rows = useMemo(() => applyFilters(ORDERS, filters, tab), [filters, tab]);

  const closeSelected = async () => {
    const ok = await confirmDanger({
      title: `关闭选中的 ${selected.length} 笔订单？`,
      content: '关闭后买家无法继续付款，订单不可恢复。已付款订单请走退款流程。',
      okText: '关闭订单',
    });
    if (ok) {
      message.success(`${selected.length} 笔订单已关闭`);
      setSelected([]);
    }
  };

  const columns = orderColumns(setDetail, (r) => message.success(`订单 ${r.id} 已发货`));

  const tabs = [
    { key: 'all', label: '全部' },
    ...(['pending', 'shipped', 'refunding', 'done'] as OrderStatus[]).map((s) => ({
      key: s,
      label: (
        <Flex align="center" gap={token.marginXS}>
          {ORDER_STATUS.text(s)}
          <Badge count={ORDERS.filter((d) => d.status === s).length} showZero color={s === tab ? token.colorPrimary : token.colorFillSecondary} style={{ color: s === tab ? token.colorTextLightSolid : token.colorTextSecondary, boxShadow: 'none' }} />
        </Flex>
      ),
    })),
  ];

  const body =
    forced && forced !== 'empty' ? (
      <StateView kind={forced} rows={8} onRetry={() => message.info('正在重新加载')} />
    ) : (
      <Table<Order>
        rowKey="id"
        size="medium"
        columns={columns}
        dataSource={forced === 'empty' ? [] : rows}
        scroll={{ x: 1100 }}
        rowSelection={{ selectedRowKeys: selected, onChange: setSelected }}
        pagination={{ pageSize: 10, showTotal: (t) => `共 ${t} 条` }}
        locale={{ emptyText: <StateView kind="empty" searching title="没有符合条件的订单" description="换个关键词或放宽时间范围试试" action={<Button onClick={() => { form.resetFields(); setFilters({}); }}>清空筛选</Button>} /> }}
      />
    );

  return (
    <>
      <PageHeader
        title="订单管理"
        description={`共 ${ORDERS.length} 笔订单，其中 ${ORDERS.filter((o) => o.status === 'pending').length} 笔待发货`}
        extra={
          <>
            <Button icon={<Download aria-hidden />}>导出</Button>
            <Button type="primary" icon={<Plus aria-hidden />}>手工建单</Button>
          </>
        }
      />
      <FilterBar<Filters> form={form} onSearch={setFilters}>
        <Form.Item name="keyword" label="订单号 / 买家">
          <Input prefix={<Search aria-hidden />} placeholder="订单号或买家姓名" />
        </Form.Item>
        <Form.Item name="range" label="下单时间">
          <DatePicker.RangePicker style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item name="channels" label="渠道">
          <Select mode="multiple" placeholder="全部渠道" options={CHANNELS.map((v) => ({ value: v, label: v }))} />
        </Form.Item>
        <Form.Item name="status" label="订单状态">
          <Select placeholder="全部状态" options={ORDER_STATUS.options} />
        </Form.Item>
      </FilterBar>

      <Card styles={{ body: { paddingBlockStart: token.paddingXXS } }}>
        <Tabs activeKey={tab} onChange={setTab} items={tabs} />
        {selected.length > 0 && (
          <Flex align="center" gap={token.marginSM} style={{ marginBottom: token.marginSM }} role="region" aria-label="批量操作">
            <Typography.Text>已选 {selected.length} 项</Typography.Text>
            <Button size="small">批量发货</Button>
            <Button size="small" danger onClick={closeSelected}>批量关闭</Button>
            <Typography.Link onClick={() => setSelected([])}>取消选择</Typography.Link>
          </Flex>
        )}
        {body}
      </Card>

      <DetailDrawer
        open={!!detail}
        title={detail ? `订单 ${detail.id}` : ''}
        onClose={() => setDetail(null)}
        extra={detail?.status === 'pending' ? <Button type="primary">发货</Button> : undefined}
      >
        {detail && <OrderDetail order={detail} />}
      </DetailDrawer>
    </>
  );
}
