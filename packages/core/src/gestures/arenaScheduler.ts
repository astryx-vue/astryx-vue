/**
 * @file arenaScheduler.ts
 * @input The arena's options and clock
 * @output ArenaScheduler, the arena's state and its event clock: deadlines,
 *   the single real timer, and the run loop that fires due timers before an
 *   input
 * @position The base layer of GestureArena.ts
 */

import type { GestureArenaOptions, GestureClock, Timer, TouchRecord } from './arenaTypes'
import type { GestureRecognizer } from './GestureRecognizer'
import type { GestureEnvironment, PointerKind, TouchInput } from './types'
import { browserClock } from './arenaTypes'
import { DEFAULT_ENVIRONMENT } from './types'

/**
 * A deadline's timer counts as late when it runs this long after it was due.
 * In ms: one frame at 60 Hz.
 */
const LATE_TIMER_MS = 17

/**
 * An input counts as late when it reaches the page this long after its own
 * time. In ms: two frames at 60 Hz.
 */
const LATE_INPUT_MS = 33

/**
 * How long a late deadline waits for input still queued before it. In ms:
 * three frames at 60 Hz.
 */
const LATE_INPUT_WAIT_MS = 50

export function isFingerOrPen(pointerType: PointerKind | undefined): boolean {
  return pointerType === 'touch' || pointerType === 'pen'
}

/** The arena's state and clock; GestureArena is the class to use. */
export abstract class ArenaScheduler {
  /** Resolves what the latest input or timer decided. */
  protected abstract settle(): void
  /** A recognizer's place in resolution order. */
  protected abstract rank(recognizer: GestureRecognizer): number

  readonly environment: GestureEnvironment
  protected readonly clock: GestureClock
  protected readonly options: GestureArenaOptions
  /** The touches whose move the arena is delivering right now. */
  protected movingIds: ReadonlySet<number> = new Set()
  protected readonly records = new Map<number, TouchRecord>()
  /** Recognizers involved in the current interaction, in resolution order. */
  protected active: GestureRecognizer[] = []
  protected readonly timers = new Map<GestureRecognizer, Timer>()
  protected realTimer: unknown = null
  protected realTimerDeadline = Number.POSITIVE_INFINITY
  /** The time of the event or timer being processed; null between them. */
  protected currentTime: number | null = null
  /** The latest time processed: input never moves the clock backwards. */
  protected latestTime = Number.NEGATIVE_INFINITY
  /** The latest input that reached the page late: its own time, and when. */
  private lateInput: { time: number, arrivedAt: number } | null = null
  /**
   * A late deadline waits for queued input only while this is true. A mouse
   * keeps the one-task yield.
   */
  protected isLatestContactFingerOrPen = false
  /**
   * When the latest wait for queued input ended with none still coming late.
   * A deadline that came due during that wait is not late on its own.
   */
  private quietSince = Number.NEGATIVE_INFINITY
  protected depth = 0
  /** Open `deferResolution` calls: what their stops unblock waits. */
  protected deferDepth = 0
  /** A deferred stop left a resolution for the next pass. */
  protected owesResolution = false

  constructor(options: GestureArenaOptions = {}) {
    this.options = options
    this.clock = options.clock ?? browserClock
    this.environment = options.environment ?? DEFAULT_ENVIRONMENT
  }

  // --- Queries ---------------------------------------------------------------

  /** The current time on the event clock. */
  now(): number {
    return this.currentTime ?? Math.max(this.latestTime, this.clock.now())
  }

  /** Run every timer due at or before `time` (the host's timer and tests). */
  advanceTime(time: number): void {
    this.run(time, () => {})
  }

  /** Internal. Arm a recognizer's one timer at an absolute deadline. */
  setTimer(
    recognizer: GestureRecognizer,
    deadline: number,
    callback: () => void,
  ): void {
    this.timers.set(recognizer, { deadline, callback })
    this.scheduleRealTimer()
  }

  /** Internal. */
  clearTimer(recognizer: GestureRecognizer): void {
    if (this.timers.delete(recognizer)) {
      this.scheduleRealTimer()
    }
  }

  /**
   * Runs `body`, code outside input that stops recognizers (an Effect that
   * turns one off or detaches it), without resolving what those stops
   * unblock: the recognitions waiting on them, the touches they held from
   * a view, the resets. A pass a microtask later resolves all of it, at the
   * last event's time, so the listeners and consumers it reaches hear it
   * outside the caller's frame and read the recognized state
   * (react-component-runtime INV2).
   */
  deferResolution(body: () => void): void {
    this.deferDepth += 1
    try {
      body()
    }
    finally {
      this.deferDepth -= 1
    }
    if (this.deferDepth === 0 && this.owesResolution) {
      queueMicrotask(() => {
        if (this.owesResolution && this.deferDepth === 0) {
          this.run(this.lastEventTime(), () => {})
        }
      })
    }
  }

  /** The last event's time, or now before any event. */
  protected lastEventTime(): number {
    return Number.isFinite(this.latestTime)
      ? this.latestTime
      : this.clock.now()
  }

  protected clampTime(time: number): number {
    const clamped = Math.max(time, this.latestTime)
    this.latestTime = clamped
    return clamped
  }

  /**
   * One external entry: run the timers due by `time`, then `body`, then
   * settle (release held deliveries, reset finished recognizers, forget
   * finished touches). Re-entrant calls (a listener feeding input) run
   * inline and settle with the outermost one.
   */
  protected run(time: number, body: () => void): void {
    this.depth += 1
    try {
      if (this.depth === 1 && this.deferDepth === 0 && this.owesResolution) {
        // A deferred stop resolves before anything newer: input that comes
        // ahead of its microtask (a nested dispatch) sees settled state.
        this.owesResolution = false
        this.currentTime = this.clampTime(this.lastEventTime())
        this.settle()
      }
      this.flushTimers(time)
      this.currentTime = this.clampTime(time)
      body()
      // Re-entrant calls settle with the outermost one: settling mid-delivery
      // would reset recognizers that have not heard the event yet. Inside
      // `deferResolution`, the next pass settles.
      if (this.depth === 1) {
        if (this.deferDepth > 0) {
          this.owesResolution = true
        }
        else {
          this.owesResolution = false
          this.settle()
        }
      }
    }
    finally {
      this.depth -= 1
      if (this.depth === 0) {
        this.currentTime = null
      }
    }
  }

  protected flushTimers(upTo: number): void {
    for (;;) {
      let due: [GestureRecognizer, Timer] | null = null
      for (const entry of this.timers) {
        if (
          entry[1].deadline <= upTo
          && (due == null
            || entry[1].deadline < due[1].deadline
            // Same instant: the innermost (earlier in `active`) goes first,
            // as FR15's innermost rule decides a tie on one event.
            || (entry[1].deadline === due[1].deadline
              && this.rank(entry[0]) < this.rank(due[0])))
        ) {
          due = entry
        }
      }
      if (due == null) {
        break
      }
      const [recognizer, timer] = due
      this.timers.delete(recognizer)
      this.currentTime = this.clampTime(timer.deadline)
      timer.callback()
      // Inside a re-entrant entry the outermost call settles (see run()).
      if (this.depth <= 1) {
        this.settle()
      }
    }
    this.scheduleRealTimer()
  }

  protected scheduleRealTimer(): void {
    let earliest = Number.POSITIVE_INFINITY
    for (const timer of this.timers.values()) {
      earliest = Math.min(earliest, timer.deadline)
    }
    if (earliest === this.realTimerDeadline) {
      return
    }
    if (this.realTimer != null) {
      this.clock.clearTimeout(this.realTimer)
      this.realTimer = null
    }
    this.realTimerDeadline = earliest
    if (earliest === Number.POSITIVE_INFINITY) {
      return
    }
    const delay = Math.max(0, earliest - this.clock.now())
    const fire = (after: 'deadline' | 'yield' | 'wait', dueAt: number): void => {
      this.realTimer = null
      this.realTimerDeadline = Number.POSITIVE_INFINITY
      const now = this.clock.now()
      // A deadline that came due during a quiet wait is late only past it.
      const lateBy = now - Math.max(dueAt, this.quietSince)
      // Only the deadline's own timer counts as late. Only input from before
      // the deadline extends a wait, so a wait ends.
      const isLateTimer = after === 'deadline' && lateBy > LATE_TIMER_MS
      if (
        this.isLatestContactFingerOrPen
        && after !== 'yield'
        && (isLateTimer || this.hasLateInputBefore(earliest, now))
      ) {
        // Behind a blocked page, input from before the deadline can still be
        // queued. A touch move can also reach the page a frame after other
        // input. Wait while that input still comes. An input stamped at or
        // past the deadline runs the deadline first, which ends the wait.
        this.realTimerDeadline = earliest
        const waitUntil = now + LATE_INPUT_WAIT_MS
        this.realTimer = this.clock.setTimeout(() => fire('wait', waitUntil), LATE_INPUT_WAIT_MS)
        return
      }
      if (after === 'wait') {
        this.quietSince = now
      }
      if (after === 'deadline' && now > earliest) {
        // Late: a long task held the main thread past the deadline, and
        // input queued behind it may come before the deadline (a lift that
        // fails a long press). Let that input dispatch first, once.
        this.realTimerDeadline = earliest
        this.realTimer = this.clock.setTimeout(() => fire('yield', now), 0)
        return
      }
      // The event clock moves to the deadline only, so input still queued
      // keeps its own timestamps.
      this.advanceTime(earliest)
    }
    this.realTimer = this.clock.setTimeout(() => fire('deadline', earliest), delay)
  }

  // --- Late input --------------------------------------------------------------

  /** Only a finger's or pen's late input keeps a late deadline waiting. */
  protected noteArrival(time: number, isFingerOrPenInput: boolean): void {
    const arrivedAt = this.clock.now()
    if (isFingerOrPenInput && arrivedAt - time > LATE_INPUT_MS) {
      this.lateInput = { time, arrivedAt }
    }
  }

  protected isFingerOrPenContact(id: number): boolean {
    return isFingerOrPen(this.records.get(id)?.touch.pointerType)
  }

  /**
   * The earliest timer deadline among the new samples of `inputs`: after the
   * earliest of them, and at or before the latest. Null when none falls there.
   */
  protected deadlineAmong(inputs: ReadonlyArray<TouchInput>): number | null {
    let earliest = Number.POSITIVE_INFINITY
    let latest = Number.NEGATIVE_INFINITY
    for (const input of inputs) {
      const known = this.records.get(input.id)?.touch.time ?? Number.NEGATIVE_INFINITY
      for (const sample of input.history ?? []) {
        if (sample.time > known) {
          earliest = Math.min(earliest, sample.time)
        }
      }
      earliest = Math.min(earliest, input.time)
      latest = Math.max(latest, input.time)
    }
    let found: number | null = null
    for (const timer of this.timers.values()) {
      if (timer.deadline > earliest && timer.deadline <= latest && (found == null || timer.deadline < found)) {
        found = timer.deadline
      }
    }
    return found
  }

  /**
   * Whether input from before `deadline` reached the page late within the
   * last `LATE_INPUT_WAIT_MS`, so more of it may still be queued.
   */
  private hasLateInputBefore(deadline: number, now: number): boolean {
    const input = this.lateInput
    return input != null && input.time < deadline && now - input.arrivedAt < LATE_INPUT_WAIT_MS
  }
}

/** Each input cut to its samples stamped before `time`; inputs with none go. */
export function samplesBefore(inputs: ReadonlyArray<TouchInput>, time: number): TouchInput[] {
  const cut: TouchInput[] = []
  for (const input of inputs) {
    const samples = [
      ...(input.history ?? []),
      { x: input.x, y: input.y, time: input.time },
    ].filter(sample => sample.time < time)
    const last = samples[samples.length - 1]
    if (last != null) {
      cut.push({ id: input.id, x: last.x, y: last.y, time: last.time, history: samples.slice(0, -1) })
    }
  }
  return cut
}

/** Each input cut to its samples stamped at or after `time`; inputs with none go. */
export function samplesFrom(inputs: ReadonlyArray<TouchInput>, time: number): TouchInput[] {
  return inputs
    .filter(input => input.time >= time)
    .map(input => ({
      ...input,
      history: (input.history ?? []).filter(sample => sample.time >= time),
    }))
}
