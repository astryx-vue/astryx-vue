import type { CalendarSystem } from '@astryx-vue/core'
import type { LabelMetrics } from './ChartAxis/categoryLabelFit.js'
import type { TextReuse } from './timeLabels.js'
import type { TimeStep, TimeZoneID } from './timeScale.js'
import type { ChartValueFormat } from './types.js'
import { truncateCharacters } from '@astryx-vue/core'
import {
  estimateTextWidth,
  fitText,
  NARROWEST_GLYPH_EM,
} from './Chart/textFit.js'
import {
  EDGE_GAP,
  estimatedLineBox,
  keptByMaxTicks,
  LABEL_GAP,
} from './ChartAxis/categoryLabelFit.js'
import { localTimeZoneName } from './formatters.js'
import { defaultTimeTickTexts } from './timeLabels.js'
import {
  coarserSteps,
  DATE_RANGE_LIMIT,
  isOnStepBoundary,
} from './timeScale.js'

const ELLIPSIS = '…'
const TRAILING_ELLIPSES = /…+$/u
const NOT_CONTENT = /[\s\p{Cc}\p{Cf}\p{Mn}\p{Me}…]/gu
const LINE_BREAKS = /\r\n|[\n\r\v\f\u0085\u2028\u2029]/g

function withOneEllipsis(kept: string): string {
  return kept.replace(TRAILING_ELLIPSES, '') + ELLIPSIS
}

function hasVisibleContent(text: string): boolean {
  return text.replace(NOT_CONTENT, '') !== ''
}

export interface TimeLabelInput {
  /** 按域顺序生成的刻度时刻。 */
  readonly instants: readonly number[]
  readonly step: TimeStep
  readonly zone: TimeZoneID
  readonly locale: string
  readonly calendar: CalendarSystem
  readonly formatTick?: ChartValueFormat
  readonly truncate?: number
  /** 每个刻度沿轴方向的像素中心。 */
  readonly offsets: readonly number[]
  /** 绘图区沿轴方向的长度。 */
  readonly length: number
  /** 绘图区起止边到 SVG 边缘的间距。 */
  readonly insetStart: number
  readonly insetEnd: number
  /** 轴边外侧可供单行标签使用的空间。 */
  readonly room: number
  readonly maxTicks?: number
  readonly metrics: LabelMetrics
}

export interface TimeLabel {
  /** 在生成刻度数组中的下标。 */
  readonly index: number
  /** 实际绘制的文字。 */
  readonly text: string
  /** 缩短前的完整文字，供按需查看。 */
  readonly fullText: string
  readonly shortened: boolean
  /** 估算的绘制宽度。 */
  readonly width: number
}

/** 计算 `maxTicks` 允许在 `count` 个刻度中打印的最多标签数。 */
export function timeLabelCap(
  count: number,
  maxTicks: number | undefined,
): number {
  if (maxTicks == null)
    return count
  return Number.isInteger(maxTicks) && maxTicks > 0
    ? Math.min(count, maxTicks)
    : keptByMaxTicks(count, maxTicks).length
}

/**
 * 规划时间轴展示的单行标签：每个标签居中于刻度、位于 SVG 内、不与邻项重叠且不超过上限。
 * 空间不足时优先按更粗日历边界稀疏化，极端窄空间下保留空间最大处的可读前缀加省略号。
 */
export function planTimeLabels(input: TimeLabelInput): TimeLabel[] {
  const {
    instants,
    step,
    zone,
    locale,
    calendar,
    formatTick,
    truncate,
    offsets,
    length,
    insetStart,
    insetEnd,
    room,
    maxTicks,
    metrics,
  } = input
  const count = instants.length
  const cap = timeLabelCap(count, maxTicks)
  const lineFits = metrics.gap + estimatedLineBox(metrics.fontSize) <= room
  if (count === 0 || cap <= 0 || !lineFits)
    return []

  // 单次规划中每个刻度仅调用一次 formatTick。
  const custom = instants.map((instant) => {
    const text = formatTick?.(new Date(instant), locale, calendar)
    return text ?? null
  })
  const blank = custom.map(
    text => text != null && text.replace(LINE_BREAKS, ' ').trim() === '',
  )
  const display = instants
    .map((_, index) => index)
    .filter(index => !blank[index])
    .sort((a, b) => offsets[a]! - offsets[b]!)
  if (display.length === 0)
    return []

  const minX = EDGE_GAP - insetStart
  const maxX = length + insetEnd - EDGE_GAP
  const reuse: TextReuse = {
    timeZone: zone === 'UTC' ? 'UTC' : localTimeZoneName(locale),
    texts: new Map(),
  }
  const widths = new Map<string, number>()
  const widthOf = (text: string): number => {
    let width = widths.get(text)
    if (width === undefined) {
      width = estimateTextWidth(text, metrics.fontSize)
      widths.set(text, width)
    }
    return width
  }
  const minimumPitch = LABEL_GAP + NARROWEST_GLYPH_EM * metrics.fontSize
  const couldFit = (retained: readonly number[]): boolean => {
    for (let i = 1; i < retained.length; i++) {
      if (offsets[retained[i]!]! - offsets[retained[i - 1]!]! < minimumPitch)
        return false
    }
    return true
  }

  const labelsFor = (retained: readonly number[]): TimeLabel[] => {
    const needDefault = retained.some(index => custom[index] == null)
    const defaults = needDefault
      ? defaultTimeTickTexts(
          retained.map(index => instants[index]!),
          step,
          zone,
          locale,
          calendar,
          reuse,
        )
      : []
    return retained.map((index, i) => {
      const fullText = custom[index] ?? defaults[i]!
      const drawn = fullText.replace(LINE_BREAKS, ' ')
      let text = drawn
      if (truncate) {
        const kept = truncateCharacters(drawn, truncate, '')
        text = kept === drawn ? drawn : withOneEllipsis(kept)
      }
      return {
        index,
        text,
        fullText,
        shortened: text !== drawn,
        width: widthOf(text),
      }
    })
  }

  const fitsTogether = (
    labels: readonly TimeLabel[],
    mayCross: (index: number) => boolean = () => false,
  ): boolean => {
    let previousRight = Number.NEGATIVE_INFINITY
    for (const { index, width } of labels) {
      const left = offsets[index]! - width / 2
      const right = offsets[index]! + width / 2
      if (
        ((left < minX || right > maxX) && !mayCross(index))
        || left < previousRight + LABEL_GAP
      ) {
        return false
      }
      previousRight = right
    }
    return true
  }

  const tryRetained = (retained: readonly number[]): TimeLabel[] | null => {
    if (retained.length > cap || !couldFit(retained))
      return null
    const labels = labelsFor(retained)
    return fitsTogether(labels) ? labels : null
  }

  const byOffset = (a: number, b: number): number => offsets[a]! - offsets[b]!
  const clearOf = (a: TimeLabel, b: TimeLabel): boolean => {
    const pair = byOffset(a.index, b.index) <= 0 ? [a, b] : [b, a]
    return fitsTogether(pair, () => true)
  }

  const all = tryRetained(display)
  if (all)
    return all

  const fitsAlone = (index: number): boolean => tryRetained([index]) != null

  if (cap === 1) {
    const one = display.find(fitsAlone)
    return one === undefined ? extremeFallback() : (tryRetained([one]) ?? [])
  }

  const first = display[0]!
  const last = display[display.length - 1]!
  const interior = display.filter(index => index !== first && index !== last)
  const intervals = coarserSteps(step, 2 * DATE_RANGE_LIMIT)

  const endSets: number[][] = []
  if (first !== last && cap >= 2)
    endSets.push([first, last])
  const fittingEnd = [first, last].find(fitsAlone)
  if (fittingEnd !== undefined)
    endSets.push([fittingEnd])
  endSets.push([])

  function tryInterval(ends: readonly number[], interval: TimeStep): TimeLabel[] | null {
    const onBoundary = interior.filter(index =>
      isOnStepBoundary(instants[index]!, interval, zone),
    )
    if (onBoundary.length === 0)
      return null
    const wording = new Map(
      labelsFor([...ends, ...onBoundary].sort(byOffset)).map(label => [label.index, label]),
    )
    const clear = onBoundary.filter(index =>
      ends.every((end) => {
        const a = wording.get(end)
        const b = wording.get(index)
        return a != null && b != null && clearOf(a, b)
      }),
    )
    if (clear.length === 0)
      return null
    return tryRetained([...ends, ...clear].sort(byOffset))
  }

  for (const ends of endSets) {
    for (const interval of intervals) {
      const labels = tryInterval(ends, interval)
      if (labels)
        return labels
    }
    if (ends.length > 0) {
      const labels = tryRetained([...ends].sort(byOffset))
      if (labels)
        return labels
    }
  }

  const single = display.find(fitsAlone)
  if (single !== undefined)
    return tryRetained([single]) ?? []

  return extremeFallback()

  function extremeFallback(): TimeLabel[] {
    let best: number | undefined
    let bestRoom = Number.NEGATIVE_INFINITY
    for (const index of display) {
      const half = Math.min(offsets[index]! - minX, maxX - offsets[index]!)
      if (half > bestRoom) {
        bestRoom = half
        best = index
      }
    }
    if (best === undefined || !(bestRoom > 0))
      return []
    const [whole] = labelsFor([best])
    const fitted = fitText(whole!.text, bestRoom * 2, metrics.fontSize)
    if (!fitted || !fitted.isShortened)
      return []
    const prefix = fitted.text.slice(0, -ELLIPSIS.length)
    if (!hasVisibleContent(prefix))
      return []
    const text = withOneEllipsis(prefix)
    return [{
      index: best,
      text,
      fullText: whole!.fullText,
      shortened: true,
      width: widthOf(text),
    }]
  }
}
