<script setup lang="ts">
import type { AxisEdge, CategoryLabelDirection } from './categoryLabelFit.js'
import { computed } from 'vue'
import {
  categoryLabelTextAnchor,
  FLAT_BASELINE,
  LABEL_LINE_HEIGHT,
  LABEL_OFFSET,
  TOP_BASELINE,
} from './categoryLabelFit.js'

defineOptions({ name: 'AstryxChartCategoryLabelText' })

const props = defineProps<{
  lines: readonly string[]
  position: AxisEdge
  angle: number
  direction: CategoryLabelDirection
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

const rotatedTransform = computed(() => (props.position === 'bottom'
  ? `translate(0,${LABEL_OFFSET}) rotate(${-props.angle})`
  : `translate(0,${-LABEL_OFFSET}) rotate(${props.angle})`))

const flatHorizontalY = computed(() => (props.position === 'bottom'
  ? FLAT_BASELINE
  : -(TOP_BASELINE + (props.lines.length - 1) * LABEL_LINE_HEIGHT)))

const sideX = computed(() => (props.position === 'left' ? -LABEL_OFFSET : LABEL_OFFSET))
const sideY = computed(() => (-(props.lines.length - 1) * LABEL_LINE_HEIGHT) / 2)
</script>

<template>
  <text
    v-if="angle > 0"
    :transform="rotatedTransform"
    dy="0.32em"
    :text-anchor="textAnchor"
    :direction="direction"
    class="astryx-chart-axis__label"
    :class="anchorClass"
  >
    {{ lines[0] }}
  </text>
  <text
    v-else-if="position === 'bottom' || position === 'top'"
    :y="flatHorizontalY"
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
        :dy="index === 0 ? undefined : LABEL_LINE_HEIGHT"
      >
        {{ line }}
      </tspan>
    </template>
  </text>
  <text
    v-else
    :x="sideX"
    :y="sideY"
    :dy="lines.length === 1 ? '0.32em' : undefined"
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
        :dy="index === 0 ? '0.32em' : LABEL_LINE_HEIGHT"
      >
        {{ line }}
      </tspan>
    </template>
  </text>
</template>
