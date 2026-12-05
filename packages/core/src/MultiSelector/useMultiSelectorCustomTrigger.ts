import type { ComputedRef } from 'vue'
import type { MultiSelectorTriggerProps } from './types.js'
import { computed } from 'vue'

export interface MultiSelectorCustomTriggerHost {
  triggerId: string
  listboxId: string
  readOnlyId: string
  label: () => string | undefined
  /** 调用方写在 MultiSelector 上的 aria-label / aria-labelledby。 */
  attrs: Record<string, unknown>
  isDisabled: ComputedRef<boolean>
  isReadOnly: ComputedRef<boolean>
  isLoading: ComputedRef<boolean>
  canActivate: ComputedRef<boolean>
  isOpen: { value: boolean }
  popupKind: ComputedRef<'listbox' | 'grid' | 'dialog'>
  onClick: (event: MouseEvent) => void
  onKeyDown: (event: KeyboardEvent) => void
  onFocus: (event: FocusEvent) => void
  setTrigger: (element: unknown) => void
}

/**
 * `trigger` 插槽拿到的绑定。只读时控件不再声称有弹出面板，而是一个只读的
 * combobox：没有标签可用时以字段的 label 命名，并由一段隐藏的「只读」说明描述。
 */
export function useMultiSelectorCustomTrigger(host: MultiSelectorCustomTriggerHost): ComputedRef<MultiSelectorTriggerProps> {
  /**
   * 自制控件在禁用、只读（含 InputGroup 带来的禁用）时仍可聚焦，但调用方绑在同一个
   * 元素上的点击和按键处理也不该运行：先到的这一份把事件整个拦下。
   */
  function onClick(event: MouseEvent): void {
    if (!host.canActivate.value)
      event.stopImmediatePropagation()
    host.onClick(event)
  }

  function onKeyDown(event: KeyboardEvent): void {
    if (!host.canActivate.value && event.key !== 'Tab')
      event.stopImmediatePropagation()
    host.onKeyDown(event)
  }

  return computed<MultiSelectorTriggerProps>(() => {
    const shared = {
      'id': host.triggerId,
      'onClick': onClick,
      'onKeyDown': onKeyDown,
      'onFocus': host.onFocus,
      'aria-disabled': host.isDisabled.value ? 'true' as const : undefined,
      'aria-busy': host.isLoading.value ? true as const : undefined,
      'triggerRef': host.setTrigger,
    }
    if (!host.isReadOnly.value) {
      return {
        ...shared,
        'aria-haspopup': host.popupKind.value,
        'aria-expanded': host.isOpen.value,
        'aria-controls': host.listboxId,
      }
    }
    const ariaLabel = host.attrs['aria-label']
    const labelledBy = host.attrs['aria-labelledby']
    return {
      ...shared,
      'role': 'combobox',
      'aria-label': typeof ariaLabel === 'string' && ariaLabel !== ''
        ? ariaLabel
        : typeof labelledBy === 'string' && labelledBy !== '' ? undefined : host.label(),
      'aria-labelledby': typeof labelledBy === 'string' && labelledBy !== '' ? labelledBy : undefined,
      'aria-describedby': host.readOnlyId,
      'aria-readonly': 'true',
      'aria-expanded': false,
    }
  })
}
