/**
 * 手势计数器：每一次新的按下或按键，计数加一。
 *
 * 同一次按压里，浏览器的点外关闭和触发器自己的 click 谁先到是没准的。
 * 比时间窗口只能猜，数手势不用猜：「属于关闭那次手势的 click」就是
 * 「计数还停在关闭那一刻的 click」，不管主线程中间卡了多久。
 *
 * 监听挂在 document 的捕获阶段，在任何处理函数读它之前先加一。第一次读的时候、或菜单触发器挂上时
 * （`listenForGestures`）按它的文档装，服务端不装。
 */

let gesture = 0
let clickedGesture: number | null = null
/** 最后一下读到的输入：一次按下或一次按键。 */
let lastInput: Event | null = null
/** 还按着的那一下的 pointerdown；抬起或取消时清掉。 */
let pressDown: PointerEvent | null = null
/** 已经有菜单接管了按压的那次手势。 */
let claimedGesture: number | null = null
/** 等着自己那次手势的 click 跑完的回调（见 `afterGestureClick`）。 */
const clickWaiters = new Set<{ gesture: number, run: () => void, isCancelled: boolean }>()

function advance(event: Event): void {
  gesture += 1
  lastInput = event
  // 新的一下按压或按键开始了，等着前一次手势 click 的回调不再听后面的 click。
  clickWaiters.clear()
  if (event.type === 'pointerdown')
    pressDown = event as PointerEvent
}

function endPress(event: PointerEvent): void {
  if (pressDown != null && event.pointerId === pressDown.pointerId)
    pressDown = null
}

function markClicked(event: MouseEvent): void {
  clickedGesture = gesture
  // 脚本派发的 click 的 detail 是 0，它不结束任何一次按压。
  if (event.detail > 0)
    runAfterClick(gesture)
}

/** 下一个任务里再跑：那时这次 click 自己的处理函数都跑完了，它们移动的焦点已经落定。 */
function runAfterClick(at: number): void {
  const due = [...clickWaiters].filter(waiter => waiter.gesture === at)
  if (due.length === 0)
    return
  for (const waiter of due)
    clickWaiters.delete(waiter)
  setTimeout(() => {
    if (gesture !== at)
      return
    for (const waiter of due) {
      if (!waiter.isCancelled)
        waiter.run()
    }
  }, 0)
}

const listened = new WeakSet<Document>()

function listen(doc: Document | undefined = typeof document === 'undefined' ? undefined : document): void {
  if (doc == null || listened.has(doc))
    return
  listened.add(doc)
  doc.addEventListener('pointerdown', advance, true)
  doc.addEventListener('keydown', advance, true)
  doc.addEventListener('pointerup', endPress, true)
  doc.addEventListener('pointercancel', endPress, true)
  // 捕获阶段，就算有人 stopPropagation 也看得见这次 click。
  doc.addEventListener('click', markClicked, true)
}

/** 菜单的触发器挂上时调：在 `doc` 上装好监听，页面上的第一次按压也记得下。 */
export function listenForGestures(doc: Document): void {
  listen(doc)
}

/** 当前这次手势的编号。两次读到同一个数，说明它们在同一次按压（或同一次按键）里。 */
export function currentGesture(): number {
  listen()
  return gesture
}

/** 当前这次手势的 click 是不是已经发生过了。 */
export function currentGestureHasClicked(): boolean {
  listen()
  return clickedGesture === gesture
}

/**
 * 在当前这次手势的 click 之后的下一个任务里调一次 `callback`。那时按下和 click 的处理函数都已经移动过焦点，
 * 手指轻点也一样（它的 click 跟在抬起后面）。只认浏览器为一次按压发的 click，不认脚本派发的。
 * 下一次按下或按键会把它丢掉：没有 click 的手势不会调它，之后的 click 也不会。
 * 这次手势的 click 已经跑过时什么都不调。返回取消函数。
 */
export function afterGestureClick(callback: () => void): () => void {
  listen()
  if (clickedGesture === gesture)
    return () => {}
  const waiter = { gesture, run: callback, isCancelled: false }
  clickWaiters.add(waiter)
  return () => {
    waiter.isCancelled = true
    clickWaiters.delete(waiter)
  }
}

/** 菜单的按压模型接管了当前这次按压：别的菜单不能再接。 */
export function claimCurrentPress(): void {
  listen()
  claimedGesture = gesture
}

/**
 * 还按着、没被任何菜单接管、而且是最后一下输入的那次鼠标按压的 pointerdown；否则 null。
 * 在这次按压下才显示出来的菜单可以把它接过来，当成按在自己触发器上的那一下。
 * 监听装上之前开始的按压、按压期间有按键、手指和笔的按压都不算。
 */
export function unclaimedMousePressInFlight(): PointerEvent | null {
  listen()
  const down = pressDown
  if (down == null || lastInput !== down || down.pointerType !== 'mouse')
    return null
  return claimedGesture === gesture ? null : down
}
