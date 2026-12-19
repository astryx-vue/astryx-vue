<script setup lang="ts">
import type { ChartMargin } from '../types.js'
import type { AxisTitleFit, AxisTitles, AxisTitleTargetBox } from './axisTitle.js'
import { computed } from 'vue'
import { axisTitleTargetBox } from './axisTitle.js'
import TruncationTarget from './TruncationTarget.vue'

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
</script>

<template>
  <TruncationTarget
    v-for="target in targets"
    :key="target.edge"
    class="astryx-chart__axis-title-target"
    :data-axis="target.edge"
    :box="target.box"
    :text="target.text"
  />
</template>
