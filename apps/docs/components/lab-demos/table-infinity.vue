<script setup lang="ts">
import type { TableColumn } from '@astryx-vue/core'
import { Button, HStack, SegmentedControl, SegmentedControlItem, Table, VStack } from '@astryx-vue/core'
import { useTableInfinityMeasuredRows, useTableInfinityVirtualization } from '@astryx-vue/lab'
import { ref } from 'vue'

interface Row extends Record<string, unknown> {
  id: number
}

type Sizing = 'fixed' | 'index' | 'measured'

const ROWS = 1_000_000_000
const COLUMNS = 1_000_000
const NOTES = [
  'Short note.',
  'A longer note that wraps onto a second line in this column.',
  'A long note that wraps over three lines in this column. The row grows to fit it, and the rows below it move down.',
  'Two words.',
]

const getRow = (index: number): Row => ({ id: index })
function getColumn(index: number): TableColumn<Row> {
  if (index === 0) {
    // 每第五条备注是空的，量出来的那一行只有一行高。
    return { key: 'note', header: 'Note', renderCell: row => (row.id % 5 === 4 ? '' : `${row.id + 1}. ${NOTES[row.id % NOTES.length]}`) }
  }
  return { key: String(index), header: `Column ${index + 1}`, renderCell: row => `R${row.id + 1} C${index + 1}` }
}
const rowHeightAt = (index: number): number => [32, 48, 72][index % 3]!
const columnWidthAt = (index: number): number => (index === 0 ? 240 : index % 4 === 0 ? 200 : 128)

const sizing = ref<Sizing>('index')
const measuredRows = useTableInfinityMeasuredRows({ columnIndex: 0 })
const infinity = useTableInfinityVirtualization<Row>(() => ({
  rowCount: ROWS,
  columnCount: COLUMNS,
  rowHeight: sizing.value === 'index' ? rowHeightAt : 32,
  columnWidth: sizing.value === 'fixed' ? 184 : columnWidthAt,
  measuredRows: sizing.value === 'measured' ? measuredRows.value : undefined,
  sizeGeneration: sizing.value,
  viewportHeight: 320,
  viewportWidth: 552,
  headerHeight: 36,
  viewportLabel: 'Archive viewport',
  rowScrollbarLabel: 'Scroll rows',
  columnScrollbarLabel: 'Scroll columns',
  getRow,
  getColumn,
}))
</script>

<template>
  <VStack :gap="3">
    <SegmentedControl v-model="sizing" label="Row and column sizes" size="sm">
      <SegmentedControlItem value="fixed" label="Fixed" />
      <SegmentedControlItem value="index" label="By index" />
      <SegmentedControlItem value="measured" label="Measured" />
    </SegmentedControl>
    <HStack :gap="2">
      <Button label="First" variant="secondary" @click="infinity.scrollToCell(0, 0)" />
      <Button label="Middle" variant="secondary" @click="infinity.scrollToCell(ROWS / 2, 0)" />
      <Button label="Last" variant="secondary" @click="infinity.scrollToCell(ROWS - 1, COLUMNS - 1)" />
    </HStack>
    <Table v-bind="infinity.tableProps.value" id-key="id" label="Archive" />
  </VStack>
</template>
