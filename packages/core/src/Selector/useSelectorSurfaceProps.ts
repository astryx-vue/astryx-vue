import type { ComputedRef, CSSProperties, Ref } from 'vue'
import type { LayerPlacement } from '../layer/position.js'
import type { SelectorDisplayRow } from './selectorOptions.js'
import type { SelectorOption, SelectorProps, SelectorSize, SelectorVariant } from './types.js'
import { computed } from 'vue'

export interface SelectorSurfacePropsOptions {
  props: SelectorProps
  isSheet: ComputedRef<boolean>
  sheetOpen: { value: boolean }
  sheetLabel: ComputedRef<string>
  teleportTarget: ComputedRef<string | HTMLElement>
  isListShown: ComputedRef<boolean>
  listboxId: ComputedRef<string>
  showEmpty: ComputedRef<boolean>
  gridMode: ComputedRef<boolean>
  fieldLabel: ComputedRef<string>
  triggerVariant: ComputedRef<SelectorVariant>
  size: ComputedRef<SelectorSize>
  position: Readonly<Ref<{ placement: LayerPlacement }>>
  listboxStyle: Readonly<{ value: CSSProperties | undefined }>
  isKeyboardHighlight: Readonly<Ref<boolean>>
  query: { value: string }
  searchPlaceholder: ComputedRef<string>
  clearLabel: ComputedRef<string>
  rows: ComputedRef<SelectorDisplayRow[]>
  activeIndex: { value: number }
  actionIndex: ComputedRef<number>
  loading: ComputedRef<boolean>
  searching: ComputedRef<boolean>
  emptyText: ComputedRef<string>
  emptySearchText: ComputedRef<string>
  isOpen: { value: boolean }
  activeDescendant: ComputedRef<string | undefined>
  selectorId: ComputedRef<string>
  disabled: ComputedRef<boolean>
  hiddenSelectLabel: ComputedRef<string>
  flatOptions: ComputedRef<SelectorOption[]>
}

/** 组装 SelectorSurface 所需的响应式 props（不含组件对象 `mark`，避免被 Vue 代理）。 */
export function useSelectorSurfaceProps(o: SelectorSurfacePropsOptions): ComputedRef<{
  isSheet: boolean
  sheetOpen: boolean
  sheetLabel: string
  teleportTarget: string | HTMLElement
  isListShown: boolean
  listboxId: string
  showEmpty: boolean
  gridMode: boolean
  fieldLabel: string
  triggerVariant: SelectorVariant
  size: SelectorSize
  placement: LayerPlacement | undefined
  listboxStyle: CSSProperties | undefined
  isKeyboardHighlight: boolean
  searchable: boolean
  isRequired: boolean
  query: string
  searchPlaceholder: string
  clearLabel: string
  rows: SelectorDisplayRow[]
  activeIndex: number
  modelValue: string | number | null
  indicatorPosition: 'start' | 'end'
  actionIndex: number
  loading: boolean
  searching: boolean
  emptyText: string
  isOpen: boolean
  activeDescendant: string | undefined
  name: string | undefined
  selectorId: string
  disabled: boolean
  hiddenSelectLabel: string
  flatOptions: SelectorOption[]
}> {
  return computed(() => ({
    isSheet: o.isSheet.value,
    sheetOpen: o.sheetOpen.value,
    sheetLabel: o.sheetLabel.value,
    teleportTarget: o.teleportTarget.value,
    isListShown: o.isListShown.value,
    listboxId: o.listboxId.value,
    showEmpty: o.showEmpty.value,
    gridMode: o.gridMode.value,
    fieldLabel: o.fieldLabel.value,
    triggerVariant: o.triggerVariant.value,
    size: o.size.value,
    placement: o.isSheet.value ? undefined : o.position.value.placement,
    listboxStyle: o.listboxStyle.value,
    isKeyboardHighlight: o.isKeyboardHighlight.value,
    searchable: Boolean(o.props.searchable),
    isRequired: Boolean(o.props.isRequired),
    query: o.query.value,
    searchPlaceholder: o.searchPlaceholder.value,
    clearLabel: o.clearLabel.value,
    rows: o.rows.value,
    activeIndex: o.activeIndex.value,
    modelValue: o.props.modelValue ?? null,
    indicatorPosition: o.props.indicatorPosition ?? 'end',
    actionIndex: o.actionIndex.value,
    loading: o.loading.value,
    searching: o.searching.value,
    emptyText: o.searching.value ? o.emptySearchText.value : o.emptyText.value,
    isOpen: o.isOpen.value,
    activeDescendant: o.activeDescendant.value,
    name: o.props.name,
    selectorId: o.selectorId.value,
    disabled: o.disabled.value,
    hiddenSelectLabel: o.hiddenSelectLabel.value,
    flatOptions: o.flatOptions.value,
  }))
}
