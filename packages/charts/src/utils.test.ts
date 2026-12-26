import type { ChartScale } from './types.js'
import { scaleBand } from 'd3-scale'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  barSlot,
  CATEGORY_PADDING,
  continuousXValue,
  GROUP_GUTTER,
  isBandScale,
  isMissingValue,
  smallestPositiveGap,
  TINT_PAD,
  whenIdle,
  xPixel,
} from './utils.js'

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('isBandScale', () => {
  it('recognizes a band scale', () => {
    expect(isBandScale(scaleBand().domain(['a']).range([0, 10]))).toBe(true)
  })

  it('rejects a linear scale', () => {
    expect(isBandScale(linearStub())).toBe(false)
  })
})

describe('isMissingValue', () => {
  it('treats null, undefined, booleans and whitespace-only strings as missing', () => {
    for (const value of [null, undefined, true, false, '', ' ', '\t\n', '\u00A0'])
      expect(isMissingValue(value)).toBe(true)
  })

  it('keeps zero, numeric strings, text, dates and boxed values as present', () => {
    for (const value of [0, -0, '0', '42', 'label', new Date(0), [1], Number.NaN])
      expect(isMissingValue(value)).toBe(false)
  })
})

describe('shared bar spacing and gap helpers', () => {
  it('exports the expected constants', () => {
    expect(CATEGORY_PADDING).toBe(0.2)
    expect(GROUP_GUTTER).toBe(0.05)
    expect(TINT_PAD).toBe(8)
  })

  it('computes single, grouped, and clamped bar slots', () => {
    expect(barSlot(100, 0, 1)).toEqual({ width: 100, start: 0 })
    const first = barSlot(100, 0, 2)
    const second = barSlot(100, 1, 2)
    expect(first.width).toBeCloseTo(47.5)
    expect(first.start).toBe(0)
    expect(second.start).toBeCloseTo(52.5)
    expect(barSlot(10, 0, 30)).toEqual({ width: 0, start: 0 })
  })

  it('finds the smallest positive gap while skipping duplicates', () => {
    expect(smallestPositiveGap([])).toBeNull()
    expect(smallestPositiveGap([5, 5, 5])).toBeNull()
    expect(smallestPositiveGap([1, 5, 5, 7, 20])).toBe(2)
  })

  it('converts continuous x values consistently', () => {
    expect(continuousXValue(42)).toBe(42)
    expect(continuousXValue('12')).toBe(12)
    expect(Number.isNaN(continuousXValue('  '))).toBe(true)
    expect(Number.isNaN(continuousXValue(true))).toBe(true)
  })

  it('falls back to setTimeout when requestIdleCallback is unavailable and supports cancellation', () => {
    vi.useFakeTimers()
    const original = window.requestIdleCallback
    // @ts-expect-error testing missing API fallback
    window.requestIdleCallback = undefined
    try {
      const task = vi.fn()
      const cancel = whenIdle(task)
      cancel()
      vi.runAllTimers()
      expect(task).not.toHaveBeenCalled()

      const task2 = vi.fn()
      whenIdle(task2)
      vi.runAllTimers()
      expect(task2).toHaveBeenCalledTimes(1)
    }
    finally {
      window.requestIdleCallback = original
    }
  })
})

describe('xPixel', () => {
  const band = scaleBand<string>().domain(['a', 'b']).range([0, 100]).padding(0)

  it('returns the center of the band for categorical x', () => {
    expect(xPixel({ k: 'a' }, 'k', band)).toBe(25)
    expect(xPixel({ k: 'b' }, 'k', band)).toBe(75)
  })

  it('falls back to the band origin for a value outside the domain', () => {
    // 不在域里的分类取不到位置，按带的起点算，不会变成 NaN。
    expect(xPixel({ k: 'zzz' }, 'k', band)).toBe(0 + band.bandwidth() / 2)
  })

  it('passes finite numbers and numeric strings straight through on a linear scale', () => {
    expect(xPixel({ k: 0 }, 'k', linearStub())).toBe(0)
    expect(xPixel({ k: '0' }, 'k', linearStub())).toBe(0)
    expect(xPixel({ k: 5 }, 'k', linearStub())).toBe(50)
  })

  it('returns NaN for missing, blank, boolean and unplaceable values on a linear scale', () => {
    for (const value of [null, undefined, '', ' ', '\t', '\u00A0', true, false, 'nope', Number.POSITIVE_INFINITY])
      expect(Number.isNaN(xPixel({ k: value }, 'k', linearStub()))).toBe(true)
    expect(Number.isNaN(xPixel({}, 'k', linearStub()))).toBe(true)
  })
})

/** 一个最小的线性比例尺替身：0-10 映射到 0-100。 */
function linearStub(): ChartScale {
  return ((v: number): number => (v / 10) * 100) as unknown as ChartScale
}
