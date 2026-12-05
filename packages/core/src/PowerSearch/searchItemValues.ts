import type { SearchableItem } from '../composables/useAsyncSource.js'
import type { FilterValueEntityList, FilterValueString, FilterValueStringList } from './types.js'

/**
 * 值编辑器的搜索选中条目后存成的条件值。值编辑器和只按值匹配的行都从这里提交，
 * 所以一行提交的就是它的编辑器会存的。
 */
export function stringValueOf(item: SearchableItem): FilterValueString {
  return { type: 'string', value: item.label }
}

export function stringListValueOf(items: readonly SearchableItem[]): FilterValueStringList {
  return { type: 'string_list', value: items.map(item => item.label) }
}

/** 条目的 `auxiliaryData.photo` 回到实体的 `photo` 上。 */
export function entityListValueOf(items: readonly SearchableItem[]): FilterValueEntityList {
  return {
    type: 'entity_list',
    value: items.map((item) => {
      const photo = (item.auxiliaryData as { photo?: unknown } | null | undefined)?.photo
      return { id: item.id, label: item.label, ...(typeof photo === 'string' && photo !== '' ? { photo } : {}) }
    }),
  }
}
