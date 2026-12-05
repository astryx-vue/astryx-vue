/**
 * @file inputHoldPress.ts
 * @output pressHoldFor、LATE_PRESS_MS、LATE_RELEASE_FRAMES：一个文档的按压暂挡，有浮层被挡时，拦下落进窗口的每一下
 *   手指或笔的按压，跟到它自己结束
 * @position `inputHold.ts` 的按压部分（对应上游 Layer/inputHold 的 createPressHold）
 */

import type { EndedHold, InputHoldScope, PressHold } from './inputHoldState'
import { containsAlongFlatTree } from '../utils/flatTree'
import { timeOn } from '../utils/inputAge'
import { subscribeInput } from '../utils/inputStream'
import { isNode } from '../utils/nodeType'
import { createHoldFrames, LATE_RELEASE_FRAMES } from './inputHoldFrames'
import { isInNestedLayer } from './inputHoldInert'
import { openToMouse } from './inputHoldShield'
import { held, isInputShield, liveLayers, pressHolds } from './inputHoldState'

const HELD_POINTERS: ReadonlySet<string> = new Set(['touch', 'pen'])

/** 被挡的一下结束后多久内，它的 click 和鼠标兼容事件还算它的（WebKit 在 touchend 之后才发）。 */
export const CLICK_WINDOW_MS = 800

/** 被挡的一下在暂挡结束后最多再跟多久。 */
const STRAY_PRESS_MS = 10_000

/**
 * 长任务里放开之后，暂挡期间按下的一下最晚还能来多久。主线程忙的时候，
 * 按压要等结束暂挡的那个任务跑完才派发。
 */
export const LATE_PRESS_MS = 500

export { LATE_RELEASE_FRAMES }

/** 一次结束了的暂挡，以及它期间按下的按压最晚等到什么时候。 */
interface LateWindow extends EndedHold {
  readonly until: number
}

/** 一下被挡的手指或笔的起点：它带的时间和目标。 */
interface HeldStart {
  readonly time: number
  readonly target: EventTarget | null
}

/**
 * `scope` 范围、挡着 `layer` 的暂挡挡不挡落在 `target` 上的新按压。盖满视口时按在哪都挡；
 * 退场时也是，退场浮层里面的另一个浮层除外；只挡自己那块（`'surface'`）时，只挡按在浮层上的。
 */
function isPressHeldBy(scope: InputHoldScope, layer: Element, target: EventTarget | null): boolean {
  if (scope === 'viewport')
    return true
  if (scope === 'layer')
    return !(isNode(target) && isInNestedLayer(target, layer))
  return isNode(target) && containsAlongFlatTree(layer, target)
}

const POINTER_EVENTS = ['pointerdown', 'pointermove', 'pointerup', 'pointercancel'] as const
const TOUCH_EVENTS = ['touchstart', 'touchmove', 'touchend', 'touchcancel'] as const
const PRESS_EVENTS = ['mousedown', 'mouseup', 'click', 'auxclick', 'dblclick', 'contextmenu'] as const

/** 文档的按压暂挡，没开就开起来。 */
export function pressHoldFor(doc: Document): PressHold | null {
  let hold = pressHolds.get(doc) ?? null
  if (hold == null) {
    hold = createPressHold(doc)
    if (hold != null)
      pressHolds.set(doc, hold)
  }
  return hold
}

/**
 * 有浮层被挡期间，拦下落进 `doc` 窗口的每一下手指或笔的按压，每一下都跟到它
 * 自己结束，哪怕暂挡已经放开。按压按它事件带的时间（手指落下的时刻）判断，所以
 * 暂挡期间落下、引擎在暂挡结束后才派发的一下照样挡：按时的放开之后等
 * `LATE_RELEASE_FRAMES` 个帧间隔，长任务里的放开之后等 `LATE_PRESS_MS`。手指或笔的
 * 一下有 pointerdown 和 touchstart 两个起点，时间和目标相同，第二个跟第一个的判决走。
 * 移动的鼠标从挡板穿过去。它通过共享输入流最先听到事件，被挡的事件在那里就停下：
 * 文档、元素上的监听都听不到，按压反馈和手势宿主也听不到。每个文档一份；不再挡、
 * 被挡的按压和它们的 click 都结束、也没有迟到的按压还能来之后退订。
 */
function createPressHold(doc: Document): PressHold | null {
  const view = doc.defaultView
  if (view == null)
    return null
  /** 新的按压要不要挡：直到 release。 */
  let isHolding = true
  let isListening = true
  /** 还按着的被挡按压，按 pointerId 和 touch identifier 记。 */
  const pointers = new Set<number>()
  const touches = new Set<number>()
  /** 下一个 click 属于谁：被挡的那一下，还是别的。 */
  let lastPress: 'held' | 'free' | null = null
  /** 没写指针类型的 click 在这个时刻之前都算被挡那一下的。 */
  let clickUntil = -Infinity
  /** 被挡的手指或笔起点里，另一个起点还没来的。 */
  const heldPointerStarts: HeldStart[] = []
  const heldTouchStarts: HeldStart[] = []
  /** 结束了的暂挡，它们期间按下的按压还可能迟到。 */
  const endedHolds: LateWindow[] = []
  let timer: ReturnType<typeof setTimeout> | undefined
  const unsubscribers: (() => void)[] = []

  const now = (): number => view.performance.now()
  const isPressDown = (): boolean => pointers.size > 0 || touches.size > 0
  const swallow = (event: Event): void => {
    if (event.cancelable)
      event.preventDefault()
    event.stopImmediatePropagation()
  }

  /** release 之后：最后一下被挡的按压和它的 click 结束就退订。 */
  const settle = (): void => {
    if (isHolding || !isListening)
      return
    if (timer !== undefined)
      clearTimeout(timer)
    if (isPressDown()) {
      timer = setTimeout(stop, STRAY_PRESS_MS)
      return
    }
    const lateUntil = Math.max(-Infinity, ...endedHolds.map(hold => hold.until))
    const wait = Math.max(clickUntil, lateUntil) - now()
    if (wait > 0)
      timer = setTimeout(stop, wait)
    else
      stop()
  }

  /** 还有浮层被挡吗（离开文档的不算）。 */
  const holdsNewPress = (): boolean => {
    if (isHolding)
      liveLayers(doc)
    return isHolding
  }
  const frames = createHoldFrames(view, () => isListening && holdsNewPress())

  /** 取走时间和目标都对得上、正在等的那个起点。 */
  const takeHeldStart = (starts: HeldStart[], time: number, target: EventTarget | null): boolean => {
    const index = starts.findIndex(start => start.time === time && start.target === target)
    if (index === -1)
      return false
    starts.splice(index, 1)
    return true
  }

  /** 输入发生的时刻，页面时钟上。没带时间、或者时间比现在还晚的算现在。 */
  const timeOfInput = (event: Event): number => Math.min(timeOn(view.performance, event.timeStamp) ?? now(), now())

  /** 忘掉 `isDone` 说完了的、过了等待期的、浮层已离开文档的结束暂挡。返回有没有忘掉。 */
  const forgetEndedHolds = (isDone: (hold: LateWindow) => boolean): boolean => {
    const count = endedHolds.length
    for (let index = count - 1; index >= 0; index--) {
      const hold = endedHolds[index]
      if (isDone(hold) || now() > hold.until || !hold.layer.isConnected)
        endedHolds.splice(index, 1)
    }
    return endedHolds.length < count
  }

  /** 时间不早于某次暂挡结束的输入，排在那次暂挡期间按下的每一下之后：那次不会再有迟到的了。 */
  const noteInputAt = (time: number): void => {
    if (forgetEndedHolds(hold => time >= hold.to))
      settle()
  }

  /** 在 `time` 落在 `target` 上的一下，是不是落在一次已结束、当时挡这一下的暂挡期间，而且还在等待期内。 */
  const wasHeldAt = (target: EventTarget | null, time: number): boolean => endedHolds.some(
    hold => hold.from <= time && time < hold.to && now() <= hold.until && isPressHeldBy(hold.scope, hold.layer, target),
  )

  /**
   * 落在 `target` 上的新按压要不要挡。有浮层盖满视口时，按在哪都挡，退场浮层
   * 里面的另一个浮层除外；只挡自己那块（`'surface'`）时，只挡按在浮层上的，周围页面照常。
   */
  const holdsPressAt = (target: EventTarget | null): boolean => {
    if (!holdsNewPress())
      return false
    for (const layer of liveLayers(doc)) {
      const state = held.get(layer)
      if (state == null)
        continue
      if ((state.viewport > 0 && isPressHeldBy('viewport', layer, target))
        || (state.layer > 0 && isPressHeldBy('layer', layer, target))
        || (state.surface > 0 && isPressHeldBy('surface', layer, target))) {
        return true
      }
    }
    return false
  }

  const pressEnded = (): void => {
    clickUntil = now() + CLICK_WINDOW_MS
    settle()
  }

  /** 手指或笔来了，挡板接点击；移动的鼠标来了，挡板让开。 */
  const followPointer = (pointerType: string): void => {
    for (const layer of liveLayers(doc)) {
      const state = held.get(layer)
      // 退场暂挡挡住每一种指针，挡板不给鼠标让开。
      if (state?.shield == null || state.layer > 0)
        continue
      const value = pointerType === 'mouse' ? 'none' : 'auto'
      if (state.shield.style.pointerEvents !== value)
        state.shield.style.pointerEvents = value
      openToMouse(state, doc)
    }
  }

  /**
   * 挡板给鼠标让开时，被挡的一下落到了挡板后面：把它抓到挡板上，抬起也算暂挡的，
   * 会被轻触关闭的浮层不会关掉。合成的按压没有活动指针可抓，照样吞掉。
   */
  const captureToShield = (event: PointerEvent): void => {
    if (!event.isTrusted)
      return
    const top = liveLayers(doc).at(-1)
    const shield = top == null ? null : held.get(top)?.shield
    if (shield == null || isInputShield(event.target as Node | null))
      return
    try {
      shield.setPointerCapture(event.pointerId)
    }
    catch {
      // 指针已经不在了。
    }
  }

  /** 更早按下那一下的口子跟着它走，抬起时合上。输入流已经先记下了这次的位置。 */
  const followEarlierPress = (event: PointerEvent): void => {
    const { pointerId, type } = event
    for (const layer of liveLayers(doc)) {
      const state = held.get(layer)
      if (state == null || !state.pressOpenings.has(pointerId))
        continue
      if (type === 'pointerup' || type === 'pointercancel')
        state.pressOpenings.delete(pointerId)
      openToMouse(state, doc)
    }
  }

  const onPointer = (event: PointerEvent): boolean => {
    const { pointerId, pointerType, type } = event
    const time = timeOfInput(event)
    noteInputAt(time)
    if (HELD_POINTERS.has(pointerType) && type !== 'pointerdown' && !pointers.has(pointerId))
      followEarlierPress(event)
    // 手指或笔让挡板接点击；只有不按键移动的鼠标让它让开。这样从挡板上开始的
    // 鼠标按压一直归挡板，否则它的 click 会落到两个目标的共同祖先上——对话框会当成点遮罩。
    const isFollowed = HELD_POINTERS.has(pointerType)
      ? type === 'pointerdown' || type === 'pointermove'
      : pointerType === 'mouse' && type === 'pointermove' && event.buttons === 0
    if (isFollowed && holdsNewPress())
      followPointer(pointerType)
    if (type === 'pointerdown') {
      const isFingerOrPen = HELD_POINTERS.has(pointerType)
      const followsHeldTouch = isFingerOrPen && takeHeldStart(heldTouchStarts, time, event.target)
      const isHeld = followsHeldTouch || (isFingerOrPen && (holdsPressAt(event.target) || wasHeldAt(event.target, time)))
      if (!isHeld) {
        // 鼠标的按压，或暂挡之后的按压：它的 click 归它自己。
        pointers.delete(pointerId)
        lastPress = 'free'
        clickUntil = -Infinity
        settle()
        return false
      }
      pointers.add(pointerId)
      if (!followsHeldTouch)
        heldPointerStarts.push({ time, target: event.target })
      lastPress = 'held'
      // 迟到的一下也跟到它结束：按着的时候不退订。
      settle()
      captureToShield(event)
    }
    else if (!pointers.has(pointerId)) {
      return false
    }
    // 取消这一下，浏览器就不发鼠标兼容事件，也就不会因此挪焦点。
    swallow(event)
    if (type === 'pointerup' || type === 'pointercancel') {
      pointers.delete(pointerId)
      pressEnded()
    }
    return true
  }

  const onTouch = (event: TouchEvent): boolean => {
    const { changedTouches, touches: down, type } = event
    const time = timeOfInput(event)
    noteInputAt(time)
    const changed = Array.from(changedTouches)
    if (type === 'touchstart') {
      // 屏幕上已经没有的被挡触点，是没被听到就结束了的（它的目标挡板放开时已经离开文档）。
      const live = new Set(Array.from(down, touch => touch.identifier))
      for (const identifier of touches) {
        if (!live.has(identifier))
          touches.delete(identifier)
      }
      const followers = changed.filter(touch => takeHeldStart(heldPointerStarts, time, touch.target))
      const heldTouches = changed.filter(touch => followers.includes(touch) || holdsPressAt(touch.target) || wasHeldAt(touch.target, time))
      if (heldTouches.length === 0) {
        for (const touch of changed)
          touches.delete(touch.identifier)
        lastPress = 'free'
        clickUntil = -Infinity
        settle()
        return false
      }
      for (const touch of heldTouches) {
        touches.add(touch.identifier)
        if (!followers.includes(touch))
          heldTouchStarts.push({ time, target: touch.target })
      }
      lastPress = 'held'
      settle()
      // 不取消：取消 touchstart 会连页面的双指缩放一起取消。
      event.stopImmediatePropagation()
      return true
    }
    if (!changed.some(touch => touches.has(touch.identifier)))
      return false
    if (type === 'touchmove') {
      event.stopImmediatePropagation()
      // 单指拖不动页面；双指照样能缩放。
      if (down.length === 1 && event.cancelable)
        event.preventDefault()
      return true
    }
    // 取消掉的 touchend 不再发 click 和鼠标兼容事件。
    swallow(event)
    for (const touch of changed)
      touches.delete(touch.identifier)
    pressEnded()
    return true
  }

  const onPress = (event: MouseEvent): boolean => {
    noteInputAt(timeOfInput(event))
    // 键盘或辅助技术发的 click 不算按压。
    if (event.detail === 0)
      return false
    // 写了指针类型的 click 按那个指针判断；鼠标兼容事件、当普通鼠标事件发的 click 归最后一下。
    const { pointerType } = event as Partial<PointerEvent>
    const isHeldPress = lastPress === 'held'
      && (pointerType == null || pointerType === '' || HELD_POINTERS.has(pointerType))
    if (isHeldPress && (isPressDown() || now() <= clickUntil)) {
      swallow(event)
      return true
    }
    return false
  }

  const pressHold: PressHold = {
    hold() {
      frames.start(!isHolding)
      isHolding = true
      if (timer !== undefined) {
        clearTimeout(timer)
        timer = undefined
      }
    },
    release() {
      if (!isHolding)
        return
      isHolding = false
      frames.stop()
      settle()
    },
    holds: pointerId => pointers.has(pointerId),
    ended(hold) {
      forgetEndedHolds(() => false)
      if (!hold.layer.isConnected)
        return
      const wait = frames.isAfterLongTask() ? LATE_PRESS_MS : LATE_RELEASE_FRAMES * frames.interval()
      endedHolds.push({ ...hold, until: hold.to + wait })
    },
  }
  function stop(): void {
    if (!isListening)
      return
    isListening = false
    if (pressHolds.get(doc) === pressHold)
      pressHolds.delete(doc)
    if (timer !== undefined)
      clearTimeout(timer)
    frames.stop()
    endedHolds.length = 0
    heldPointerStarts.length = 0
    heldTouchStarts.length = 0
    for (const unsubscribe of unsubscribers.splice(0))
      unsubscribe()
  }

  // touchstart 和 touchcancel 从不取消，订阅时保持被动。暂挡最先听到每个事件，
  // 被挡的事件到不了别的订阅者。
  unsubscribers.push(
    ...POINTER_EVENTS.map(type => subscribeInput(view, type, onPointer, { cancels: true, first: true })),
    ...TOUCH_EVENTS.map(type => subscribeInput(view, type, onTouch, {
      cancels: type === 'touchmove' || type === 'touchend',
      first: true,
    })),
    ...PRESS_EVENTS.map(type => subscribeInput(view, type, onPress as (event: Event) => boolean, { cancels: true, first: true })),
  )

  frames.start(false)
  return pressHold
}
