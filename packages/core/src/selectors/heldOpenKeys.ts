import { isShortcutChord } from '../composables/internal/typeaheadText.js'
import { isImeKeyEvent } from '../utils/ime.js'

/** 在打开的列表里移动高亮的键。 */
const HIGHLIGHT_KEYS: ReadonlySet<string> = new Set(['ArrowDown', 'ArrowUp', 'Home', 'End', 'PageUp', 'PageDown'])

export interface HeldOpenState {
  /** 列表已经打开。 */
  isOpen: boolean
  /** 打开的列表已经在页面上；底部弹层还在加载时为假。 */
  isListShown: boolean
  /** 列表是带选项操作的网格。 */
  isGrid: boolean
}

/**
 * 打开后列表还没出现（底部弹层还在加载）时，要拦下的按键：移动高亮的键、网格里的左右方向键，
 * 以及类型跳转的字母。这时看不到任何选项，弹层出现时停在打开时的那一项；被拦下的字母也不进类型跳转的缓冲。
 */
export function isHeldOpenKey(event: KeyboardEvent, state: HeldOpenState): boolean {
  if (!state.isOpen || state.isListShown || isImeKeyEvent(event))
    return false
  if (HIGHLIGHT_KEYS.has(event.key))
    return true
  if (state.isGrid && (event.key === 'ArrowLeft' || event.key === 'ArrowRight'))
    return true
  return event.key.length === 1 && event.key !== ' ' && !isShortcutChord(event)
}

/** 包一层按键处理：列表还没出现时拦下 `isHeldOpenKey` 认定的键，其余照常交给 `handler`。 */
export function holdKeysWhileListLoads(
  state: () => HeldOpenState,
  handler: (event: KeyboardEvent) => void,
): (event: KeyboardEvent) => void {
  return (event) => {
    if (isHeldOpenKey(event, state())) {
      event.preventDefault()
      return
    }
    handler(event)
  }
}
