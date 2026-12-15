<script setup lang="ts">
import type { TableCellProps } from './types.js'
import { useTableCellDensity } from './tableRowPlacement.js'

defineOptions({ name: 'AstryxTableCell' })
defineProps<TableCellProps>()

const density = useTableCellDensity()
</script>

<template>
  <td class="astryx-table-cell" :data-density="density()" :data-align="align" :colspan="colSpan" :rowspan="rowSpan" :headers="headers">
    <slot />
  </td>
</template>
