/**
 * @file useListInputPendingChanges.ts
 * @input ListInput 的值、记录的键、读屏播报 `announce`，以及改动落地后该聚焦的元素
 * @output `useListInputPendingChanges`：ListInput 向使用方要的添加和删除。`requestChange` 记下一次请求；
 *   值渲染进 DOM 后由 `applyChanges` 找出使用方传回的值应用了的请求，这时才播报，并为最新应用的那次移动焦点
 * @position ListInput 内部。ListInput 是受控的，它要的改动只有使用方提交值之后才算数
 */
import { isFocusDetached } from '../composables/internal/focusReturn.js'

/** 改动落地后焦点去哪：新记录的第一个字段、某条记录的删除按钮，或「添加」。 */
export type PendingFocus
  = | { target: 'add' }
    | { target: 'first-field', itemKey: string }
    | { target: 'remove', itemKey: string, removedIndex: number }

/** ListInput 向使用方要的一次改动，等值里真的应用了才播报、才移焦点。 */
export interface PendingChange {
  type: 'add' | 'remove'
  /** 拿应用这次改动的值里的全部键，算出要播报的话。 */
  announcement: (keys: string[]) => string
  /** 请求那一刻的焦点。落地时焦点已被用户移到文档别处，就不抢。 */
  focusedBefore: Element | null
  /** 「添加」的滚动锚定已经把焦点移到新记录时为 null。 */
  focus: PendingFocus | null
}

export interface UseListInputPendingChangesOptions {
  announce: (message: string) => void
  /** 列表所在的文档。 */
  ownerDocument: () => Document
  /** 改动落地后要聚焦的元素，这时才读。 */
  resolveFocus: (focus: PendingFocus, keys: string[]) => HTMLElement | null
}

export interface ListInputPendingChanges {
  /** 记下一次请求。同一条记录只留最新的那次。 */
  requestChange: (itemKey: string, change: PendingChange) => void
  /** 这条记录还没落地的请求；没有时为 undefined。 */
  pendingChange: (itemKey: string) => PendingChange | undefined
  /** 值渲染进 DOM 之后调用：找出这次值应用了的请求，逐个播报，并为最新的那次移焦点。 */
  applyChanges: (keys: string[]) => void
}

/**
 * 让焦点和读屏播报跟着使用方的值走。每次请求等它自己的记录：新增在键出现时算应用，
 * 删除在键消失时算应用。使用方可以晚些、按任意顺序应用，也可以重排或替换别的记录；
 * 拒绝的改动不播报，也不移焦点。
 */
export function useListInputPendingChanges(options: UseListInputPendingChangesOptions): ListInputPendingChanges {
  /** 每条记录只留一次请求，最新的排在最后。 */
  const pendingChanges = new Map<string, PendingChange>()

  function requestChange(itemKey: string, change: PendingChange): void {
    pendingChanges.delete(itemKey)
    pendingChanges.set(itemKey, change)
  }

  // 值渲染进 DOM 之后才调：新记录的字段、下一条的删除按钮这时才在。
  function applyChanges(keys: string[]): void {
    if (pendingChanges.size === 0)
      return
    let latestApplied: PendingChange | null = null
    for (const [itemKey, change] of pendingChanges) {
      if (keys.includes(itemKey) === (change.type === 'add')) {
        pendingChanges.delete(itemKey)
        options.announce(change.announcement(keys))
        latestApplied = change
      }
    }
    const focus = latestApplied?.focus
    if (latestApplied == null || focus == null)
      return
    const doc = options.ownerDocument()
    // 用户自己把焦点移到列表所在文档别处的，留在那里。
    if (doc.activeElement !== latestApplied.focusedBefore && !isFocusDetached(doc))
      return
    options.resolveFocus(focus, keys)?.focus()
  }

  return { requestChange, pendingChange: itemKey => pendingChanges.get(itemKey), applyChanges }
}
