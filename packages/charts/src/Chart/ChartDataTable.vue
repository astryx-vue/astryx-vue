<script setup lang="ts">
import type { ChartValueFormat } from '../types.js'
import type { ValueTextContext } from '../valueText.js'
import type { DataTableColumn } from './dataSummary.js'
import { VisuallyHidden } from '@astryx-vue/core'
import { computed } from 'vue'
import { useChartMessages } from '../messages.js'
import { formatValueText } from '../valueText.js'
import { summarizeColumns } from './dataSummary.js'
import { MAX_TABLE_POINTS } from './types.js'

defineOptions({ name: 'AstryxChartDataTable' })

const props = defineProps<{
  data: readonly Record<string, unknown>[]
  xKey: string
  formatXValue: ChartValueFormat | undefined
  columns: readonly DataTableColumn[]
  /** 图表解析后的无障碍名称。 */
  label: string
  textContext: ValueTextContext
}>()

const t = useChartMessages()

const hasData = computed(() => props.data.length > 0 && props.columns.length > 0)
const isTable = computed(() => hasData.value && props.data.length * props.columns.length <= MAX_TABLE_POINTS)

const summaries = computed(() => {
  if (!hasData.value || isTable.value)
    return []
  return summarizeColumns(props.data, props.columns.map(column => column.key))
})

function xText(index: number): string {
  return formatValueText(props.data[index]?.[props.xKey], props.formatXValue, props.textContext)
}

function cellText(value: unknown, format: ChartValueFormat | undefined): string {
  return formatValueText(value, format, props.textContext)
}

function summaryText(index: number): string {
  const summary = summaries.value[index]!
  const format = props.columns[index]!.format
  if (summary.minIndex == null || summary.maxIndex == null) {
    return t('@astryx.chart.dataSummaryEntryNoValues', {
      name: summary.key,
      points: summary.points,
      missing: summary.missing,
    })
  }
  return t('@astryx.chart.dataSummaryEntry', {
    name: summary.key,
    points: summary.points,
    min: cellText(props.data[summary.minIndex]![summary.key], format),
    minPlace: xText(summary.minIndex),
    max: cellText(props.data[summary.maxIndex]![summary.key], format),
    maxPlace: xText(summary.maxIndex),
    missing: summary.missing,
  })
}
</script>

<template>
  <VisuallyHidden
    v-if="hasData && isTable"
    as="div"
  >
    <table>
      <caption>{{ t('@astryx.chart.dataTableCaption', { label }) }}</caption>
      <thead>
        <tr>
          <th scope="col">
            {{ xKey }}
          </th>
          <th
            v-for="column in columns"
            :key="column.key"
            scope="col"
          >
            {{ column.key }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="(row, index) in data"
          :key="index"
        >
          <th scope="row">
            {{ xText(index) }}
          </th>
          <td
            v-for="column in columns"
            :key="column.key"
          >
            {{ cellText(row[column.key], column.format) }}
          </td>
        </tr>
      </tbody>
    </table>
  </VisuallyHidden>
  <VisuallyHidden
    v-else-if="hasData"
    as="div"
  >
    <p>{{ t('@astryx.chart.dataSummaryCaption', { label }) }}</p>
    <ul>
      <li
        v-for="(summary, index) in summaries"
        :key="summary.key"
      >
        {{ summaryText(index) }}
      </li>
    </ul>
  </VisuallyHidden>
</template>
