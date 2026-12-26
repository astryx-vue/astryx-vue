import type { Component, ComputedRef, CSSProperties, Ref } from 'vue'
import type { FieldControlState } from '../composables/useFieldControlState.js'
import type { LayerPlacement } from '../layer/position.js'
import type { SelectorDisplayRow } from './selectorOptions.js'
import type { SelectorOption, SelectorProps, SelectorRenderTriggerProps, SelectorSize, SelectorVariant } from './types.js'
import { computed } from 'vue'
import { useSelectorCustomTrigger } from './useSelectorCustomTrigger.js'
import { useSelectorSurfaceProps } from './useSelectorSurfaceProps.js'

export interface SelectorBindingsOptions {
  props: SelectorProps
  attrs: Record<string, unknown>
  hasCallerTrigger: ComputedRef<boolean>
  selectorId: ComputedRef<string>
  listboxId: ComputedRef<string>
  sheetDialogId: ComputedRef<string>
  fieldLabelId: ComputedRef<string>
  isSheet: ComputedRef<boolean>
  sheetOpen: { value: boolean }
  sheetLabel: ComputedRef<string>
  sheetSlot: Readonly<Ref<HTMLElement | null>>
  teleportTarget: ComputedRef<string | HTMLElement>
  isListShown: ComputedRef<boolean>
  showEmpty: ComputedRef<boolean>
  position: Readonly<Ref<{ placement: LayerPlacement }>>
  listboxStyle: Readonly<{ value: CSSProperties | undefined }>
  isKeyboardHighlight: Readonly<Ref<boolean>>
  displayRows: ComputedRef<SelectorDisplayRow[]>
  isSearching: ComputedRef<boolean>
  isSearchTrigger: ComputedRef<boolean>
  triggerVariant: ComputedRef<SelectorVariant>
  size: ComputedRef<SelectorSize>
  control: FieldControlState
  customTriggerEl: Ref<HTMLElement | null>
  flatOptions: ComputedRef<SelectorOption[]>
  aria: {
    fieldLabel: ComputedRef<string>
    statusType: ComputedRef<string>
    callerAriaLabel: ComputedRef<string | undefined>
    triggerLabelledBy: ComputedRef<string | undefined>
    describedBy: ComputedRef<string | undefined>
  }
  combobox: {
    searchQuery: { value: string }
    activeIndex: { value: number }
    isOpen: { value: boolean }
  }
  texts: {
    resolvedPlaceholder: ComputedRef<string>
    resolvedSearchPlaceholder: ComputedRef<string>
    resolvedClearLabel: ComputedRef<string>
    resolvedEmptyText: ComputedRef<string>
    resolvedEmptySearchText: ComputedRef<string>
  }
  popup: {
    gridMode: ComputedRef<boolean>
    popupKind: ComputedRef<'listbox' | 'grid' | 'dialog' | undefined>
    actionGrid: {
      column: Readonly<Ref<'option' | 'action'>>
      activeDescendant: ComputedRef<string | undefined>
    }
  }
  handlers: {
    onClick: (event: MouseEvent) => void
    onKeyDown: (event: KeyboardEvent) => void
    onFocus: (event: FocusEvent) => void
    onBlur: () => void
    onPointerEnter: () => void
    onPointerLeave: () => void
  }
}

/** 汇总 Selector 自定义触发器与弹层表面 props，避免主文件膨胀。 */
export function useSelectorBindings(o: SelectorBindingsOptions): {
  customTriggerProps: ComputedRef<SelectorRenderTriggerProps>
  triggerView: Component
  surfaceProps: ReturnType<typeof useSelectorSurfaceProps>
} {
  const { customTriggerProps } = useSelectorCustomTrigger({
    props: o.props,
    hasCallerTrigger: o.hasCallerTrigger,
    triggerId: o.selectorId,
    listboxId: o.listboxId,
    sheetDialogId: o.sheetDialogId,
    fieldLabelId: o.fieldLabelId,
    isSheet: o.isSheet,
    sheetSlot: o.sheetSlot,
    isDisabled: o.control.isDisabled,
    isReadOnly: o.control.isReadOnly,
    isLoading: o.control.isLoading,
    isRequired: () => Boolean(o.props.isRequired),
    isInvalid: computed(() => o.aria.statusType.value === 'error'),
    isSearchTrigger: o.isSearchTrigger,
    canActivate: o.control.canActivate,
    isOpen: o.combobox.isOpen,
    popupKind: o.popup.popupKind,
    activeDescendant: o.popup.actionGrid.activeDescendant,
    callerAriaLabel: o.aria.callerAriaLabel,
    triggerLabelledBy: o.aria.triggerLabelledBy,
    describedBy: o.aria.describedBy,
    customTriggerEl: o.customTriggerEl,
    ...o.handlers,
    callerPointerDownCapture: () => o.attrs.onPointerdownCapture,
  })
  const triggerView: Component = () => o.props.renderTrigger?.(customTriggerProps.value) ?? null
  const surfaceProps = useSelectorSurfaceProps({
    props: o.props,
    isSheet: o.isSheet,
    sheetOpen: o.sheetOpen,
    sheetLabel: o.sheetLabel,
    teleportTarget: o.teleportTarget,
    isListShown: o.isListShown,
    listboxId: o.listboxId,
    showEmpty: o.showEmpty,
    gridMode: o.popup.gridMode,
    fieldLabel: o.aria.fieldLabel,
    triggerVariant: o.triggerVariant,
    size: o.size,
    position: o.position,
    listboxStyle: o.listboxStyle,
    isKeyboardHighlight: o.isKeyboardHighlight,
    query: o.combobox.searchQuery,
    searchPlaceholder: o.texts.resolvedSearchPlaceholder,
    clearLabel: o.texts.resolvedClearLabel,
    rows: o.displayRows,
    activeIndex: o.combobox.activeIndex,
    actionIndex: computed(() => o.popup.actionGrid.column.value === 'action' ? o.combobox.activeIndex.value : -1),
    loading: o.control.isLoading,
    searching: o.isSearching,
    emptyText: o.texts.resolvedEmptyText,
    emptySearchText: o.texts.resolvedEmptySearchText,
    isOpen: o.combobox.isOpen,
    activeDescendant: o.popup.actionGrid.activeDescendant,
    selectorId: o.selectorId,
    disabled: o.control.isDisabled,
    hiddenSelectLabel: computed(() => o.props.label || o.texts.resolvedPlaceholder.value),
    flatOptions: o.flatOptions,
  })
  return { customTriggerProps, triggerView, surfaceProps }
}
