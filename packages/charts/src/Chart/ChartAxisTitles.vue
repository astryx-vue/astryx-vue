<script setup lang="ts">
import type { ChartMargin } from '../types.js'
import type { AxisTitleFit } from './axisTitle.js'
import { bottomTitleY, leftTitleX } from './axisTitle.js'

defineOptions({ name: 'AstryxChartAxisTitles' })

defineProps<{
  fit: AxisTitleFit
  margin: ChartMargin
  width: number
  height: number
}>()
</script>

<template>
  <!-- 完整标题已在 SVG 描述里；这里可能截短的图形不再重复进入读屏。 -->
  <g
    v-if="fit.bottom || fit.left"
    aria-hidden="true"
  >
    <text
      v-if="fit.bottom"
      class="astryx-chart__axis-title"
      :x="width / 2"
      :y="bottomTitleY(margin, height)"
      :direction="fit.bottom.direction"
      text-anchor="middle"
      dominant-baseline="central"
    >
      {{ fit.bottom.text }}
    </text>
    <text
      v-if="fit.left"
      class="astryx-chart__axis-title"
      :transform="`translate(${leftTitleX(margin)},${height / 2}) rotate(-90)`"
      :direction="fit.left.direction"
      text-anchor="middle"
      dominant-baseline="central"
    >
      {{ fit.left.text }}
    </text>
  </g>
</template>
