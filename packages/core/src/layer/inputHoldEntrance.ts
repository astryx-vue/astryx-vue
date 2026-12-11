/**
 * @file inputHoldEntrance.ts
 * @input 一次呈现暂挡、它等的东西（promise 或动画句柄）、进场是谁（元素或它的动画）
 * @output trackPresentation、endEnteredPresentations：进场在屏幕上播完之后的第一帧起，
 *   呈现暂挡就结束，哪怕页面的计时器和暂挡自己的放开迟到
 * @position `inputHold.ts` 的进场终点部分（对应上游 Layer/inputHold 的 entranceEndOf 到 armEntranceEnd）
 */

import type { InputHoldEnd } from './inputHoldState'
import { curveEnds } from '../motion/curveEnds'
import { sharedWeakMap } from '../utils/sharedRealm'
import { held, liveLayers } from './inputHoldState'

/** 结束一次呈现暂挡；`endedAt` 是进场在页面时钟上播完的那一刻。 */
export type EndPresentation = (endedAt?: number) => void

/**
 * 每次呈现暂挡的进场是什么：它的动画，或者自己的动画就是进场的那个元素。按名字整页共享，
 * 一份 core 判断按压时也找得到另一份 core 建的暂挡的进场；找不到时用浮层自己代替。
 */
const presentationEntrances = sharedWeakMap<EndPresentation, Element | ReadonlyArray<Animation>>(
  'layer/input-hold/presentation-entrances',
  1,
)

/**
 * 一个动画会不会自己结束。暂停、空闲、速率为 0 的不动；结束时间无穷大的一直重复。
 * 已经播完的算：暂挡在它结束的那一帧读到它的终点。
 */
function endsOnItsOwn(animation: Animation): boolean {
  if (animation.playState === 'paused' || animation.playState === 'idle' || animation.playbackRate === 0)
    return false
  return animation.effect?.getComputedTiming().endTime !== Infinity
}

/** 进场自己那些在页面时间线上、会自己结束的动画：暂挡点名的那些，或者进场元素自己身上的。 */
function entranceAnimationsOf(entrance: Element | ReadonlyArray<Animation>, doc: Document): Animation[] {
  const animations = Array.isArray(entrance)
    ? entrance as ReadonlyArray<Animation>
    : typeof (entrance as Element).getAnimations === 'function' ? (entrance as Element).getAnimations() : []
  return animations.filter(animation => animation.timeline === doc.timeline && endsOnItsOwn(animation))
}

/** 动画效果在时间线上按播放速率在哪一刻结束：正着播在效果末尾，倒着播在效果开头。 */
function scheduledEndOf(animation: Animation): number | null {
  const start = animation.startTime
  const end = animation.effect?.getComputedTiming().endTime
  const rate = animation.playbackRate
  if (start == null || end == null || rate === 0)
    return null
  const at = Number(start) + (rate > 0 ? Number(end) : 0) / rate
  return Number.isFinite(at) ? at : null
}

/**
 * 进场在屏幕上的终点：它自己那些会自己结束的动画里最晚的终点。内容里的动画（转圈、更长的
 * 内容动画）、暂停的、滚动驱动的都不算进场。动画器的动画在曲线走完处结束，不算后面保持终值的尾巴。
 * 有一个还没开始时是 null：那就等暂挡自己放开。
 */
function entranceEndOf(entrance: Element | ReadonlyArray<Animation>, doc: Document): number | null {
  let latest: number | null = null
  for (const animation of entranceAnimationsOf(entrance, doc)) {
    // 浏览器还没开始的动画还没开始进场。
    const end = animation.startTime == null ? null : (curveEnds.get(animation) ?? scheduledEndOf(animation))
    if (end == null)
      return null
    latest = latest == null ? end : Math.max(latest, end)
  }
  return latest
}

/** 一次呈现暂挡在哪一刻结束：动画句柄的曲线终点，否则读进场的动画。 */
function presentationEndOf(until: InputHoldEnd, entrance: Element | ReadonlyArray<Animation>, doc: Document): number | null {
  return (typeof until === 'object' ? curveEnds.get(until) : undefined) ?? entranceEndOf(entrance, doc)
}

/**
 * 结束 `doc` 里进场在 `time` 之前就已播完的呈现暂挡。这时的按压已经不属于进场，
 * 哪怕暂挡自己的放开还没跑：主线程忙时放开会迟到。
 */
export function endEnteredPresentations(doc: Document, time: number): void {
  for (const layer of liveLayers(doc)) {
    const presentations = held.get(layer)?.presentations
    if (presentations == null || presentations.size === 0)
      continue
    for (const [endHold, until] of [...presentations]) {
      const end = presentationEndOf(until, presentationEntrances.get(endHold) ?? layer, doc)
      if (end != null && time >= end)
        endHold(end)
    }
  }
}

/**
 * 进场播完之后的第一帧就结束这次呈现暂挡，哪怕页面的计时器迟到。一个没有目标的标记动画
 * 在它的延迟里等完进场，所以终点之前不要帧。每次看都重读终点：进场改了目标，终点跟着挪。
 */
function armEntranceEnd(layer: Element, endHold: EndPresentation, until: InputHoldEnd, entrance: Element | ReadonlyArray<Animation>): void {
  const timeline = layer.ownerDocument.timeline
  if (timeline == null || typeof Animation !== 'function' || typeof KeyframeEffect !== 'function')
    return
  const look = (): void => {
    if (held.get(layer)?.presentations?.has(endHold) !== true)
      return
    const end = presentationEndOf(until, entrance, layer.ownerDocument)
    const now = timeline.currentTime
    if (end == null || typeof now !== 'number')
      return
    if (now >= end) {
      endHold(end)
      return
    }
    try {
      const marker = new Animation(new KeyframeEffect(null, null, { delay: end - now, duration: 0 }), timeline)
      marker.onfinish = look
      marker.play()
      // 现在就开始，不等下一次提交，所以它和进场用同一个时钟结束。
      marker.startTime = now
    }
    catch {
      // 引擎没有完整的 Web Animations API：由按压来结束暂挡。
    }
  }
  // 决定终点的东西开始之后终点才知道：动画句柄的起点，或者进场自己的动画。只等这些，
  // 内容里一个永远不开始的动画不会挡住标记。取消也算 settle，然后由暂挡自己的放开收尾。
  const decides = typeof until === 'object' && 'started' in until
    ? [(until as { started: PromiseLike<unknown> }).started]
    : entranceAnimationsOf(entrance, layer.ownerDocument).map(async animation => animation.ready)
  void Promise.allSettled(decides).then(look)
}

/** 登记一次呈现暂挡（`'viewport'`、`'surface'`）的进场，进场播完时由按压或标记动画结束它。 */
export function trackPresentation(
  layer: Element,
  endHold: EndPresentation,
  until: InputHoldEnd,
  entrance: Element | ReadonlyArray<Animation> | null | undefined,
): void {
  const state = held.get(layer)
  if (state == null)
    return
  const entering = entrance ?? layer
  presentationEntrances.set(endHold, entering)
  ;(state.presentations ??= new Map()).set(endHold, until)
  armEntranceEnd(layer, endHold, until, entering)
}
