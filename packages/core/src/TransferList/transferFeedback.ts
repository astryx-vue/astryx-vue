/**
 * @file transferFeedback.ts
 * @input 列表根元素、已选值、搜索框，以及播报函数
 * @output useTransferFeedback：转移的播报等调用方的值体现出来再念；值变化拿走带焦点的按钮时，焦点留在列表里
 * @position TransferList 内部使用
 */
import type { Ref } from 'vue'
import { useFocusLeavingChange } from '../composables/internal/focusLeaving.js'
import { isFocusUnclaimed } from '../composables/internal/focusOwnership.js'
import { focusForLastInputTemporarily } from '../composables/internal/focusReturn.js'

type Side = 'selected' | 'available'

/** 列表请求的一次转移，等调用方的值体现出来再播报。 */
export interface PendingTransfer<T> {
  /** 这次转移添加或移除的值。 */
  readonly values: readonly T[]
  readonly isAdd: boolean
  /** 播报文字，按提交后的已选数量生成。 */
  readonly message: (count: number) => string
  /** 请求转移时的值。 */
  readonly from: readonly T[]
}

/** 带焦点的转移按钮：它在自己那一栏可用按钮里的位置。 */
interface FocusedAction {
  readonly element: Element
  readonly side: Side
  readonly index: number
}

interface NotedChange<T> {
  readonly announcement: PendingTransfer<T> | null
  readonly focus: FocusedAction | null
}

function panelIn(root: HTMLElement | null, side: Side): HTMLElement | null {
  return root?.querySelector<HTMLElement>(`.astryx-transfer-list-panel[data-side="${side}"]`) ?? null
}

/** 一栏里转移之后能接焦点的添加或移除按钮。忙碌的按钮也算：它们只是暂时不动。 */
function enabledActionsIn(panel: HTMLElement, side: Side): HTMLElement[] {
  return Array.from(panel.querySelectorAll<HTMLElement>(`[data-transfer-list-action="${side}"]:not([disabled])`))
    .filter(action => action.getAttribute('aria-disabled') !== 'true' || action.getAttribute('aria-busy') === 'true')
}

function focusedActionIn(root: HTMLElement | null): FocusedAction | null {
  const active = root == null ? null : (root.getRootNode() as Document | ShadowRoot).activeElement
  if (active == null)
    return null
  for (const side of ['selected', 'available'] as const) {
    const panel = panelIn(root, side)
    const index = panel == null ? -1 : enabledActionsIn(panel, side).indexOf(active as HTMLElement)
    if (index >= 0)
      return { element: active, side, index }
  }
  return null
}

function areOrderedValuesEqual<T>(first: readonly T[], second: readonly T[]): boolean {
  return first.length === second.length && first.every((item, index) => item === second[index])
}

export interface UseTransferFeedbackOptions<T> {
  root: Readonly<Ref<HTMLElement | null>>
  value: () => readonly T[]
  hasSearch: () => boolean
  search: () => HTMLElement | null
  announce: (message: string) => void
}

export function useTransferFeedback<T>(options: UseTransferFeedbackOptions<T>): {
  /** 请求一次转移：先记下要播报的内容，再交给 `commit`。 */
  requestTransfer: (announcement: Omit<PendingTransfer<T>, 'from'>, commit: () => void) => void
  /** 按下转移按钮时，焦点不在别处就先聚焦这个按钮，和 Chromium 里按原生按钮一样。 */
  focusPressedAction: (action: HTMLElement) => void
} {
  let pending: PendingTransfer<T> | null = null

  useFocusLeavingChange(
    options.value,
    (): NotedChange<T> | null => {
      const announcement = pending
      pending = null
      const focus = focusedActionIn(options.root.value)
      return announcement == null && focus == null ? null : { announcement, focus }
    },
    ({ announcement, focus }, committed) => {
      if (announcement != null && announcement.values.every(item => committed.includes(item) === announcement.isAdd)) {
        options.announce(announcement.message(committed.length))
      }
      else if (announcement != null && pending == null && areOrderedValuesEqual(committed, announcement.from)) {
        // 调用方重建了一份相等的值（例如进入保存中），还没答复这次转移。
        pending = announcement
      }
      if (focus == null || focus.element.isConnected)
        return
      const panel = panelIn(options.root.value, focus.side)
      const actions = panel == null ? [] : enabledActionsIn(panel, focus.side)
      const target = actions[Math.min(focus.index, actions.length - 1)] ?? (options.hasSearch() ? options.search() : panel)
      if (target != null)
        focusForLastInputTemporarily(target)
    },
  )

  function requestTransfer(announcement: Omit<PendingTransfer<T>, 'from'>, commit: () => void): void {
    pending = { ...announcement, from: [...options.value()] }
    commit()
  }

  function focusPressedAction(action: HTMLElement): void {
    const root = options.root.value
    if (root == null)
      return
    const active = (root.getRootNode() as Document | ShadowRoot).activeElement
    if (active !== action && ((active != null && root.contains(active)) || isFocusUnclaimed(root)))
      action.focus({ preventScroll: true })
  }

  return { requestTransfer, focusPressedAction }
}
