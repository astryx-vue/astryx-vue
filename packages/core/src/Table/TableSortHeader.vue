<script setup lang="ts">
import type { TableColumn, TableSortButtonDataAttributes, TableSortContribution } from './types.js'
import { computed, useId } from 'vue'
import ComponentIcon from '../Icon/ComponentIcon.vue'
import IconButton from '../IconButton/IconButton.vue'
import VisuallyHidden from '../VisuallyHidden/VisuallyHidden.vue'
import { columnHeaderCutDirection, columnHeaderText } from './headerText.js'
import { HeaderContent } from './TableDataRenderers.js'

defineOptions({ name: 'AstryxTableSortHeader' })

const props = defineProps<{
  column: TableColumn
  sort: TableSortContribution
  /** 标签的 id：排序按钮和表头格都用它取名。 */
  labelId: string
  textOverflow?: string
}>()

const actionId = useId()
const priorityId = useId()

const describedBy = computed(() => {
  const ids = [
    props.sort.nextAction ? actionId : null,
    props.sort.description ? priorityId : null,
  ].filter(Boolean)
  return ids.length > 0 ? ids.join(' ') : undefined
})

const fallbackIcon = computed(() => {
  const direction = props.sort.direction
  return { icon: direction === 'ascending' ? 'arrowUp' : direction === 'descending' ? 'arrowDown' : 'arrowsUpDown' } as const
})

const ownButtonAttributes = new Set(['data-variant', 'data-size', 'data-elevation'])
const buttonDataAttributes = computed<TableSortButtonDataAttributes | undefined>(() => {
  const sortable = props.column.sortable
  if (typeof sortable !== 'object' || sortable.buttonDataAttributes == null)
    return undefined

  return Object.fromEntries(Object.entries(sortable.buttonDataAttributes).filter(([key]) => {
    const name = key.toLowerCase()
    return name.startsWith('data-') && !name.startsWith('data-astryx-') && !ownButtonAttributes.has(name)
  }))
})
</script>

<template>
  <!-- 标签和排序按钮同一行：按钮是表头唯一的排序 Tab 停靠点，点标签也会排序（由表头格处理）。 -->
  <div class="astryx-table__sort-row" :data-align="column.align">
    <span v-if="sort.nextAction" :id="actionId" hidden>{{ sort.nextAction }}</span>
    <span v-if="sort.description" :id="priorityId" hidden>{{ sort.description }}</span>
    <VisuallyHidden v-if="column.headerHidden" :id="labelId">
      {{ columnHeaderText(column) }}
    </VisuallyHidden>
    <span v-else :id="labelId" class="astryx-table__header-label" :dir="columnHeaderCutDirection(column, textOverflow)"><HeaderContent :column="column" /></span>
    <!-- 按钮由列标签命名，自己的 label 留空。 -->
    <IconButton
      v-bind="buttonDataAttributes"
      label=""
      class="astryx-table__header-control astryx-table__sort"
      :aria-labelledby="labelId"
      :aria-describedby="describedBy"
      :data-active="sort.direction != null || undefined"
      variant="ghost"
      size="sm"
      @click="sort.onClick($event)"
    >
      <ComponentIcon
        icon-slot="table-sort-indicator"
        :state="{ direction: sort.direction ?? 'none' }"
        :fallback="fallbackIcon"
        :color="sort.direction != null ? 'accent' : 'secondary'"
      />
    </IconButton>
    <span v-if="sort.rank" class="astryx-table__sort-rank" aria-hidden="true">{{ sort.rank }}</span>
  </div>
</template>
