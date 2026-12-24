<script setup lang="ts">
import type { AxisEdge, CategoryLabelDirection, LabelMetrics } from './categoryLabelFit.js'
import { computed } from 'vue'
import { categoryLabelTextAnchor } from './categoryLabelFit.js'

defineOptions({ name: 'AstryxChartCategoryLabelText' })

const props = defineProps<{
  lines: readonly string[]
  position: AxisEdge
  angle: number
  direction: CategoryLabelDirection
  metrics: LabelMetrics
}>()

const physicalEnd = computed<'left' | 'right' | null>(() => {
  if (props.angle > 0 || props.position === 'left')
    return 'right'
  if (props.position === 'right')
    return 'left'
  return null
})

const textAnchor = computed<'start' | 'middle' | 'end' | undefined>(() => {
  if (physicalEnd.value === null)
    return 'middle'
  return categoryLabelTextAnchor(physicalEnd.value, props.direction)
})

const anchorClass = computed(() => {
  if (props.direction !== undefined || physicalEnd.value === null)
    return undefined
  return physicalEnd.value === 'right'
    ? 'astryx-chart-axis__label--end-right'
    : 'astryx-chart-axis__label--end-left'
})

const isSide = computed(() => props.position === 'left' || props.position === 'right')
const span = computed(() => (props.lines.length - 1) * props.metrics.lineHeight)

const rotatedTransform = computed(() => (props.position === 'bottom'
  ? `translate(0,${props.metrics.gap}) rotate(${-props.angle})`
  : `translate(0,${-props.metrics.gap}) rotate(${props.angle})`))

const flatHorizontalY = computed(() => (props.position === 'top'
  ? -props.metrics.gap - span.value
  : props.metrics.gap))

const sideX = computed(() => (props.position === 'left' ? -props.metrics.gap : props.metrics.gap))
const sideY = computed(() => -span.value / 2)
</script>

<template>
  <text
    v-if="angle > 0"
    :transform="rotatedTransform"
    dominant-baseline="central"
    :text-anchor="textAnchor"
    :direction="direction"
    class="astryx-chart-axis__label"
    :class="anchorClass"
  >
    {{ lines[0] }}
  </text>
  <text
    v-else-if="!isSide"
    :y="flatHorizontalY"
    :dominant-baseline="position === 'top' ? 'text-after-edge' : 'text-before-edge'"
    text-anchor="middle"
    :direction="direction"
    class="astryx-chart-axis__label"
  >
    <template v-if="lines.length === 1">
      {{ lines[0] }}
    </template>
    <template v-else>
      <tspan
        v-for="(line, index) in lines"
        :key="index"
        x="0"
        :dy="index === 0 ? undefined : metrics.lineHeight"
      >
        {{ line }}
      </tspan>
    </template>
  </text>
  <text
    v-else
    :x="sideX"
    :y="sideY"
    dominant-baseline="central"
    :text-anchor="textAnchor"
    :direction="direction"
    class="astryx-chart-axis__label"
    :class="anchorClass"
  >
    <template v-if="lines.length === 1">
      {{ lines[0] }}
    </template>
    <template v-else>
      <tspan
        v-for="(line, index) in lines"
        :key="index"
        :x="sideX"
        :dy="index === 0 ? undefined : metrics.lineHeight"
      >
        {{ line }}
      </tspan>
    </template>
  </text>
</template>
