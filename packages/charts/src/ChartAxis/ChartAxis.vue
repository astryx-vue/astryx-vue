<script setup lang="ts">
import type { ScaleBand, ScaleLinear, ScaleTime } from 'd3-scale'
import type { CategoryLabelInput, CategoryLabelPlan, LabelMetrics, PlannedLabel } from './categoryLabelFit.js'
import type { ChartAxisProps } from './types.js'
import { characterCount, truncateCharacters, useLocale } from '@astryx-vue/core'
import { observeResize } from '@astryx-vue/core/internal/touch'
import { computed, inject, onMounted, onScopeDispose, shallowRef, useId, watch } from 'vue'
import { useChart } from '../context.js'
import { isBandScale } from '../utils.js'
import { defaultValueText } from '../valueText.js'
import {
  categoryLabelDirection,
  categoryLabelTargets,
  DEFAULT_LABEL_METRICS,
  planCategoryLabels,
  resolveMaxLabelLines,
  thinTicks,
  TICK_SIZE,
} from './categoryLabelFit.js'
import CategoryLabelText from './CategoryLabelText.vue'
import { CHART_AXIS_EDGE_ATTR } from './chartAxisEdge.js'
import { chartLabelRoomKey, sideBandCenters } from './labelRoom.js'

import '../../styles/chart-axis.css'

defineOptions({ name: 'AstryxChartAxis' })

const props = withDefaults(defineProps<ChartAxisProps>(), {
  tickCount: 5,
  maxTicks: undefined,
  formatTick: undefined,
  tickFormat: undefined,
  truncate: undefined,
  maxLabelLines: undefined,
  animated: true,
  showAxisLine: undefined,
  showTicks: false,
})

const CONTINUOUS_SIDE_LABEL_STEP = 18

function cssPixels(value: string): number {
  return value.endsWith('px') ? Number.parseFloat(value) : Number.NaN
}

const chart = useChart()
const labelRoom = inject(chartLabelRoomKey, null)
const axisId = useId()

const metrics = shallowRef<LabelMetrics>(DEFAULT_LABEL_METRICS)
let stopProbe: (() => void) | null = null

function bindMetricProbe(element: unknown): void {
  stopProbe?.()
  stopProbe = null
  const node = element instanceof SVGGElement ? element : null
  if (!node || typeof ResizeObserver === 'undefined')
    return
  const gapAndLeading = node.children[0]
  const size = node.children[1]
  if (!gapAndLeading || !size)
    return
  const read = (): void => {
    const box = getComputedStyle(gapAndLeading)
    const gap = cssPixels(box.width)
    const lineHeight = cssPixels(box.height)
    const fontSize = cssPixels(getComputedStyle(size).width)
    if (!Number.isFinite(gap) || !(fontSize > 0) || !(lineHeight > 0))
      return
    const prev = metrics.value
    if (gap !== prev.gap || lineHeight !== prev.lineHeight || fontSize !== prev.fontSize)
      metrics.value = { gap, fontSize, lineHeight }
  }
  const stopBox = observeResize(gapAndLeading, read)
  const stopSize = observeResize(size, (entry) => {
    if (entry.contentRect)
      read()
  })
  stopProbe = () => {
    stopBox()
    stopSize()
  }
}

onScopeDispose(() => {
  stopProbe?.()
  stopProbe = null
})

// 上下文对象的字段是活的 getter，包成 computed 才能让模板和计算属性跟着更新。
const width = computed(() => chart.width)
const height = computed(() => chart.height)
const margin = computed(() => chart.margin)

const isHorizontal = computed(() => props.position === 'top' || props.position === 'bottom')

/**
 * 分类 y 轴（比如热力图的每一行）走 `yBandScale`，要优先于线性 `yScale`：
 * 否则左轴会画一堆没有意义的数值刻度，而不是对齐到每一行的分类。
 */
const scale = computed(() => (isHorizontal.value
  ? chart.xScale
  : (chart.yBandScale ?? chart.yScale)))

/** 开了 `showTicks` 就必须有轴线，不然短刻度线悬在空中。 */
const renderAxisLine = computed(() => (props.showAxisLine
  ?? props.position === 'bottom')
|| props.showTicks)

/**
 * 交给 d3 之前先收拾刻度数量：`.ticks(n)` 会按 n 分配数组，
 * 特别大的 n 直接抛 `RangeError`，非有限值或负数则画不出刻度。
 * 所以夹到合理的整数（0 仍然表示不要刻度），非法输入退回默认值。
 */
const safeTickCount = computed(() => (Number.isFinite(props.tickCount) && props.tickCount >= 0
  ? Math.min(Math.floor(props.tickCount), 1000)
  : 5))

const { locale, calendar } = useLocale()

function formatCustom(value: unknown): string | null | undefined {
  return props.formatTick
    ? props.formatTick(value, locale.value, calendar.value)
    : props.tickFormat?.(value)
}

/** 连续轴刻度文字：`truncate` 作用在格式化后的最终文字上。 */
function format(value: unknown): string {
  const str = formatCustom(value) ?? defaultValueText(value)
  if (!props.truncate)
    return str
  const shortened = truncateCharacters(str, props.truncate, '')
  return shortened === str ? str : `${shortened}\u2026`
}

interface CategoryState {
  values: string[]
  labels: CategoryLabelInput[]
  plan: CategoryLabelPlan
}

const category = computed<CategoryState | null>(() => {
  const current = scale.value
  if (!isBandScale(current))
    return null
  const bandScale = current as ScaleBand<string>
  const values = bandScale.domain()
  const labels: CategoryLabelInput[] = values.map((d) => {
    const fullText = formatCustom(d) ?? defaultValueText(d)
    const shortened = props.truncate
      ? truncateCharacters(fullText, props.truncate, '')
      : fullText
    const truncated = shortened !== fullText
    return {
      fullText,
      text: truncated ? `${shortened}\u2026` : fullText,
      truncated,
      offset: (bandScale(d) ?? 0) + bandScale.bandwidth() / 2,
    }
  })
  const roomCap = labelRoom ? labelRoom.caps[props.position] : margin.value[props.position]
  const maxLines = resolveMaxLabelLines(props.maxLabelLines)
  const plan = isHorizontal.value
    ? planCategoryLabels({
        edge: props.position,
        labels,
        length: width.value,
        insetStart: margin.value.left,
        insetEnd: margin.value.right,
        roomCap,
        maxLines,
        maxTicks: props.maxTicks,
        locale: locale.value,
        metrics: metrics.value,
      })
    : labelRoom
      ? (() => {
          const planHeight = labelRoom.sidePlotHeight
          const centers = sideBandCenters(bandScale, planHeight)
          return planCategoryLabels({
            edge: props.position,
            labels: labels.map((label, i) => ({ ...label, offset: centers[i]! })),
            length: planHeight,
            insetStart: labelRoom.base.top,
            insetEnd: labelRoom.base.bottom,
            roomCap,
            maxLines,
            maxTicks: props.maxTicks,
            locale: locale.value,
            metrics: metrics.value,
          })
        })()
      : planCategoryLabels({
          edge: props.position,
          labels,
          length: height.value,
          insetStart: margin.value.top,
          insetEnd: margin.value.bottom,
          roomCap,
          maxLines,
          maxTicks: props.maxTicks,
          locale: locale.value,
          metrics: metrics.value,
        })
  return { values, labels, plan }
})

const hasVisibleCategoryText = computed(() =>
  category.value?.labels.some(label => label.text.trim() !== '') ?? false)

const labelTargets = computed(() => (category.value
  ? categoryLabelTargets(category.value.plan, category.value.labels, props.position, axisId, metrics.value)
  : []))

function reportRoom(): void {
  if (!labelRoom)
    return
  const state = category.value
  if (!state) {
    labelRoom.store.remove(axisId)
    return
  }
  const originX = margin.value.left + (props.position === 'right' ? width.value : 0)
  const originY = margin.value.top + (props.position === 'bottom' ? height.value : 0)
  labelRoom.store.set(axisId, {
    edge: props.position,
    room: state.plan.room,
    targets: labelTargets.value.map(target => ({
      ...target,
      box: {
        ...target.box,
        x: target.box.x + originX,
        y: target.box.y + originY,
      },
    })),
  })
}

// 仅在挂载及提交后上报空间与截断目标，保证 SSR 与首次水合都沿用基础 margin。
onMounted(() => {
  reportRoom()
})

watch(
  [category, labelTargets, () => props.position, margin, width, height, metrics],
  () => {
    reportRoom()
  },
  { flush: 'post' },
)

onScopeDispose(() => {
  labelRoom?.store.remove(axisId)
})

interface Tick {
  value: unknown
  offset: number
  label: string
}

const minSideHeight = computed(() => labelRoom?.sidePlotHeight ?? height.value)

const continuous = computed<{ ticks: Tick[], canAlignHeading: boolean }>(() => {
  const current = scale.value
  if (isBandScale(current))
    return { ticks: [], canAlignHeading: false }
  const linear = current as ScaleLinear<number, number> | ScaleTime<number, number>
  let allTicks = linear.ticks(safeTickCount.value).map(d => ({
    value: d,
    offset: linear(d as number & Date),
    label: format(d),
  }))

  // 标题缩进会改变绘图区宽度，仅在刻度数量稳定时允许它驱动侧边留白。
  const canAlignHeading = !isHorizontal.value
    && (props.maxTicks != null
      || allTicks.length <= Math.max(1, Math.floor(minSideHeight.value / CONTINUOUS_SIDE_LABEL_STEP)))

  let cap = props.maxTicks
  if (cap == null && allTicks.length > 1) {
    if (isHorizontal.value && width.value > 0) {
      const widestChars = allTicks.reduce((max, tick) => Math.max(max, characterCount(tick.label)), 1)
      const approxLabelPx = widestChars * 7 + 16
      cap = Math.max(1, Math.floor(width.value / approxLabelPx))
    }
    else if (!isHorizontal.value && height.value > 0) {
      cap = Math.max(1, Math.floor(height.value / CONTINUOUS_SIDE_LABEL_STEP))
    }
  }
  if (cap && allTicks.length > cap)
    allTicks = thinTicks(allTicks, cap)
  return { ticks: allTicks, canAlignHeading }
})

const transform = computed(() => {
  if (props.position === 'bottom')
    return `translate(0,${height.value})`
  if (props.position === 'right')
    return `translate(${width.value},0)`
  return undefined
})

/**
 * 底轴的轴线默认压在绘图区底边；但 y 轴范围跨过 0 时，轴线要落在 0 的位置，
 * 才能代表「零」而不是图表边缘。分类 y 轴没有零可言，仍贴底边。
 */
const axisLineY = computed(() => {
  if (props.position !== 'bottom' || chart.yBandScale)
    return 0
  const domain = chart.yScale.domain()
  if (domain[0] < 0 && domain[1] > 0)
    return chart.yScale(0) - height.value
  return 0
})

const tickTransition = computed(() => (props.animated
  ? 'transform 150ms linear, opacity 150ms ease'
  : undefined))

function offsetStyle(offset: number, fadeOutside = false): Record<string, string | number> {
  const axisLength = isHorizontal.value ? width.value : height.value
  const style: Record<string, string | number> = {
    transform: isHorizontal.value
      ? `translateX(${offset}px)`
      : `translateY(${offset}px)`,
    ...(tickTransition.value ? { transition: tickTransition.value } : {}),
  }
  if (fadeOutside)
    style.opacity = offset >= -10 && offset <= axisLength + 10 ? 1 : 0
  return style
}

const tickLineOffset = computed(() => (props.position === 'bottom' || props.position === 'right'
  ? TICK_SIZE
  : -TICK_SIZE))

const axisEdgeAttr = computed(() => (
  !category.value
  && continuous.value.canAlignHeading
  && (props.position === 'left' || props.position === 'right')
    ? { [CHART_AXIS_EDGE_ATTR]: props.position }
    : undefined
))

function blankOnly(label: PlannedLabel, input: CategoryLabelInput): boolean {
  return label.lines.length === 0 && input.fullText.trim() === ''
}
</script>

<template>
  <g
    :transform="transform"
    role="group"
    :aria-label="`${position} axis`"
    v-bind="axisEdgeAttr"
  >
    <line
      v-if="renderAxisLine"
      :x1="0"
      :x2="isHorizontal ? width : 0"
      :y1="isHorizontal ? axisLineY : 0"
      :y2="isHorizontal ? axisLineY : height"
      class="astryx-chart-axis__line"
    />
    <template v-if="category">
      <g
        v-if="hasVisibleCategoryText"
        :ref="bindMetricProbe"
        aria-hidden="true"
        class="astryx-chart-axis__metric-probe astryx-chart-axis__label"
      >
        <rect class="astryx-chart-axis__metric-gap" />
        <rect class="astryx-chart-axis__metric-font" />
      </g>
      <g
        v-for="planned in category.plan.labels"
        :key="String(category.values[planned.index])"
        :style="offsetStyle(category.labels[planned.index]!.offset)"
      >
        <line
          v-if="showTicks"
          :y2="isHorizontal ? tickLineOffset : undefined"
          :x2="isHorizontal ? undefined : tickLineOffset"
          class="astryx-chart-axis__mark"
        />
        <CategoryLabelText
          v-if="planned.lines.length > 0 || blankOnly(planned, category.labels[planned.index]!)"
          :lines="planned.lines.length > 0 ? planned.lines : [category.labels[planned.index]!.fullText]"
          :position="position"
          :angle="category.plan.angle"
          :direction="categoryLabelDirection(category.labels[planned.index]!.fullText)"
          :metrics="metrics"
        />
      </g>
    </template>
    <template v-else>
      <g
        v-for="tick in continuous.ticks"
        :key="String(tick.value)"
        :style="offsetStyle(tick.offset, true)"
      >
        <template v-if="isHorizontal">
          <line
            v-if="showTicks"
            :y2="tickLineOffset"
            class="astryx-chart-axis__mark"
          />
          <text
            :dominant-baseline="position === 'bottom' ? 'text-before-edge' : 'text-after-edge'"
            text-anchor="middle"
            class="astryx-chart-axis__label"
            :class="position === 'bottom' ? 'astryx-chart-axis__label--gap-bottom' : 'astryx-chart-axis__label--gap-top'"
          >
            {{ tick.label }}
          </text>
        </template>
        <template v-else>
          <line
            v-if="showTicks"
            :x2="tickLineOffset"
            class="astryx-chart-axis__mark"
          />
          <text
            dy="0.32em"
            class="astryx-chart-axis__label"
            :class="position === 'left'
              ? ['astryx-chart-axis__label--gap-left', 'astryx-chart-axis__label--end-right']
              : ['astryx-chart-axis__label--gap-right', 'astryx-chart-axis__label--end-left']"
          >
            {{ tick.label }}
          </text>
        </template>
      </g>
    </template>
  </g>
</template>
