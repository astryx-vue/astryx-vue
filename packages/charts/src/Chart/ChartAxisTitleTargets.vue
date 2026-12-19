<script setup lang="ts">
import type { ChartMargin } from '../types.js'
import type { AxisTitleFit, AxisTitles, AxisTitleTargetBox } from './axisTitle.js'
import { Tooltip } from '@astryx-vue/core'
import { computed } from 'vue'
import { axisTitleTargetBox } from './axisTitle.js'

defineOptions({ name: 'AstryxChartAxisTitleTargets' })

const props = defineProps<{
  titles: AxisTitles
  fit: AxisTitleFit
  margin: ChartMargin
  width: number
  height: number
}>()

interface Target {
  edge: 'bottom' | 'left'
  text: string
  box: AxisTitleTargetBox
}

const targets = computed<Target[]>(() => {
  const result: Target[] = []
  for (const edge of ['bottom', 'left'] as const) {
    const fitted = props.fit[edge]
    const text = props.titles[edge]
    if (!fitted?.isShortened || !text)
      continue
    result.push({
      edge,
      text,
      box: axisTitleTargetBox(edge, fitted, props.margin, props.width, props.height),
    })
  }
  return result
})

function targetStyle(box: AxisTitleTargetBox): Record<string, string> {
  return {
    left: `${box.x}px`,
    top: `${box.y}px`,
    width: `${box.width}px`,
    height: `${box.height}px`,
  }
}
</script>

<template>
  <Tooltip
    v-for="target in targets"
    :key="target.edge"
    anchors-on-self
    :content="target.text"
    :has-hover-indication="false"
    focus-trigger="never"
    touch-trigger="tap"
  >
    <span
      class="astryx-chart__axis-title-target"
      :data-axis="target.edge"
      :style="targetStyle(target.box)"
      aria-hidden="true"
    />
  </Tooltip>
</template>
