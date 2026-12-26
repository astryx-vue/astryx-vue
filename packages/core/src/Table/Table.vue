<script setup lang="ts" generic="T extends Record<string, unknown>">
import type { TableAccessibilityModule, TableColumn, TablePlugin, TableProps, TableSlots } from './types.js'
import { computed, provide, useAttrs, watchEffect } from 'vue'
import { devWarn } from '../composables/useDevWarning.js'
import { useComponentMessages } from '../locale/context.js'
import { tableMessages } from '../locale/messages/table.js'
import { TABLE_TEXT_OVERFLOW_KEY } from './cutHeading.js'
import {
  describeTableAccessibilityInertness,
  describeTableAccessibilitySource,
  hasUniqueStringRowKeys,
  nameTablePlugin,
  resolveTableAccessibilityModule,
} from './tableAccessibility.js'
import TableData from './TableData.vue'
import { TABLE_DENSITY_KEY, TABLE_SECTION_KEY, TABLE_STRIPED_KEY } from './tableRowPlacement.js'
import TableScroll from './TableScroll.vue'
import '../../styles/table.css'

defineOptions({ name: 'AstryxTable', inheritAttrs: false })

const props = withDefaults(defineProps<TableProps<T>>(), {
  idKey: 'id',
  density: 'balanced',
  dividers: 'rows',
  isStriped: false,
  hasHover: false,
  verticalAlign: 'middle',
  textOverflow: undefined,
})

defineSlots<TableSlots>()

const attrs = useAttrs()
const messages = useComponentMessages({ table: tableMessages })
const passedIdKey = computed(() => {
  const key = props.idKey
  if (typeof key === 'function')
    return (row: Record<string, unknown>) => key(row as T)
  return key
})
const plugins = computed(() => {
  const entries = Object.entries(props.plugins ?? {})
  const list: TablePlugin<T>[] = []
  for (const [name, plugin] of entries) {
    if (plugin != null) {
      nameTablePlugin(plugin, name)
      list.push(plugin)
    }
  }
  return list
})
const dataMode = computed(() => props.data != null)
const columns = computed(() => (props.columns ?? []) as TableColumn[])

// 无障碍模块准入与运行时重挂载键。
const candidateModule = computed(() => resolveTableAccessibilityModule(props.accessibility, plugins.value))
const activeAccessibility = computed<TableAccessibilityModule | null>(() => {
  const module = candidateModule.value
  if (module == null)
    return null
  const reason = describeTableAccessibilityInertness(module, {
    dataMode: dataMode.value,
    plugins: plugins.value as TablePlugin[],
    hasRowVirtualization: plugins.value.some(plugin => plugin.virtualization?.rows != null),
    hasCallerRole: attrs.role != null,
    hasUniqueKeys: hasUniqueStringRowKeys(props.data ?? [], passedIdKey.value),
  })
  return reason === '' ? module : null
})
// 追踪出现过的插件运行时引用，mode 或 plugin 函数变更时重挂载 TableData。
const moduleIds = new WeakMap<object, number>()
let nextModuleId = 1
const tableDataKey = computed(() => {
  const module = activeAccessibility.value
  if (module == null)
    return 'default'
  let id = moduleIds.get(module.plugin)
  if (id == null) {
    id = nextModuleId++
    moduleIds.set(module.plugin, id)
  }
  return `${module.mode}:${id}`
})

watchEffect(() => {
  const sourceWarning = describeTableAccessibilitySource(props.accessibility, plugins.value)
  if (sourceWarning !== '')
    devWarn('Table', sourceWarning)
  const module = candidateModule.value
  if (module != null && activeAccessibility.value == null) {
    const reason = describeTableAccessibilityInertness(module, {
      dataMode: dataMode.value,
      plugins: plugins.value as TablePlugin[],
      hasRowVirtualization: plugins.value.some(plugin => plugin.virtualization?.rows != null),
      hasCallerRole: attrs.role != null,
      hasUniqueKeys: hasUniqueStringRowKeys(props.data ?? [], passedIdKey.value),
    })
    if (reason !== '')
      devWarn('Table', reason)
  }
  if (activeAccessibility.value != null && !props.label && !attrs['aria-label'] && !attrs['aria-labelledby'])
    devWarn('Table', `Table with accessibility module "${activeAccessibility.value.mode}" should have an accessible name (label, aria-label, or aria-labelledby).`)
})

// 嵌在别的表格格子里的表格从自己这里重新开始，不沿用外层的斑马纹和区块。
provide(TABLE_STRIPED_KEY, () => props.isStriped)
provide(TABLE_DENSITY_KEY, () => props.density)
provide(TABLE_SECTION_KEY, null)
provide(TABLE_TEXT_OVERFLOW_KEY, () => props.textOverflow ?? 'wrap')
</script>

<template>
  <TableData
    v-if="dataMode"
    :key="tableDataKey"
    :class="$attrs.class"
    :style="$attrs.style"
    :aria-label="$attrs['aria-label']"
    :aria-labelledby="$attrs['aria-labelledby']"
    :aria-describedby="$attrs['aria-describedby']"
    :rows="data ?? []"
    :columns="columns"
    :plugins="plugins as TablePlugin[]"
    :accessibility-module="activeAccessibility"
    :id-key="passedIdKey"
    :label="label ?? messages.table.label"
    :density="density"
    :dividers="dividers"
    :is-striped="isStriped"
    :has-hover="hasHover"
    :text-overflow="textOverflow"
    :vertical-align="verticalAlign"
    :row-index-start="rowIndexStart"
    :row-count="rowCount"
  >
    <template v-if="$slots.empty" #empty>
      <slot name="empty" />
    </template>
  </TableData>
  <TableScroll v-else :label="label ?? messages.table.label">
    <table
      class="astryx-table"
      :class="$attrs.class"
      :style="$attrs.style"
      :data-density="density"
      :data-dividers="dividers"
      :data-striped="isStriped || undefined"
      :data-hover="hasHover || undefined"
      :data-overflow="textOverflow ?? 'wrap'"
      :data-valign="verticalAlign"
    >
      <slot />
    </table>
  </TableScroll>
</template>
