<script setup lang="ts">
import type { ChartValueFormat } from '../types.js'
import type { ValueTextContext } from '../valueText.js'
import type { ChartProps, ChartSlots } from './types.js'
import { Text, useLocale, VisuallyHidden } from '@astryx-vue/core'
import { cutTextDirection } from '@astryx-vue/core/internal/text-direction'
import { computed, provide, useSlots } from 'vue'
import CategoryLabelTargets from '../ChartAxis/CategoryLabelTargets.vue'
import { chartLabelRoomKey } from '../ChartAxis/labelRoom.js'
import ChartLegend from '../ChartLegend/ChartLegend.vue'
import ChartTooltip from '../ChartTooltip/ChartTooltip.vue'
import { chartContextKey, chartValueTextKey } from '../context.js'
import { formatList } from '../formatters.js'
import { deriveLegendItems } from '../legend.js'
import { useChartMessages } from '../messages.js'
import { isUtilityMarkType } from '../types.js'
import { formatValueText } from '../valueText.js'
import { axisTitleEntries, fitAxisTitles } from './axisTitle.js'
import ChartAxisTitles from './ChartAxisTitles.vue'
import ChartAxisTitleTargets from './ChartAxisTitleTargets.vue'
import ChartMarks from './ChartMarks.js'
import ChartOverlayHost from './ChartOverlayHost.js'
import { MAX_TABLE_POINTS } from './types.js'
import { useChartFrame, useChartIds } from './useChartFrame.js'

import '../../styles/chart.css'

defineOptions({ name: 'AstryxChart', inheritAttrs: false })

const props = withDefaults(defineProps<ChartProps>(), {
  height: 300,
  width: 0,
  margin: undefined,
  yBaseline: 'auto',
  yDomain: undefined,
  xDomain: undefined,
  formatXValue: undefined,
  legend: false,
  tooltip: false,
  title: undefined,
  subtitle: undefined,
  bottomAxisTitle: undefined,
  leftAxisTitle: undefined,
})

const slots = defineSlots<ChartSlots>()
const rawSlots = useSlots()

/** 图例摆在左右两侧时，绘图区按自己量到的宽度定尺寸。 */
function isSideLegend(): boolean {
  if (!props.legend)
    return false
  const position = props.legend === true ? undefined : props.legend.position
  return position === 'start' || position === 'end'
}

function isStartLegend(): boolean {
  if (!props.legend || props.legend === true)
    return false
  return props.legend.position === 'start'
}

const { containerRef, plotRef, svgRef, titleRef, containerWidth, plotWidth, safeHeight, margin, innerWidth, innerHeight, resolved, seriesCtx, overlayRenderers, chart, labelStore, labelRoom, hasCategoryScale, handlePointerMove, handlePointerLeave } = useChartFrame(props, isSideLegend, {
  hasAxes: () => Boolean(slots.axes || rawSlots.axes),
  isStartLegend,
})
const { clipId, descId } = useChartIds()
const axisTitleDescriptionIds = {
  bottom: `${descId}-bottom-axis-title`,
  left: `${descId}-left-axis-title`,
} as const

/** 模板里写变量名的 ref 读不到类型，绑定统一用函数式 ref 显式赋值。 */
function setSvgRef(element: unknown): void {
  svgRef.value = (element as SVGSVGElement | null) ?? null
}

function setContainerRef(element: unknown): void {
  containerRef.value = (element as HTMLElement | null) ?? null
}

function setPlotRef(element: unknown): void {
  plotRef.value = (element as HTMLElement | null) ?? null
}

function setTitleRef(element: unknown): void {
  titleRef.value = (element as HTMLElement | null) ?? null
}

provide(chartContextKey, chart)
provide(chartLabelRoomKey, labelRoom)

const t = useChartMessages()
const { locale, calendar } = useLocale()

/** 提示框和隐藏数据表共用的格式化上下文，在图表根解析一次。 */
const textContext = computed<ValueTextContext>(() => ({
  noDataText: t('@astryx.chart.noData'),
  locale: locale.value,
  calendar: calendar.value,
}))
provide(chartValueTextKey, textContext)

const primarySeries = computed(() => props.series.filter(s => !isUtilityMarkType(s.type)))

/**
 * SVG 的无障碍名字。给了 `title` 就用它，否则按主系列和 x 字段生成一句，
 * 没有主系列（全是标注）时退到通用的「图表」。
 */
const accessibleLabel = computed(() => {
  if (props.title)
    return props.title
  if (primarySeries.value.length === 0)
    return t('@astryx.chart.label')
  return t('@astryx.chart.labelWithSeries', {
    series: formatList(primarySeries.value.map(s => s.label ?? s.key), locale.value),
    xKey: props.xKey,
  })
})

/**
 * 数据表每一列用的格式。两个系列可以读同一列，这时列用第一个系列的格式，
 * 后面那个系列的提示框文字可能和表里不同。
 */
const tableColumnFormats = computed(() => {
  const formats = new Map<string, ChartValueFormat | undefined>()
  for (const series of primarySeries.value) {
    for (const key of series.dataKeys) {
      if (!formats.has(key))
        formats.set(key, series.formatValue)
    }
  }
  return formats
})
const tableKeys = computed(() => Array.from(tableColumnFormats.value.keys()))

/** 数据量小的时候额外给一张表；点太多就成了噪音，只留名字。 */
const showDataTable = computed(() => props.data.length > 0
  && tableKeys.value.length > 0
  && props.data.length * tableKeys.value.length <= MAX_TABLE_POINTS)

/** 表格单元格里怎么显示一个值：用这一列（或 x 列）的格式，空值读作「无数据」，和提示框一致。 */
function tableCell(value: unknown, format: ChartValueFormat | undefined): string {
  return formatValueText(value, format, textContext.value)
}

const legendConfig = computed(() => props.legend === true ? {} : props.legend || null)
const legendItems = computed(() => legendConfig.value?.items ?? deriveLegendItems(props.series))
const legendPosition = computed(() => legendConfig.value?.position ?? 'bottom')
const legendAlignment = computed(() => legendConfig.value?.alignment ?? 'start')

const tooltipConfig = computed(() => props.tooltip === true ? {} : props.tooltip || {})

const axisTitles = computed(() => ({ bottom: props.bottomAxisTitle, left: props.leftAxisTitle }))
const axisTitleFit = computed(() => fitAxisTitles(axisTitles.value, innerWidth.value, innerHeight.value))
const axisTitleDescriptions = computed(() => axisTitleEntries(axisTitles.value, (edge, title) =>
  t(edge === 'bottom' ? '@astryx.chart.bottomAxisTitle' : '@astryx.chart.leftAxisTitle', { title })))
const describedBy = computed(() => [
  ...(props.subtitle ? [descId] : []),
  ...axisTitleDescriptions.value.map(entry => axisTitleDescriptionIds[entry.edge]),
].join(' ') || undefined)

/** 量到宽度之前只用高度撑住占位；量到之后由标题、绘图区、图例自然撑开。 */
const chartStyle = computed(() => containerWidth.value === 0 ? { height: `${safeHeight.value}px` } : undefined)

defineExpose({ element: containerRef })
</script>

<template>
  <!--
    只有一个根元素：量宽度的 `ResizeObserver` 盯着它，换元素就会跟丢。
    还没量到宽度时它只撑住高度、不画内容，免得首帧画在 0 宽上。
  -->
  <div
    :ref="setContainerRef"
    v-bind="$attrs"
    class="astryx-chart"
    :style="chartStyle"
  >
    <template v-if="containerWidth !== 0">
      <div
        v-if="title || subtitle"
        :ref="setTitleRef"
        class="astryx-chart__header"
      >
        <Text
          v-if="title"
          type="body"
          weight="semibold"
          display="block"
        >
          <span
            class="astryx-chart__text-direction"
            :dir="cutTextDirection(title)"
          >{{ title }}</span>
        </Text>
        <Text
          v-if="subtitle"
          type="supporting"
          display="block"
        >
          <span
            class="astryx-chart__text-direction"
            :dir="cutTextDirection(subtitle)"
          >{{ subtitle }}</span>
        </Text>
      </div>
      <div
        class="astryx-chart__body"
        :data-legend-position="legendConfig ? legendPosition : undefined"
      >
        <ChartLegend
          v-if="legendConfig"
          class="astryx-chart__legend"
          :items="legendItems"
          :position="legendPosition"
          :alignment="legendAlignment"
        />
        <!-- 侧边图例时绘图区还没报宽度就先只撑住高度，不画图，免得按整张图的宽度画出被裁掉的末端。 -->
        <div
          :ref="setPlotRef"
          class="astryx-chart__plot"
          :style="plotWidth === 0 ? { height: `${safeHeight}px` } : undefined"
        >
          <svg
            v-if="plotWidth !== 0"
            :ref="setSvgRef"
            role="img"
            width="100%"
            :height="safeHeight"
            :aria-label="accessibleLabel"
            :aria-describedby="describedBy"
          >
            <title v-if="title">{{ title }}</title>
            <desc
              v-if="subtitle"
              :id="descId"
            >{{ subtitle }}</desc>
            <defs>
              <clipPath :id="clipId">
                <rect x="0" y="0" :width="innerWidth" :height="innerHeight" />
              </clipPath>
            </defs>
            <g :transform="`translate(${margin.left},${margin.top})`">
              <!-- 1. 网格 -->
              <slot name="grid" />

              <!-- 2. 系列：每个系列自己画，整体按绘图区裁切 -->
              <ChartMarks
                :series="series"
                :resolved="resolved"
                :series-ctx="seriesCtx"
                :clip-id="clipId"
              />

              <!-- 3. 坐标轴，然后是基础内边距之外的轴标题 -->
              <slot name="axes" />
              <ChartAxisTitles
                :fit="axisTitleFit"
                :margin="margin"
                :width="innerWidth"
                :height="innerHeight"
              />

              <!-- 4. 指针捕获层和交互层 -->
              <rect
                x="0"
                y="0"
                :width="innerWidth"
                :height="innerHeight"
                fill="transparent"
                @pointermove="handlePointerMove"
                @pointerleave="handlePointerLeave"
              />
              <slot name="interactions" />

              <!-- 5. 提示框：声明式开关；要完全控制就自己写一个 <ChartTooltip> 放进默认插槽 -->
              <ChartTooltip
                v-if="tooltip"
                :series="series"
                v-bind="tooltipConfig"
              >
                <template v-if="$slots.tooltip" #content="scope">
                  <slot name="tooltip" v-bind="scope" />
                </template>
              </ChartTooltip>

              <!-- 6. 逃生口 -->
              <slot />
            </g>
          </svg>
          <ChartAxisTitleTargets
            v-if="plotWidth !== 0 && (bottomAxisTitle || leftAxisTitle)"
            :titles="axisTitles"
            :fit="axisTitleFit"
            :margin="margin"
            :width="innerWidth"
            :height="innerHeight"
          />
          <CategoryLabelTargets
            v-if="plotWidth !== 0 && hasCategoryScale"
            :store="labelStore"
          />
          <ChartOverlayHost
            v-for="(renderer, index) in overlayRenderers"
            :key="index"
            :renderer="renderer"
          />
        </div>
      </div>
      <span
        v-for="entry in axisTitleDescriptions"
        :id="axisTitleDescriptionIds[entry.edge]"
        :key="entry.edge"
        hidden
      >{{ entry.text }}</span>
      <VisuallyHidden
        v-if="showDataTable"
        as="div"
      >
        <table>
          <caption>{{ t('@astryx.chart.dataTableCaption', { label: accessibleLabel }) }}</caption>
          <thead>
            <tr>
              <th scope="col">
                {{ xKey }}
              </th>
              <th
                v-for="key in tableKeys"
                :key="key"
                scope="col"
              >
                {{ key }}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(row, index) in data"
              :key="index"
            >
              <th scope="row">
                {{ tableCell(row[xKey], formatXValue) }}
              </th>
              <td
                v-for="key in tableKeys"
                :key="key"
              >
                {{ tableCell(row[key], tableColumnFormats.get(key)) }}
              </td>
            </tr>
          </tbody>
        </table>
      </VisuallyHidden>
    </template>
  </div>
</template>
