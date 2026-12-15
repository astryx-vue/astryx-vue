/**
 * @file useAddScrollAnchor.ts
 * @input 「添加」所在的那一行、新记录待聚焦的第一个字段
 * @output `useAddScrollAnchor`：鼠标点「添加」后，新记录插进来时把「添加」留在指针下
 * @position ListInput 内部。和上游 ListInput 的 Add 滚动锚定对应
 */
import { onBeforeUnmount } from 'vue'
import { scrollingAncestors } from '../utils/scrollingAncestor.js'

/** 一次等着锚定的添加：按下时「添加」的顶边、应用这次添加后应有的键，以及新记录的键。 */
interface PendingAnchor {
  addTop: number
  expectedKeys: string[]
  itemKey: string
}

export interface AddScrollAnchorOptions {
  /** 「添加」所在的那一行，量它的顶边。 */
  addAction: () => HTMLElement | null
  /**
   * 这条新记录的添加请求还等着把焦点移到它的第一个字段时，交出那个字段，并拿走这次移焦点：
   * 改动落地时不再移。没有可交的就返回 null。
   */
  claimFirstField: (itemKey: string) => HTMLElement | null
  /** 现在能不能添加：禁用、加载中或到了上限时不能。 */
  canAdd: () => boolean
}

export interface AddScrollAnchor {
  onPointerDown: (event: PointerEvent) => void
  onPointerCancel: () => void
  /** 在发出添加时调用：鼠标点的（`detail` 大于 0）才锚定，键盘的不锚定。 */
  prepare: (event: MouseEvent, expectedKeys: string[], itemKey: string) => void
  /** 值渲染进 DOM 之后、播报和移焦点之前调用。 */
  settle: (keys: string[]) => void
}

/** 纵向上被哪一层裁剪容器或视口挡住了一半以上（按中线算）。 */
function isVerticallyPerceivable(element: HTMLElement): boolean {
  const view = element.ownerDocument.defaultView
  if (view == null)
    return true
  const bounds = element.getBoundingClientRect()
  let visibleTop = 0
  let visibleBottom = view.innerHeight || element.ownerDocument.documentElement.clientHeight
  for (let current = element.parentElement; current != null; current = current.parentElement) {
    const overflowY = view.getComputedStyle(current).overflowY
    if (['auto', 'scroll', 'overlay', 'hidden', 'clip'].includes(overflowY)) {
      const contentTop = current.getBoundingClientRect().top + current.clientTop
      visibleTop = Math.max(visibleTop, contentTop)
      visibleBottom = Math.min(visibleBottom, contentTop + current.clientHeight)
    }
  }
  const center = (bounds.top + bounds.bottom) / 2
  return center >= visibleTop && center <= visibleBottom
}

/** 立即滚动 `delta`：`instant` 压过页面的 `scroll-behavior: smooth`，不往滚动容器上写样式。 */
function scrollByInstantly(scrollRoot: HTMLElement | null, view: Window, delta: number): void {
  const options: ScrollToOptions = { top: delta, behavior: 'instant' }
  if (scrollRoot == null)
    view.scrollBy(options)
  else if (typeof scrollRoot.scrollBy === 'function')
    scrollRoot.scrollBy(options)
  else
    scrollRoot.scrollTop += delta
}

/**
 * 鼠标点「添加」时，新记录插在「添加」上方，会把按钮推离指针。新记录挂上后，从最近的滚动容器往外，
 * 逐层把「添加」滚回按下时的位置（内层滚到头剩下的差交给外层，最后交给视口），新记录的第一个字段
 * 不滚动地拿到焦点。字段被挡住一半以上时，让字段露出来优先于留在指针下。浏览器自己的滚动锚定和
 * 聚焦跑完后，下一帧再复查一次。
 *
 * 按下时量的位置优先：按下之后失焦触发的校验可能先改了布局。同一个任务里没应用的添加不再锚定，
 * 之后才到的受控值不能沿用那次点击量到的指针位置。
 */
export function useAddScrollAnchor(options: AddScrollAnchorOptions): AddScrollAnchor {
  let pointerTop: number | null = null
  let pending: PendingAnchor | null = null
  let frame: { view: Window, id: number } | null = null

  function cancelFrame(): void {
    frame?.view.cancelAnimationFrame(frame.id)
    frame = null
  }
  onBeforeUnmount(cancelFrame)

  function onPointerDown(event: PointerEvent): void {
    pointerTop = event.button === 0 && event.isPrimary && options.canAdd()
      ? options.addAction()?.getBoundingClientRect().top ?? null
      : null
  }

  function onPointerCancel(): void {
    pointerTop = null
  }

  function prepare(event: MouseEvent, expectedKeys: string[], itemKey: string): void {
    const addAction = options.addAction()
    const top = pointerTop
    pointerTop = null
    if (event.detail <= 0 || addAction == null) {
      pending = null
      return
    }
    const anchor: PendingAnchor = { addTop: top ?? addAction.getBoundingClientRect().top, expectedKeys, itemKey }
    pending = anchor
    addAction.ownerDocument.defaultView?.setTimeout(() => {
      if (pending === anchor)
        pending = null
    }, 0)
  }

  function preserveAddPosition(addAction: HTMLElement, addTop: number, view: Window): void {
    for (const scrollRoot of scrollingAncestors(addAction)) {
      const delta = addAction.getBoundingClientRect().top - addTop
      if (Math.abs(delta) < 0.5)
        break
      scrollByInstantly(scrollRoot, view, delta)
    }
    const delta = addAction.getBoundingClientRect().top - addTop
    if (Math.abs(delta) >= 0.5)
      scrollByInstantly(null, view, delta)
  }

  function settle(keys: string[]): void {
    const anchor = pending
    if (anchor == null || !keys.includes(anchor.itemKey))
      return
    pending = null
    const addAction = options.addAction()
    const view = addAction?.ownerDocument.defaultView
    const matchesValue = keys.length === anchor.expectedKeys.length
      && keys.every((key, index) => key === anchor.expectedKeys[index])
    if (!matchesValue || addAction == null || view == null)
      return

    const focusTarget = options.claimFirstField(anchor.itemKey)
    focusTarget?.focus({ preventScroll: true })

    preserveAddPosition(addAction, anchor.addTop, view)
    if (focusTarget != null && !isVerticallyPerceivable(focusTarget)) {
      focusTarget.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
      return
    }
    cancelFrame()
    frame = {
      view,
      id: view.requestAnimationFrame(() => {
        frame = null
        if (addAction.isConnected)
          preserveAddPosition(addAction, anchor.addTop, view)
      }),
    }
  }

  return { onPointerDown, onPointerCancel, prepare, settle }
}
