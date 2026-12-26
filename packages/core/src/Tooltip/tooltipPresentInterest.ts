import type { InjectionKey } from 'vue'
import { sharedWeakMap } from '../utils/sharedRealm.js'

/**
 * 让提示挂载的那次交互：鼠标或笔还停在锚点上的悬停、一次轻点，或锚点里的焦点。
 * 没有时为 `null`。
 */
export type TooltipPresentInterest = 'hover' | 'tap' | 'focus' | null

/**
 * 截断文字等到第一次悬停、轻点或聚焦才挂载提示。这次交互先存在这里，
 * 提示的触发器接上后读一次、标成已读，所以之后再挂载一次也不会自己打开。
 */
export interface TooltipPresentInterestState {
  interest: TooltipPresentInterest
  /** 轻点时的那次按下事件，交给提示按触摸规则判断。 */
  tapEvent: Event | null
  isRead: boolean
}

/** 仅库内部使用，不从 Tooltip 入口导出。 */
export const tooltipPresentInterestKey: InjectionKey<TooltipPresentInterestState> = Symbol('astryx-tooltip-present-interest')

export interface PresentInterestAnswers {
  hover: () => void
  tap: (tapEvent: Event | null) => void
  /** 焦点还在触发器里时才调用，参数是持有焦点的元素。 */
  focus: (focused: HTMLElement) => void
}

/** 提示的触发器刚接上：按提示自己的规则回应让它挂载的那次交互，只回应一次。 */
export function answerPresentInterest(
  state: TooltipPresentInterestState | null,
  trigger: HTMLElement,
  answers: PresentInterestAnswers,
): void {
  if (state == null || state.isRead)
    return
  state.isRead = true
  const { interest, tapEvent } = state
  state.tapEvent = null
  if (interest === 'hover') {
    answers.hover()
  }
  else if (interest === 'tap') {
    answers.tap(tapEvent)
  }
  else if (interest === 'focus') {
    const focused = trigger.ownerDocument.activeElement
    if (focused instanceof HTMLElement && trigger.contains(focused))
      answers.focus(focused)
  }
}

/** 一条 Astryx Tooltip 在触发元素上的登记。 */
interface TooltipTriggerEntry {
  /** 这个 Tooltip 此刻能否被键盘焦点打开。 */
  opensOnFocus: () => boolean
  /** 触发元素 `aria-describedby` 中该 Tooltip 使用的 ID。 */
  descriptionId: string
}

/**
 * 记录调用方描述性 Tooltip 的触发元素。Core 组件自己为截断文字挂载的提示
 *（带 `tooltipPresentInterestKey`）不登记在这里。
 */
const tooltipTriggers = sharedWeakMap<Element, Set<TooltipTriggerEntry>>(
  'tooltip/tooltip-present-interest/tooltip-triggers',
  1,
)

/** 将 `element` 登记为 Tooltip 的触发元素，调用返回函数取消登记。 */
export function registerTooltipTrigger(
  element: Element,
  opensOnFocus: () => boolean,
  descriptionId: string,
): () => void {
  let entries = tooltipTriggers.get(element)
  if (entries == null) {
    entries = new Set()
    tooltipTriggers.set(element, entries)
  }
  const entry: TooltipTriggerEntry = { opensOnFocus, descriptionId }
  entries.add(entry)
  return () => {
    entries.delete(entry)
  }
}

/**
 * 触发元素上是否存在此刻可由键盘焦点打开的调用方 Tooltip
 *（包括因重复触发器名称而未写 `aria-describedby` 的 Tooltip）。
 */
export function hasTooltipTrigger(element: Element): boolean {
  const entries = tooltipTriggers.get(element)
  return entries != null && [...entries].some(entry => entry.opensOnFocus())
}

/** 触发元素上已登记的 Astryx Tooltip 的描述 ID 集合。 */
export function recordedTooltipDescriptionIds(element: Element): Set<string> {
  const entries = tooltipTriggers.get(element)
  return new Set(entries == null ? [] : [...entries].map(e => e.descriptionId))
}
