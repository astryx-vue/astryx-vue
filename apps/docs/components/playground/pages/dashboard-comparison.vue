<script setup lang="ts">
import type { TableColumn } from '@astryx-vue/core'
import {
  Badge,
  Button,
  Card,
  Divider,
  Grid,
  Heading,
  HStack,
  Icon,
  Layout,
  LayoutContent,
  LayoutHeader,
  pixel,
  proportional,
  ProgressBar,
  Selector,
  Table,
  Text,
  useToast,
  VStack,
} from '@astryx-vue/core'
import { computed, defineComponent, h, onBeforeUnmount, onMounted, reactive, ref } from 'vue'

// ── 数据 ──────────────────────────────────────────────────────────────────────

const COLORS = {
  blue: 'var(--astryx-color-data-categorical-blue, #0171E3)',
  green: 'var(--astryx-color-data-categorical-green, #0B991F)',
  orange: 'var(--astryx-color-data-categorical-orange, #EB6E00)',
  purple: 'var(--astryx-color-data-categorical-purple, #6B1EFD)',
  teal: 'var(--astryx-color-data-categorical-teal, #08A3A3)',
  neutral: 'var(--astryx-color-data-neutral, #8494A3)',
}

const TREND_DAYS = 90

/** 稳定的伪随机，保证每次渲染的曲线一样。 */
function noise(i: number, seed: number) {
  const x = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453
  return x - Math.floor(x)
}

/** 迷你走势：基线 + 周节律 + 随机游走 + 抖动，偶尔来一个尖峰。 */
function spark(seed: number, trend: number) {
  const out: number[] = []
  let drift = 0
  for (let i = 0; i < TREND_DAYS; i++) {
    const base = 50 + (trend * i * 24) / TREND_DAYS
    const weekly = Math.sin((i * Math.PI * 2) / 7 + seed) * 2.5
    drift = drift * 0.72 + (noise(i, seed) - 0.5) * 7
    const jitter = (noise(i, seed + 17) - 0.5) * 8
    const burst = noise(i, seed + 91) > 0.9 ? (noise(i, seed + 43) - 0.4) * 20 : 0
    out.push(Math.round(base + weekly + drift + jitter + burst))
  }
  return out
}

interface Metric {
  key: string
  label: string
  value: string
  higherIsBetter: boolean
  deltas: { dd: number, ww: number, mm: number, yy: number }
  spark: number[]
}

const OVERVIEW_METRICS: Metric[] = [
  { key: 'active-users', label: 'Active users', value: '1.28M', higherIsBetter: true, deltas: { dd: 0.4, ww: 2.1, mm: 6.4, yy: 18.2 }, spark: spark(1, 1.1) },
  { key: 'new-users', label: 'New users', value: '184.2K', higherIsBetter: true, deltas: { dd: 1.2, ww: 3.8, mm: 9.1, yy: 24.6 }, spark: spark(2, 1.4) },
  { key: 'sessions', label: 'Sessions', value: '4.62M', higherIsBetter: true, deltas: { dd: 0.2, ww: 1.4, mm: 5.2, yy: 15.9 }, spark: spark(3, 0.9) },
  { key: 'avg-session', label: 'Avg. session', value: '6m 42s', higherIsBetter: true, deltas: { dd: -0.3, ww: 0.8, mm: 2.1, yy: -4.3 }, spark: spark(4, 0.3) },
  { key: 'pages-session', label: 'Pages / session', value: '5.3', higherIsBetter: true, deltas: { dd: 0.1, ww: -0.6, mm: 1.2, yy: 3.7 }, spark: spark(5, 0.4) },
  { key: 'bounce', label: 'Bounce rate', value: '38.6%', higherIsBetter: false, deltas: { dd: -0.2, ww: -1.1, mm: -2.4, yy: -6.8 }, spark: spark(6, -0.5) },
  { key: 'dau-mau', label: 'DAU / MAU', value: '52.1%', higherIsBetter: true, deltas: { dd: 0.3, ww: 1, mm: 3.2, yy: 8.4 }, spark: spark(7, 0.7) },
  { key: 'conversion', label: 'Conversion rate', value: '3.84%', higherIsBetter: true, deltas: { dd: -0.1, ww: 0.9, mm: 2.6, yy: 11.2 }, spark: spark(8, 0.6) },
  { key: 'activation', label: 'Activation rate', value: '61.4%', higherIsBetter: true, deltas: { dd: 0.2, ww: 1.3, mm: 4.1, yy: 12.7 }, spark: spark(9, 0.8) },
  { key: 'retention-30', label: '30-day retention', value: '27.4%', higherIsBetter: true, deltas: { dd: 0.1, ww: -0.4, mm: 1.8, yy: 5.3 }, spark: spark(10, -0.3) },
  { key: 'churn', label: 'Churn rate', value: '4.7%', higherIsBetter: false, deltas: { dd: -0.1, ww: -0.5, mm: -1.3, yy: -3.9 }, spark: spark(11, -0.6) },
  { key: 'load-time', label: 'Avg. load time', value: '1.4s', higherIsBetter: false, deltas: { dd: 0.2, ww: 0.6, mm: -2.2, yy: -8.1 }, spark: spark(12, 0.35) },
]

/** 活跃用户趋势：周末流量从桌面端挪到移动端，每天各自抖动，偶尔尖峰。 */
const ACTIVE_TREND = Array.from({ length: TREND_DAYS }, (_, i) => {
  const weekend = i % 7 === 5 || i % 7 === 6
  const spike = noise(i, 61) > 0.88 ? 1 : 0
  return {
    label: `Day ${i + 1}`,
    desktop: Math.round(520 + (i * 90) / TREND_DAYS + (weekend ? -110 : 20) + (noise(i, 11) - 0.5) * 80),
    mobile: Math.round(680 + (i * 150) / TREND_DAYS + (weekend ? 85 : -15) + (noise(i, 23) - 0.5) * 125 + spike * 130),
    tablet: Math.round(140 + (weekend ? 24 : -5) + (noise(i, 37) - 0.5) * 40 + spike * 18),
  }
})

const ACTIVE_SERIES = [
  { key: 'mobile', label: 'Mobile', color: COLORS.blue, hasFill: true },
  { key: 'desktop', label: 'Desktop', color: COLORS.teal, hasFill: true },
  { key: 'tablet', label: 'Tablet', color: COLORS.orange, hasFill: false },
] as const

/** 和原版一样高 280；`width` 跟着 svg 的实际宽度走，viewBox 和像素一比一，图表撑满卡片。 */
const CHART = reactive({ width: 720, height: 280, left: 40, right: 12, top: 5, bottom: 35 })
const chartEl = ref<SVGSVGElement | null>(null)
let chartObserver: ResizeObserver | null = null
onMounted(() => {
  if (!chartEl.value || typeof ResizeObserver === 'undefined')
    return
  chartObserver = new ResizeObserver(([entry]) => {
    if (entry && entry.contentRect.width > 0)
      CHART.width = entry.contentRect.width
  })
  chartObserver.observe(chartEl.value)
})
onBeforeUnmount(() => chartObserver?.disconnect())
const CHART_Y_MAX = 1200

function chartX(i: number) {
  return CHART.left + (i / (TREND_DAYS - 1)) * (CHART.width - CHART.left - CHART.right)
}

function chartY(value: number) {
  const inner = CHART.height - CHART.top - CHART.bottom
  return CHART.top + (1 - value / CHART_Y_MAX) * inner
}

function linePath(pick: (row: typeof ACTIVE_TREND[number]) => number) {
  return ACTIVE_TREND.map((row, i) => `${i === 0 ? 'M' : 'L'}${chartX(i).toFixed(1)},${chartY(pick(row)).toFixed(1)}`).join(' ')
}

function areaPath(pick: (row: typeof ACTIVE_TREND[number]) => number) {
  const baseline = chartY(0).toFixed(1)
  const last = ACTIVE_TREND.length - 1
  return `${linePath(pick)} L${chartX(last).toFixed(1)},${baseline} L${chartX(0).toFixed(1)},${baseline} Z`
}

const Y_TICKS = [0, 300, 600, 900, 1200]
/** 和原版一样，4 个刻度平均分布在 90 天里。 */
const X_TICKS = [0, 1, 2, 3].map(i => Math.round((i * (TREND_DAYS - 1)) / 3))

const AGE_DATA = [
  { label: '18–24', value: 26, color: COLORS.blue },
  { label: '25–34', value: 34, color: COLORS.teal },
  { label: '35–44', value: 21, color: COLORS.green },
  { label: '45–54', value: 12, color: COLORS.orange },
  { label: '55+', value: 7, color: COLORS.neutral },
]

const GENDER_DATA = [
  { label: 'Female', value: 48, color: COLORS.purple },
  { label: 'Male', value: 46, color: COLORS.blue },
  { label: 'Other / undisclosed', value: 6, color: COLORS.neutral },
]

const DEVICE_DATA = [
  { label: 'Mobile', value: 58, color: COLORS.blue },
  { label: 'Desktop', value: 34, color: COLORS.teal },
  { label: 'Tablet', value: 8, color: COLORS.orange },
]

interface AcqRow extends Record<string, unknown> {
  id: string
  channel: string
  users: number
  share: number
  delta: number
}

const ACQUISITION: AcqRow[] = [
  { id: 'a1', channel: 'Organic search', users: 486_200, share: 38, delta: 4.2 },
  { id: 'a2', channel: 'Direct', users: 295_400, share: 23, delta: 1.1 },
  { id: 'a3', channel: 'Social', users: 217_800, share: 17, delta: 8.6 },
  { id: 'a4', channel: 'Referral', users: 141_900, share: 11, delta: -2.3 },
  { id: 'a5', channel: 'Email', users: 89_200, share: 7, delta: 3.4 },
  { id: 'a6', channel: 'Paid ads', users: 51_300, share: 4, delta: -1.8 },
]

const ACQ_MAX = Math.max(...ACQUISITION.map(a => a.users))

const RANGE_OPTIONS = [
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 90 days' },
]
const SEGMENT_OPTIONS = [
  { value: 'all', label: 'All users' },
  { value: 'new', label: 'New users' },
  { value: 'returning', label: 'Returning users' },
]
const DEVICE_OPTIONS = [
  { value: 'all', label: 'All devices' },
  { value: 'mobile', label: 'Mobile' },
  { value: 'desktop', label: 'Desktop' },
  { value: 'tablet', label: 'Tablet' },
]

// ── 状态 ──────────────────────────────────────────────────────────────────────

const showToast = useToast()

const range = ref('90d')
const segment = ref('all')
const device = ref('all')

function labelFor(options: { value: string, label: string }[], value: string) {
  return options.find(option => option.value === value)?.label ?? ''
}

const summary = computed(() =>
  [labelFor(SEGMENT_OPTIONS, segment.value), labelFor(DEVICE_OPTIONS, device.value), labelFor(RANGE_OPTIONS, range.value)].join(' · '),
)

// ── 表格列 ────────────────────────────────────────────────────────────────────

function formatNumber(n: number) {
  return n.toLocaleString('en-US')
}

function deltaVariant(value: number) {
  return value === 0 ? 'neutral' : value > 0 ? 'green' : 'red'
}

function deltaLabel(value: number) {
  return `${value > 0 ? '+' : ''}${value.toFixed(1)}%`
}

const acquisitionColumns: TableColumn<AcqRow>[] = [
  {
    key: 'channel',
    header: 'Channel',
    width: pixel(160),
    renderCell: row => h(Text, { type: 'body', weight: 'semibold' }, () => row.channel),
  },
  {
    key: 'users',
    header: 'Users',
    width: proportional(1),
    renderCell: row => h(VStack, { gap: 1 }, () => [
      h(ProgressBar, { value: row.users, max: ACQ_MAX, label: `${row.channel} users`, isLabelHidden: true }),
      h(Text, { type: 'supporting', color: 'secondary', hasTabularNumbers: true }, () => formatNumber(row.users)),
    ]),
  },
  {
    key: 'share',
    header: 'Share',
    width: pixel(90),
    renderCell: row => h(Text, { type: 'body', hasTabularNumbers: true }, () => `${row.share}%`),
  },
  {
    key: 'delta',
    header: 'w/w',
    width: pixel(100),
    renderCell: row => h(Badge, { variant: deltaVariant(row.delta), label: deltaLabel(row.delta) }),
  },
]

const BREAKDOWNS = [
  { title: 'Age', data: AGE_DATA },
  { title: 'Gender', data: GENDER_DATA },
  { title: 'Device', data: DEVICE_DATA },
]

/** 迷你折线：高 48，上留 4；纵轴从 0 起、上界取整到下一个整百（和原版的图表默认一致）；宽度量真实像素。 */
const SPARK = { h: 48, top: 4 }
const sparkWidth = ref(392)
let sparkObserver: ResizeObserver | null = null

function bindSpark(element: unknown): void {
  sparkObserver?.disconnect()
  sparkObserver = null
  if (!(element instanceof SVGSVGElement) || typeof ResizeObserver === 'undefined')
    return
  sparkObserver = new ResizeObserver(([entry]) => {
    if (entry && entry.contentRect.width > 0)
      sparkWidth.value = entry.contentRect.width
  })
  sparkObserver.observe(element)
}
onBeforeUnmount(() => sparkObserver?.disconnect())

function sparkPath(data: number[]) {
  const top = Math.ceil(Math.max(...data) / 100) * 100
  const inner = SPARK.h - SPARK.top
  return data.map((value, i) => {
    const x = (i / (data.length - 1)) * sparkWidth.value
    const y = SPARK.top + inner * (1 - value / top)
    return `${i === 0 ? 'M' : 'L'}${x.toFixed(3)},${y.toFixed(3)}`
  }).join('')
}

/**
 * 四个周期变化值之一。数值和后面的空格、标签各是一个独立文本节点（和原版的 `{value}{' '}<Text>` 一致），
 * 所以数值后面的空格不算进数值的排版宽度。
 */
const DeltaValue = defineComponent({
  props: { label: { type: String, required: true }, value: { type: Number, required: true } },
  setup(props) {
    return () => {
      const sign = props.value > 0 ? '+' : ''
      const text = props.value === 0 ? '—' : `${sign}${props.value.toFixed(1)}%`
      return h(Text, { type: 'body', weight: 'bold', color: 'primary', hasTabularNumbers: true }, () => [
        text,
        ' ',
        h(Text, { type: 'body', weight: 'normal', color: 'secondary' }, () => props.label),
      ])
    }
  },
})

function deltaColor(metric: Metric) {
  const trendUp = metric.deltas.ww >= 0
  const favorable = metric.higherIsBetter ? trendUp : !trendUp
  return favorable ? COLORS.green : COLORS.orange
}

function directionColor(metric: Metric) {
  const trendUp = metric.deltas.ww >= 0
  const favorable = metric.higherIsBetter ? trendUp : !trendUp
  return favorable ? 'success' : 'error'
}
</script>

<template>
  <Layout height="fill" :content-width="1440">
    <template #header>
      <LayoutHeader has-divider>
        <HStack :gap="3" align="center" justify="between" wrap="wrap">
          <VStack :gap="0">
            <Heading :level="1">
              Data Dashboard
            </Heading>
            <Text type="supporting" color="secondary">
              User analytics overview · {{ summary }}
            </Text>
          </VStack>
          <HStack :gap="1" wrap="wrap">
            <Selector v-model="range" label="Date range" is-label-hidden :options="RANGE_OPTIONS" />
            <Selector v-model="segment" label="Segment" is-label-hidden :options="SEGMENT_OPTIONS" />
            <Selector v-model="device" label="Device" is-label-hidden :options="DEVICE_OPTIONS" />
            <!-- 演示：换成真正执行导出的调用 -->
            <Button label="Export" variant="secondary" @click="showToast({ body: 'Demo: this dashboard would export here', uniqueID: 'export-dashboard' })">
              <template #icon>
                <Icon name="heroicons:arrow-down-tray" size="sm" />
              </template>
            </Button>
          </HStack>
        </HStack>
      </LayoutHeader>
    </template>

    <LayoutContent role="main" :padding="6">
      <VStack :gap="10">
        <VStack :gap="6">
          <HStack :gap="3" align="center" justify="between" wrap="wrap">
            <HStack :gap="3" align="center">
              <span class="section-tile">
                <Icon name="heroicons:users" size="sm" color="secondary" />
              </span>
              <Heading :level="2">
                Key metrics
              </Heading>
            </HStack>
            <Text type="supporting" color="secondary">
              Change vs. prior day, week, month, and year
            </Text>
          </HStack>
          <Grid :columns="{ minWidth: 240, max: 4, repeat: 'fit' }" :gap="3" class="metrics-grid">
            <Card v-for="(metric, index) in OVERVIEW_METRICS" :key="metric.key" :padding="4">
              <VStack :gap="4">
                <VStack :gap="1">
                  <Text type="label" color="secondary">
                    {{ metric.label }}
                  </Text>
                  <HStack :gap="2" align="center">
                    <Heading :level="1" :accessibility-level="3">
                      {{ metric.value }}
                    </Heading>
                    <Icon
                      :icon="metric.deltas.ww >= 0 ? 'arrowUp' : 'arrowDown'"
                      size="sm"
                      :color="directionColor(metric)"
                    />
                  </HStack>
                </VStack>
                <svg :ref="index === 0 ? bindSpark : undefined" class="spark" :viewBox="`0 0 ${sparkWidth} ${SPARK.h}`" aria-hidden="true">
                  <path
                    :d="sparkPath(metric.spark)"
                    fill="none"
                    :stroke="deltaColor(metric)"
                    stroke-width="1.25"
                  />
                </svg>
                <Grid :columns="2" :gap="2">
                  <DeltaValue label="d/d" :value="metric.deltas.dd" />
                  <DeltaValue label="w/w" :value="metric.deltas.ww" />
                  <DeltaValue label="m/m" :value="metric.deltas.mm" />
                  <DeltaValue label="y/y" :value="metric.deltas.yy" />
                </Grid>
              </VStack>
            </Card>
          </Grid>
        </VStack>

        <VStack :gap="6">
          <HStack :gap="3" align="center" justify="between" wrap="wrap">
            <HStack :gap="3" align="center">
              <span class="section-tile">
                <Icon name="heroicons:cursor-arrow-rays" size="sm" color="secondary" />
              </span>
              <Heading :level="2">
                Devices
              </Heading>
            </HStack>
            <Text type="supporting" color="secondary">
              Daily active users (thousands)
            </Text>
          </HStack>
          <Card :padding="6">
            <VStack :gap="6">
              <Text type="label">
                Daily active users by device type
              </Text>
              <VStack :gap="3">
                <svg ref="chartEl" class="trend-chart" :viewBox="`0 0 ${CHART.width} ${CHART.height}`" role="img" aria-label="Daily active users by device type">
                  <defs>
                    <linearGradient id="au-mobile" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" :stop-color="COLORS.blue" stop-opacity="0.3" />
                      <stop offset="95%" :stop-color="COLORS.blue" stop-opacity="0.04" />
                    </linearGradient>
                    <linearGradient id="au-desktop" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" :stop-color="COLORS.teal" stop-opacity="0.3" />
                      <stop offset="95%" :stop-color="COLORS.teal" stop-opacity="0.04" />
                    </linearGradient>
                  </defs>

                  <line
                    v-for="tick in Y_TICKS"
                    :key="`grid-${tick}`"
                    :x1="CHART.left"
                    :x2="CHART.width - CHART.right"
                    :y1="chartY(tick)"
                    :y2="chartY(tick)"
                    class="chart-grid"
                  />
                  <text
                    v-for="tick in Y_TICKS"
                    :key="`y-${tick}`"
                    :x="CHART.left - 8"
                    :y="Math.max(chartY(tick), 9)"
                    text-anchor="end"
                    dominant-baseline="central"
                    class="chart-tick"
                  >
                    {{ tick }}K
                  </text>
                  <text
                    v-for="tick in X_TICKS"
                    :key="`x-${tick}`"
                    :x="Math.min(chartX(tick), CHART.width - CHART.right - 20)"
                    :y="CHART.height - CHART.bottom + 13"
                    text-anchor="middle"
                    dominant-baseline="central"
                    class="chart-tick"
                  >
                    {{ ACTIVE_TREND[tick].label }}
                  </text>

                  <path :d="areaPath(row => row.mobile)" fill="url(#au-mobile)" />
                  <path :d="linePath(row => row.mobile)" fill="none" :stroke="COLORS.blue" stroke-width="1.5" />
                  <path :d="areaPath(row => row.desktop)" fill="url(#au-desktop)" />
                  <path :d="linePath(row => row.desktop)" fill="none" :stroke="COLORS.teal" stroke-width="1.5" />
                  <path :d="linePath(row => row.tablet)" fill="none" :stroke="COLORS.orange" stroke-width="1.5" />
                </svg>
                <HStack :gap="5" align="center" wrap="wrap">
                  <HStack v-for="series in ACTIVE_SERIES" :key="series.key" :gap="2" align="center">
                    <Icon name="stop" size="xsm" color="inherit" :style="{ color: series.color }" />
                    <Text type="supporting" color="secondary">
                      {{ series.label }}
                    </Text>
                  </HStack>
                </HStack>
              </VStack>
            </VStack>
          </Card>
        </VStack>

        <Divider />

        <VStack :gap="6">
          <HStack :gap="3" align="center" justify="between" wrap="wrap">
            <HStack :gap="3" align="center">
              <span class="section-tile">
                <Icon name="heroicons:users" size="sm" color="secondary" />
              </span>
              <Heading :level="2">
                Audience demographics
              </Heading>
            </HStack>
            <Text type="supporting" color="secondary">
              Share of active users
            </Text>
          </HStack>
          <Grid :columns="{ minWidth: 320, max: 3, repeat: 'fit' }" :gap="4">
            <Card v-for="breakdown in BREAKDOWNS" :key="breakdown.title" :padding="3">
              <VStack :gap="4">
                <Heading :level="4" :accessibility-level="3">
                  {{ breakdown.title }}
                </Heading>
                <HStack class="breakdown-bar">
                  <div
                    v-for="seg in breakdown.data"
                    :key="seg.label"
                    class="breakdown-bar__seg"
                    :style="{ width: `${seg.value}%`, background: seg.color }"
                  />
                </HStack>
                <VStack :gap="2">
                  <HStack v-for="seg in breakdown.data" :key="seg.label" justify="between" align="center">
                    <HStack :gap="2" align="center">
                      <Icon name="stop" size="xsm" color="inherit" :style="{ color: seg.color }" />
                      <Text type="supporting" color="secondary">
                        {{ seg.label }}
                      </Text>
                    </HStack>
                    <Text type="supporting" weight="semibold" has-tabular-numbers>
                      {{ seg.value }}%
                    </Text>
                  </HStack>
                </VStack>
              </VStack>
            </Card>
          </Grid>
        </VStack>

        <VStack :gap="6">
          <HStack :gap="3" align="center" justify="between" wrap="wrap">
            <Heading :level="2">
              Acquisition channels
            </Heading>
            <Text type="supporting" color="secondary">
              How users find the product
            </Text>
          </HStack>
          <Card>
            <Table :data="ACQUISITION" :columns="acquisitionColumns" id-key="id" density="balanced" dividers="rows" has-hover />
          </Card>
        </VStack>
      </VStack>
    </LayoutContent>
  </Layout>
</template>

<style scoped>
.metrics-grid {
  align-items: stretch;
}
/* 和原版一样：视口宽于 900px 时卡片最窄 320px，窄屏沿用 columns 的 240px。 */
@media (min-width: 900px) {
  .metrics-grid {
    grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  }
}
.section-tile {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: var(--astryx-radius-element);
  background: var(--astryx-color-background-muted);
}
.spark { width: 100%; height: 48px; display: block; }
.trend-chart { width: 100%; height: 280px; display: block; overflow: visible; }
.chart-grid { stroke: var(--astryx-color-border, rgb(5 54 89 / 10%)); stroke-width: 1; }
.chart-tick { fill: var(--astryx-color-text-secondary, #445564); font-size: 12px; }
.breakdown-bar { display: flex; width: 100%; height: 24px; border-radius: 4px; overflow: hidden; }
.breakdown-bar__seg { height: 100%; }
</style>
