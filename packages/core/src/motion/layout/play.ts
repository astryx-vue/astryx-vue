/**
 * @file play.ts
 * @position Internal to motion/layout; split from upstream motion/animatedLayout.ts
 */

import { sharedWeakMap } from '../../utils/sharedRealm'
import { LATE_START_MS } from '../frameBlock'
import { ours } from './glides'
import { presentGlide } from './presented'
import { settleAnimation } from './settle'

/**
 * Each document's change start: an iframe or a Picture-in-Picture window
 * keeps its own clock, with its own origin and frames.
 */
const changeStarts = sharedWeakMap<Document, ChangeStart>(
  'motion/animated-layout/change-starts',
  1,
)

/** Each waiting animation's held start time and the fill it had before. */
const holds = sharedWeakMap<
  Animation,
  { readonly startTime: number, readonly fill: FillMode | undefined }
>('motion/animated-layout/holds', 1)

/**
 * Play `keyframes` on `element`. Every option here (linear easing over sampled
 * keyframes, replace composition) is one any Web Animations engine takes, so
 * a failure means no Web Animations at all: the change then lands at once.
 * `scale` is the element's ancestors' scale, for a `translate` glide.
 */
export function safeAnimate(
  element: Element,
  keyframes: Keyframe[],
  options: KeyframeAnimationOptions,
  change?: ChangeStart,
  scale: { readonly x: number, readonly y: number } = { x: 1, y: 1 },
): Animation | null {
  if (typeof (element as HTMLElement).animate !== 'function') {
    return null
  }
  let animation: Animation
  try {
    animation = (element as HTMLElement).animate(keyframes, options)
  }
  catch {
    return null
  }
  ours.add(animation)
  // Every animation of one change, in one document, shares one start. A
  // change made while another of this module's motions runs starts on the
  // document timeline's current time. So a retargeted glide keeps moving
  // through the frame it is replaced in, and a part keeps the clock of the
  // glide it rides. A change made from rest waits (holdForFirstFrame).
  const doc = element.ownerDocument
  const now = doc.timeline?.currentTime
  if (now != null) {
    // The start of the change it is part of, captured when that change made
    // its first animation (changeStartOf); otherwise the document's.
    const start
      = change != null && change.frame === Number(now)
        ? change
        : startFor(doc, Number(now))
    start.last = clockOf(doc)
    if (start.waiting != null) {
      holdForFirstFrame(animation, Number(now))
      start.waiting.add(animation)
    }
    else {
      startAt(animation, start.at, Number(now))
    }
  }
  // Only after its change took its start: this animation is not a motion
  // that change continues.
  trackRunning(doc, animation)
  const onResolve
    = options.pseudoElement == null
      ? presentGlide(element, animation, keyframes, options, scale)
      : undefined
  settleAnimation(element, animation, keyframes, options, onResolve)
  return animation
}

/**
 * The start a change's animations share. It is the timeline's frame time,
 * unless a block ran more than LATE_START_MS past that frame before the first
 * of them was made. Then they start at the moment the first of them is made.
 * The frame time is from before the block, so a motion started on it would
 * skip into its curve, or past all of it. Chromium holds the timeline at the
 * frame before a long task once anything in the task reads it. startWaiting
 * applies the same rule at the first frame of a change made from rest.
 */
export interface ChangeStart {
  /** The frame time the timeline read. */
  readonly frame: number
  /** When the change's animations start. */
  at: number
  /** When the last of them was made, on the document's clock. */
  last: number
  /**
   * The animations a change made from rest holds (holdForFirstFrame). Null
   * once they start, and for a change made while a motion runs.
   */
  waiting: Set<Animation> | null
}

/**
 * Each document's animations from this module that can still run, so a
 * change can tell whether it is made from rest.
 */
const runningIn = sharedWeakMap<Document, Set<Animation>>(
  'motion/animated-layout/running',
  1,
)

/** Record `animation` as one of `doc`'s motions until it ends. */
function trackRunning(doc: Document, animation: Animation): void {
  let running = runningIn.get(doc)
  if (running == null) {
    running = new Set()
    runningIn.set(doc, running)
  }
  const motions = running
  motions.add(animation)
  const end = (): void => {
    motions.delete(animation)
  }
  animation.addEventListener?.('finish', end)
  animation.addEventListener?.('cancel', end)
}

/**
 * Whether one of this module's motions runs in `doc`. A change made now then
 * continues motion on the screen. A motion that holds its first keyframe has
 * not moved yet, so it does not count.
 */
function isMotionRunning(doc: Document): boolean {
  const running = runningIn.get(doc)
  if (running == null) {
    return false
  }
  for (const animation of running) {
    if (holds.has(animation)) {
      continue
    }
    if (animation.playState === 'running') {
      return true
    }
    if (animation.playState === 'finished' || animation.playState === 'idle') {
      running.delete(animation)
    }
  }
  return false
}

/**
 * Start `animation` at `at` on the document timeline, which reads `frame`.
 * Started after the frame time the timeline still reads: until the timeline
 * gets there it shows its first keyframe, not the element at rest.
 */
function startAt(animation: Animation, at: number, frame: number): void {
  animation.startTime = at
  if (at !== frame) {
    const fill = animation.effect?.getTiming?.().fill
    animation.effect?.updateTiming?.({
      fill: fill === 'forwards' || fill === 'both' ? 'both' : 'backwards',
    })
  }
}

/**
 * How far ahead of the timeline a waiting animation's start time is held, ms.
 * A start that far ahead shows the first keyframe for days.
 */
const HOLD_AHEAD_MS = 1e9

/**
 * Hold `animation` at its first keyframe until the first frame drawn after
 * its change's task. A start time far ahead of `now`, the timeline's time,
 * holds it. A set start time also cancels the animation's pending play task.
 * An engine can run that task before the frame, on a clock from before a long
 * task, and the motion then skips ahead.
 */
function holdForFirstFrame(animation: Animation, now: number): void {
  const fill = animation.effect?.getTiming?.().fill
  const startTime = now + HOLD_AHEAD_MS
  holds.set(animation, { startTime, fill })
  animation.startTime = startTime
  animation.effect?.updateTiming?.({
    fill: fill === 'forwards' || fill === 'both' ? 'both' : 'backwards',
  })
}

/**
 * Whether `animation` still holds the start time `held`. Code that paused,
 * sought, finished or cancelled it since then changed that start time. An
 * engine can round a start time it keeps, so a difference under 1 ms counts
 * as the same.
 */
function isStillHeld(animation: Animation, held: number): boolean {
  const { startTime } = animation
  return (
    animation.playState !== 'idle'
    && startTime != null
    && Math.abs(Number(startTime) - held) < 1
  )
}

/**
 * Start the animations a change made from rest holds, all at one moment: the
 * first frame's time. After a long task, a frame can carry the time of a
 * frame scheduled before it. Then the moment is when the frame runs.
 */
function startWaiting(doc: Document, start: ChangeStart): void {
  const { waiting } = start
  start.waiting = null
  if (waiting == null) {
    return
  }
  // Its animations start now, so no later change joins it.
  if (changeStarts.get(doc) === start) {
    changeStarts.delete(doc)
  }
  const timeline = doc.timeline?.currentTime
  const frame = timeline == null ? start.at : Number(timeline)
  const now = clockOf(doc)
  start.at = now - frame <= LATE_START_MS ? frame : now
  for (const animation of waiting) {
    const hold = holds.get(animation)
    holds.delete(animation)
    if (hold == null || !isStillHeld(animation, hold.startTime)) {
      continue
    }
    animation.startTime = start.at
    // A start on the frame's own time needs the fill no longer. A later
    // start keeps it, so the first keyframe shows until the timeline gets
    // there.
    if (start.at === frame && hold.fill != null) {
      animation.effect?.updateTiming?.({ fill: hold.fill })
    }
  }
}

/** The clock of the document whose timeline a start is read on. */
function clockOf(doc: Document): number {
  return (doc.defaultView?.performance ?? performance).now()
}

/**
 * The start the current change's animations share. A change keeps one start
 * from its first animation through the flush of its glides and the parts that
 * ride them. That holds however long the work between them runs, such as the
 * rest of a commit or a slow swap. The start holds while the timeline reads
 * the same frame: through the task that made it and the microtasks after it.
 * A change that begins after a block takes a start of its own (beginChange).
 * A change made from rest waits for its first frame (startWaiting), and a
 * change made before that frame joins it.
 */
export function startFor(doc: Document, frame: number): ChangeStart {
  const now = clockOf(doc)
  const held = changeStarts.get(doc)
  // A start that waits for its first frame takes every animation made before
  // that frame. None of them has moved yet, so they all start together.
  if (held != null && (held.frame === frame || held.waiting != null)) {
    held.last = now
    return held
  }
  const view = doc.defaultView
  const isFromRest
    = typeof view?.requestAnimationFrame === 'function' && !isMotionRunning(doc)
  const start: ChangeStart = {
    frame,
    at: now - frame <= LATE_START_MS ? frame : now,
    last: now,
    waiting: isFromRest ? new Set() : null,
  }
  changeStarts.set(doc, start)
  if (isFromRest) {
    view?.requestAnimationFrame(() => startWaiting(doc, start))
  }
  // Let go in a later task: every microtask of this one, where the glides
  // flush and the parts riding them play, has run by then.
  const letGo = view?.setTimeout ?? setTimeout
  letGo(() => {
    if (changeStarts.get(doc) === start) {
      changeStarts.delete(doc)
    }
  }, 0)
  return start
}

/**
 * A change begins as its "before" is read. After a block since the last
 * animation of the change before it, it takes a start of its own. So a change
 * made after a block that follows an earlier layout motion still plays.
 * Changes made together, with no block between them, share one start.
 */
export function beginChange(doc: Document): void {
  const held = changeStarts.get(doc)
  // A start that waits for its first frame takes its moment there, so a
  // block before that frame does not make it late.
  if (
    held != null
    && held.waiting == null
    && clockOf(doc) - held.last > LATE_START_MS
  ) {
    changeStarts.delete(doc)
  }
}

/**
 * When the animations of the layout change being made start. Code that
 * follows the change on its own clock reads it, such as a rail's width or a
 * swap's fade. It is the document timeline's current time. After a block
 * since that frame, it is the moment the change made its first animation.
 * Until the timeline reaches it, the change has not started.
 */
export function layoutStartFor(document: Document): number {
  const now = document.timeline?.currentTime
  return now == null ? 0 : startFor(document, Number(now)).at
}

/**
 * Reads, when called, the start `layoutStartFor` gives now. Code that keeps
 * the start of a change, to measure a later change against, keeps this
 * reader. A change made from rest takes its start later (startWaiting).
 */
export function layoutStartReaderFor(document: Document): () => number {
  const now = document.timeline?.currentTime
  if (now == null) {
    return () => 0
  }
  const start = startFor(document, Number(now))
  return () => start.at
}
