import { holdKeysWhileListLoads } from '../selectors/heldOpenKeys.js'
import { consumeWhileDisabled } from '../utils/disabledInteraction.js'

export interface MultiSelectorTriggerEventsOptions {
  isDisabled: () => boolean
  canActivate: () => boolean
  isOpen: () => boolean
  isListShown: () => boolean
  isGrid: () => boolean
  toggle: () => void
  onMenuKeyDown: (event: KeyboardEvent) => void
  onFocus: (event: FocusEvent) => void
  emitClick: (event: MouseEvent) => void
  emitKeydown: (event: KeyboardEvent) => void
}

export interface MultiSelectorTriggerEvents {
  onClick: (event: MouseEvent) => void
  onFocus: (event: FocusEvent) => void
  onKeyDown: (event: KeyboardEvent) => void
}

/**
 * MultiSelector 触发器（自带的和自定义插槽里的）的点击、聚焦和按键。
 * 禁用态用 `aria-disabled` 表达，触发器仍留在 Tab 序列里（spec:AST-085 FR1）。
 * 原生 `disabled` 不会派发事件，换成 aria 之后要自己挡住指针和按键（FR2）。
 * 列表还在加载、没画出来时，方向键和 Enter 先按住，等列表到了再处理。
 */
export function useMultiSelectorTriggerEvents(options: MultiSelectorTriggerEventsOptions): MultiSelectorTriggerEvents {
  const onHeldMenuKeyDown = holdKeysWhileListLoads(
    () => ({ isOpen: options.isOpen(), isListShown: options.isListShown(), isGrid: options.isGrid() }),
    options.onMenuKeyDown,
  )

  function onClick(event: MouseEvent): void {
    if (consumeWhileDisabled(event, options.isDisabled()))
      return
    if (options.canActivate())
      options.toggle()
    options.emitClick(event)
  }

  function onKeyDown(event: KeyboardEvent): void {
    if (consumeWhileDisabled(event, options.isDisabled()))
      return
    onHeldMenuKeyDown(event)
    if (!event.defaultPrevented)
      options.emitKeydown(event)
  }

  return { onClick, onFocus: options.onFocus, onKeyDown }
}
