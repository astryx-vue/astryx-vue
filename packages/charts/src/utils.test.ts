import type { ChartScale } from './types.js'
import { scaleBand } from 'd3-scale'
import { describe, expect, it } from 'vitest'
import { isBandScale, isMissingValue, xPixel } from './utils.js'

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
