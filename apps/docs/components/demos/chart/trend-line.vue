<script setup lang="ts">
import { Chart, ChartAxis, ChartGrid, dot, referenceLine, trendLine } from '@astryx-vue/charts'
import { samples } from './data'

// 趋势值由调用方算好放在数据里；trendLine 只负责画成虚线，不进图例和提示框。
const series = [
  referenceLine({ x: 25, x2: 35, label: '试点期' }),
  dot('score', { label: '得分', radius: 5 }),
  trendLine('scoreTrend', { label: '趋势' }),
]
</script>

<template>
  <Chart
    :data="samples"
    x-key="size"
    :x-domain="[0, 70]"
    :series="series"
    :height="260"
    title="样本量与得分"
    subtitle="虚线是得分的线性趋势，每多 10 个样本约高 7 分"
    tooltip
  >
    <template #grid>
      <ChartGrid vertical />
    </template>
    <template #axes>
      <ChartAxis position="bottom" />
      <ChartAxis position="left" />
    </template>
  </Chart>
</template>
