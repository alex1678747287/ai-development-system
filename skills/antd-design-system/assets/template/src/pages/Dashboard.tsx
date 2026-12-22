/**
 * 经营看板（构图示范）：一个主数字 + 主趋势图占视觉重心，次要指标带迷你趋势线排在右侧，
 * 下方按“排行 / 构成 / 待处理”分区。每个区块只回答一个问题。
 */
import { Button, Card, Col, Flex, Progress, Row, Segmented, Timeline, Typography, theme } from 'antd';
import { AlertTriangle, ChevronRight, Download, FileCheck2, PackageMinus } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { BarList, MetricCard, PageHeader, SegmentedBar, StatusTag, TrendChart } from '../components/index.ts';
import { formatCompact, formatDateTime, formatMoney, formatNumber, useExpression } from '../design/index.ts';
import { CHANNEL_MIX, SALES_DELTA, SALES_TOTAL, SALES_TREND, SIDE_METRICS, TOP_PRODUCTS } from './data.ts';

const TODOS: { text: string; count: number; tone: 'error' | 'warning' | 'success'; icon: LucideIcon }[] = [
  { text: '售后申请待处理', count: 12, tone: 'error', icon: AlertTriangle },
  { text: '商品库存低于预警值', count: 3, tone: 'warning', icon: PackageMinus },
  { text: '本周对账单已生成', count: 1, tone: 'success', icon: FileCheck2 },
];

const GOALS = [
  { name: '成交金额', percent: 78, text: '78%' },
  { name: '新客数', percent: 54, text: '54%' },
  { name: '投放 ROI', percent: 87, text: '2.60 / 3.00' },
];

function SalesHero() {
  return (
    <Card style={{ height: '100%' }}>
      <MetricCard bare variant="hero" title="成交金额" value={SALES_TOTAL} kind="money" delta={SALES_DELTA} comparisonLabel="较上一个 30 天" hint="已支付订单金额，不含退款">
        <TrendChart
          label="近 30 天每日成交金额，本期与上期对比"
          data={SALES_TREND}
          xKey="date"
          series={[{ key: 'current', name: '本期' }, { key: 'previous', name: '上期', muted: true }]}
          format={(v) => formatMoney(v)}
          axisFormat={(v) => formatCompact(v)}
          height={248}
        />
      </MetricCard>
    </Card>
  );
}

function TodoList() {
  const { token } = theme.useToken();
  const tint = { error: token.colorErrorBg, warning: token.colorWarningBg, success: token.colorSuccessBg };
  const ink = { error: token.colorErrorText, warning: token.colorWarningText, success: token.colorSuccessText };
  return (
    <Flex vertical gap={token.marginXXS}>
      {TODOS.map(({ text, count, tone, icon: Icon }) => (
        <button
          key={text}
          type="button"
          className="ds-row-button"
          style={{ display: 'flex', alignItems: 'center', gap: token.marginSM, padding: token.paddingXS, border: 0, borderRadius: token.borderRadius, color: token.colorText, textAlign: 'start', cursor: 'pointer' }}
        >
          <span style={{ display: 'grid', placeItems: 'center', width: 32, height: 32, borderRadius: token.borderRadius, background: tint[tone], color: ink[tone], flex: 'none' }}>
            <Icon aria-hidden size={16} />
          </span>
          <span style={{ flex: 1 }}>
            <span className="ds-num" style={{ fontWeight: token.fontWeightStrong }}>{count}</span> {tone === 'success' ? '份' : '项'}{text}
          </span>
          <StatusTag tone={tone} variant="tag">{tone === 'error' ? '紧急' : tone === 'warning' ? '提醒' : '完成'}</StatusTag>
          <ChevronRight aria-hidden color={token.colorTextTertiary} />
        </button>
      ))}
    </Flex>
  );
}

function Goals() {
  const { token } = theme.useToken();
  return (
    <Flex vertical gap={token.marginMD}>
      {GOALS.map((g) => (
        <div key={g.name}>
          <Flex justify="space-between">
            <Typography.Text>{g.name}</Typography.Text>
            <Typography.Text className="ds-num" type="secondary">{g.text}</Typography.Text>
          </Flex>
          <Progress percent={g.percent} showInfo={false} size="small" aria-label={`${g.name}完成度`} />
        </div>
      ))}
    </Flex>
  );
}

export default function Dashboard() {
  const x = useExpression();
  const g = x.gap;
  return (
    <>
      <PageHeader
        title="经营看板"
        description={`数据更新于 ${formatDateTime('2026-12-10T14:30:00')}`}
        extra={
          <>
            <Segmented options={['今日', '近 7 天', '近 30 天']} defaultValue="近 30 天" aria-label="统计周期" />
            <Button icon={<Download aria-hidden />}>导出报表</Button>
          </>
        }
      />
      <Flex vertical gap={g}>
        <Row gutter={[g, g]}>
          <Col xs={24} xl={16}>
            <SalesHero />
          </Col>
          <Col xs={24} xl={8}>
            <Flex vertical gap={g} style={{ height: '100%' }}>
              {SIDE_METRICS.map((m) => (
                <div key={m.title} style={{ flex: 1 }}>
                  <MetricCard title={m.title} value={m.value} kind={m.kind} delta={m.delta} goodWhen={m.goodWhen} trend={[...m.trend]} />
                </div>
              ))}
            </Flex>
          </Col>
        </Row>
        <Row gutter={[g, g]}>
          <Col xs={24} xl={14}>
            <Card title="热销商品" extra={<Typography.Link>查看全部</Typography.Link>} style={{ height: '100%' }}>
              <BarList
                format={(v) => formatMoney(v, { digits: 0 })}
                items={TOP_PRODUCTS.map((p) => ({
                  key: p.key,
                  label: p.name,
                  meta: `${p.sku} · 销量 ${formatNumber(p.sales)}`,
                  value: p.amount,
                  extra: p.stock === 0 ? <StatusTag tone="error" variant="tag">已售罄</StatusTag> : p.stock < 100 ? <StatusTag tone="warning" variant="tag">库存 {p.stock}</StatusTag> : undefined,
                }))}
              />
            </Card>
          </Col>
          <Col xs={24} xl={10}>
            <Flex vertical gap={g} style={{ height: '100%' }}>
              <Card title="渠道构成" extra={<Typography.Text type="secondary">按成交金额</Typography.Text>}>
                <SegmentedBar label="各渠道成交金额占比" segments={CHANNEL_MIX} format={(v) => formatCompact(v, { money: true })} />
              </Card>
              <Card title="本月目标" style={{ flex: 1 }}>
                <Goals />
              </Card>
            </Flex>
          </Col>
        </Row>
        <Row gutter={[g, g]}>
          <Col xs={24} xl={12}>
            <Card title="待处理" style={{ height: '100%' }}>
              <TodoList />
            </Card>
          </Col>
          <Col xs={24} xl={12}>
            <Card title="最近动态" style={{ height: '100%' }}>
              <Timeline
                items={[
                  { color: 'green', content: '14:22 订单 DD20261210-8812 已发货' },
                  { color: 'blue', content: `13:05 “冬季羽绒服-拉新”预算调整为 ${formatMoney(8000, { digits: 0 })}` },
                  { color: 'red', content: '11:40 “羊毛混纺围巾 礼盒装”售罄，已自动下架' },
                  { color: 'gray', content: '09:00 每日经营日报已生成' },
                ]}
              />
            </Card>
          </Col>
        </Row>
      </Flex>
    </>
  );
}
