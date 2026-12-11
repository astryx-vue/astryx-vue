import type { ComputedRef, MaybeRefOrGetter, Ref } from 'vue'
import type { TableColumn, TablePlugin, TableSortDirection, TableSortState } from '../types.js'
import { computed, ref, toValue } from 'vue'
import { useComponentMessages } from '../../locale/context.js'
import { tableMessages } from '../../locale/messages/table.js'
import { useCollator } from '../../locale/useCollator.js'
import { sortRows } from '../columnUtils.js'

export interface UseTableSortableConfig<TSortKey extends string = string> {
  sort: TableSortState<TSortKey>
  onSortChange: (sort: TableSortState<TSortKey>) => void
  allowUnsortedState?: boolean
  isMultiSortEnabled?: boolean
}

export function useTableSortableState<T extends Record<string, unknown>>(options: {
  data: MaybeRefOrGetter<readonly T[]>
  columns?: MaybeRefOrGetter<readonly TableColumn<T>[]>
  defaultSort?: MaybeRefOrGetter<TableSortState>
}): {
  sortedData: ComputedRef<T[]>
  sort: Ref<TableSortState>
  sortConfig: UseTableSortableConfig
} {
  const sort = ref<TableSortState>(toValue(options.defaultSort) ?? [])
  const collator = useCollator({ numeric: true })
  const sortedData = computed(() => sortRows(toValue(options.data), sort.value, toValue(options.columns) ?? [], collator.value))
  const sortConfig: UseTableSortableConfig = {
    get sort() {
      return sort.value
    },
    onSortChange(next) {
      sort.value = next
    },
  }
  return { sortedData, sort, sortConfig }
}

function sortKeyOf<T extends Record<string, unknown>>(column: TableColumn<T>): string | null {
  if (!column.sortable)
    return null
  if (column.sortable === true)
    return column.key
  return column.sortable.sortKey ?? column.key
}

function nextDirection(current: TableSortDirection | null, allowUnsorted: boolean): TableSortDirection | null {
  if (current == null)
    return 'ascending'
  if (current === 'ascending')
    return 'descending'
  return allowUnsorted ? null : 'ascending'
}

/**
 * 一次排序按压落到排序状态上：开了多列排序时按住 Shift，这一列在原位切换方向或追加到末尾；
 * 其余按压只按这一列排。
 */
function applySortPress(config: UseTableSortableConfig, key: string, isShiftKey: boolean): void {
  const allowUnsorted = config.allowUnsortedState ?? true
  const existing = config.sort.findIndex(entry => entry.sortKey === key)
  const direction = nextDirection(existing >= 0 ? config.sort[existing]!.direction : null, allowUnsorted)
  if (!(isShiftKey && (config.isMultiSortEnabled ?? false))) {
    config.onSortChange(direction == null ? [] : [{ sortKey: key, direction }])
    return
  }
  if (existing < 0) {
    config.onSortChange([...config.sort, { sortKey: key, direction: 'ascending' }])
    return
  }
  const next = [...config.sort]
  if (direction == null)
    next.splice(existing, 1)
  else
    next[existing] = { ...next[existing]!, direction }
  config.onSortChange(next)
}

export function useTableSortable<T extends Record<string, unknown>>(
  config: MaybeRefOrGetter<UseTableSortableConfig>,
): TablePlugin<T> {
  const messages = useComponentMessages({ table: tableMessages })
  return {
    sortFor(column) {
      const key = sortKeyOf(column)
      if (key == null)
        return null
      const current = toValue(config)
      const index = current.sort.findIndex(entry => entry.sortKey === key)
      const direction = index >= 0 ? current.sort[index]!.direction : null
      const rank = current.sort.length > 1 && index >= 0 ? index + 1 : null
      const allowUnsorted = current.allowUnsortedState ?? true
      const next = nextDirection(direction, allowUnsorted)
      return {
        direction,
        rank,
        description: rank == null ? null : messages.value.table.sortPriority(rank, current.sort.length),
        nextAction: next === 'ascending'
          ? messages.value.table.sortAscending
          : next === 'descending' ? messages.value.table.sortDescending : messages.value.table.clearSort,
        onClick(event) {
          applySortPress(toValue(config), key, event.shiftKey)
        },
      }
    },
  }
}
