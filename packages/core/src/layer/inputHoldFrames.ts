/**
 * @file inputHoldFrames.ts
 * @output createHoldFrames：按压暂挡挡着期间记下页面画的每一帧，用来判断放开是不是
 *   跑在长任务里，以及暂挡的帧间隔
 * @position `inputHoldPress.ts` 的帧记录（对应上游 Layer/inputHold 里 createPressHold 的帧部分）
 */

/**
 * 放开之后，最多等几个暂挡帧间隔的迟到按压。引擎在手指落下几毫秒后才派发按压，
 * 所以按时的放开之后也可能来一下。放开前超过这么久没画帧，就算在长任务里，等 `LATE_PRESS_MS`。
 */
export const LATE_RELEASE_FRAMES = 2

/** 暂挡看到的帧不到两帧时用的帧间隔。 */
const DEFAULT_FRAME_MS = 1000 / 60

export interface HoldFrames {
  /** 开始记帧；暂挡重新开始时从现在算起。 */
  start: (isNewHold: boolean) => void
  stop: () => void
  /** 是不是正在记帧。 */
  isRunning: () => boolean
  /** 暂挡最近几帧间隔的中位数。 */
  interval: () => number
  /** 现在是不是在长任务里，或者刚结束长任务的那一帧：超过 `LATE_RELEASE_FRAMES` 个帧间隔没画帧。 */
  isAfterLongTask: () => boolean
}

/**
 * @param view - 暂挡所在的窗口。
 * @param isHolding - 还在挡吗；离开文档的浮层在这里结束记帧。
 */
export function createHoldFrames(view: Window, isHolding: () => boolean): HoldFrames {
  const now = (): number => view.performance.now()
  /** 挡着期间最后一帧开始的时刻，或者暂挡开始的时刻。 */
  let lastFrameAt = now()
  /** 倒数第二帧开始的时刻。 */
  let frameBeforeAt: number | null = null
  /** 最近几帧之间的间隔，最多八个。 */
  const gaps: number[] = []
  let request: number | null = null

  function watch(): void {
    if (request != null || typeof view.requestAnimationFrame !== 'function')
      return
    request = view.requestAnimationFrame((frameTime) => {
      request = null
      if (!isHolding())
        return
      const at = Math.min(frameTime, now())
      if (frameBeforeAt != null) {
        gaps.push(at - lastFrameAt)
        if (gaps.length > 8)
          gaps.shift()
      }
      frameBeforeAt = lastFrameAt
      lastFrameAt = at
      watch()
    })
  }

  function interval(): number {
    const sorted = [...gaps].sort((a, b) => a - b)
    return sorted.length > 0 ? sorted[Math.floor(sorted.length / 2)] : DEFAULT_FRAME_MS
  }

  return {
    start(isNewHold) {
      if (isNewHold) {
        lastFrameAt = now()
        frameBeforeAt = null
      }
      watch()
    },
    stop() {
      if (request != null) {
        view.cancelAnimationFrame?.(request)
        request = null
      }
    },
    interval,
    isRunning: () => request != null,
    isAfterLongTask() {
      const frame = interval()
      const longest = LATE_RELEASE_FRAMES * frame
      const sinceFrame = now() - lastFrameAt
      const endsLongGap = frameBeforeAt != null && sinceFrame <= frame && lastFrameAt - frameBeforeAt > longest
      return sinceFrame > longest || endsLongGap
    },
  }
}
