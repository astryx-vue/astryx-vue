import type { ComputedRef, Ref } from 'vue'
import type { FieldPartStylingProps } from '../Field/fieldParts.js'
import type { SelectorRenderTriggerProps } from './types.js'
import { computed, onScopeDispose, watch } from 'vue'
import { preloadBottomSheet } from '../BottomSheet/lazyBottomSheet.js'
import { useDevWarning } from '../composables/useDevWarning.js'

const CALLER_TRIGGER_PARTS_MESSAGE
  = '`container*` and `control*` styling props have no effect with `renderTrigger` / `#trigger`: '
    + 'no Field box or control box renders. Style the control you render instead.'

function resolveElement(value: unknown): HTMLElement | null {
  if (value instanceof HTMLElement)
    return value
  if (value && typeof value === 'object' && '$el' in value) {
    const el = (value as { $el?: unknown }).$el
    return el instanceof HTMLElement ? el : null
  }
  return null
}

function isPartSet(value: unknown): boolean {
  return value != null && value !== false && value !== ''
}

export interface SelectorCustomTriggerHost {
  props: FieldPartStylingProps
  hasCallerTrigger: ComputedRef<boolean>
  triggerId: ComputedRef<string>
  listboxId: ComputedRef<string>
  sheetDialogId: ComputedRef<string>
  fieldLabelId: ComputedRef<string>
  isSheet: ComputedRef<boolean>
  sheetSlot: Readonly<Ref<HTMLElement | null>>
  isDisabled: ComputedRef<boolean>
  isReadOnly: ComputedRef<boolean>
  isLoading: ComputedRef<boolean>
  isRequired: () => boolean
  isInvalid: ComputedRef<boolean>
  isSearchTrigger: ComputedRef<boolean>
  canActivate: ComputedRef<boolean>
  isOpen: { value: boolean }
  popupKind: ComputedRef<'listbox' | 'grid' | 'dialog' | undefined>
  activeDescendant: ComputedRef<string | undefined>
  callerAriaLabel: ComputedRef<string | undefined>
  triggerLabelledBy: ComputedRef<string | undefined>
  describedBy: ComputedRef<string | undefined>
  customTriggerEl: Ref<HTMLElement | null>
  onClick: (event: MouseEvent) => void
  onKeyDown: (event: KeyboardEvent) => void
  onFocus: (event: FocusEvent) => void
  onBlur: () => void
  onPointerEnter: () => void
  onPointerLeave: () => void
  callerPointerDownCapture?: () => unknown
}

/**
 * 组装 Selector 自定义触发器（`#trigger` / `renderTrigger`）所需的绑定、
 * 开发期 `container*`/`control*` 警告以及 BottomSheet 对话框 id 绑定。
 */
export function useSelectorCustomTrigger(host: SelectorCustomTriggerHost): {
  customTriggerProps: ComputedRef<SelectorRenderTriggerProps>
} {
  useDevWarning(
    'Selector',
    CALLER_TRIGGER_PARTS_MESSAGE,
    () => host.hasCallerTrigger.value && (
      isPartSet(host.props.containerClass)
      || isPartSet(host.props.containerStyle)
      || isPartSet(host.props.controlClass)
      || isPartSet(host.props.controlStyle)
    ),
  )

  // BottomSheet 把自己的 props 落在内部 panel 上，因此把供 aria-controls 指向的 id 写到外层 dialog。
  let namedDialog: HTMLDialogElement | null = null
  const clearDialogId = (): void => {
    if (namedDialog != null) {
      namedDialog.removeAttribute('id')
      namedDialog = null
    }
  }
  watch([host.hasCallerTrigger, host.isSheet, host.sheetSlot, host.sheetDialogId], ([caller, sheet, slot, dialogId]) => {
    clearDialogId()
    if (!caller || !sheet || slot == null)
      return
    const dialog = slot.closest('dialog')
    if (dialog != null) {
      dialog.id = dialogId
      namedDialog = dialog
    }
  }, { immediate: true, flush: 'post' })
  onScopeDispose(clearDialogId)

  function setTrigger(value: unknown): void {
    host.customTriggerEl.value = resolveElement(value)
  }

  function rememberTarget(event: Event): void {
    if (event.currentTarget instanceof HTMLElement)
      host.customTriggerEl.value = event.currentTarget
  }

  function onPointerDownCapture(event: PointerEvent): void {
    if (host.canActivate.value && host.isSheet.value)
      void preloadBottomSheet()
    const caller = host.callerPointerDownCapture?.()
    if (typeof caller === 'function')
      caller(event)
  }

  function onClick(event: MouseEvent): void {
    rememberTarget(event)
    host.onClick(event)
  }

  function onFocus(event: FocusEvent): void {
    rememberTarget(event)
    host.onFocus(event)
  }

  function onPointerEnter(event: PointerEvent): void {
    rememberTarget(event)
    host.onPointerEnter()
  }

  const customTriggerProps = computed<SelectorRenderTriggerProps>(() => {
    const label = host.callerAriaLabel.value
    const labelledBy = host.triggerLabelledBy.value ?? (label == null ? host.fieldLabelId.value : undefined)
    const controls = host.isReadOnly.value
      ? undefined
      : (host.isSheet.value ? host.sheetDialogId.value : host.listboxId.value)
    return {
      'ref': setTrigger,
      'triggerRef': setTrigger,
      'id': host.triggerId.value,
      'role': host.isReadOnly.value || !host.isSearchTrigger.value ? 'combobox' : undefined,
      'aria-label': label,
      'aria-labelledby': labelledBy,
      'aria-describedby': host.describedBy.value,
      'aria-haspopup': host.popupKind.value,
      'aria-expanded': host.isReadOnly.value ? false : host.isOpen.value,
      'aria-controls': controls,
      'aria-activedescendant': !host.isSearchTrigger.value && !host.isReadOnly.value ? host.activeDescendant.value : undefined,
      'aria-readonly': host.isReadOnly.value || undefined,
      'aria-disabled': host.isDisabled.value ? 'true' : undefined,
      'aria-required': host.isRequired() && !host.isSearchTrigger.value ? true : undefined,
      'aria-invalid': host.isInvalid.value ? true : undefined,
      'aria-busy': host.isLoading.value || undefined,
      'onClick': onClick,
      'onKeydown': host.onKeyDown,
      'onFocus': onFocus,
      'onBlur': host.onBlur,
      'onPointerenter': onPointerEnter,
      'onPointerleave': host.onPointerLeave,
      'onPointerdownCapture': onPointerDownCapture,
    }
  })

  return { customTriggerProps }
}
