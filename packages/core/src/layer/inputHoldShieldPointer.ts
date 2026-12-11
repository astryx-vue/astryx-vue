/**
 * @file inputHoldShieldPointer.ts
 * @output followPointer、captureToShield、followEarlierPress：按压暂挡里挡板跟着指针的三件事——
 *   手指或笔来了接点击、鼠标移动时让开；让开时落到挡板后面的那一下抓回挡板；更早按下那一下的口子跟着它走
 * @position `inputHoldPress.ts` 用；挡板本身在 `inputHoldShield.ts`
 */

import { openToMouse } from './inputHoldShield'
import { held, isInputShield, liveLayers } from './inputHoldState'

/** 手指或笔来了，挡板接点击；移动的鼠标来了，挡板让开。 */
export function followPointer(doc: Document, pointerType: string): void {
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
export function captureToShield(doc: Document, event: PointerEvent): void {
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
export function followEarlierPress(doc: Document, event: PointerEvent): void {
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
