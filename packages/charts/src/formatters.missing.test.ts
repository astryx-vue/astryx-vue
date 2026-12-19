import type { ChartValueFormat } from './types.js'
import { describe, expect, expectTypeOf, it } from 'vitest'
import { compactNumber, currency, fullNumber, monthYear, percent, shortDate } from './formatters.js'

const numberBuiltIns: ReadonlyArray<[string, ChartValueFormat]> = [
  ['compactNumber', compactNumber],
  ['percent', percent],
  ['currency', currency('$')],
  ['fullNumber', fullNumber()],
]

describe('missing number values', () => {
  it.each(numberBuiltIns)('%s defers null, blank strings and booleans to the chart default', (_name, format) => {
    for (const value of [null, undefined, '', ' ', '\t', '\u00A0', true, false])
      expect(format(value, 'en-US', 'gregory')).toBeUndefined()
  })

  it('keeps numeric text, zero and boxed values as present values', () => {
    expect(compactNumber(0, 'en-US')).toBe('0')
    expect(compactNumber('0', 'en-US')).toBe('0')
    expect(compactNumber('1234', 'en-US')).toBe('1.2K')
    expect(percent('0.5', 'en-US')).toBe('50%')
    expect(currency('$')('12', 'en-US')).toBe('$12')
    // eslint-disable-next-line no-new-wrappers, unicorn/new-for-builtins -- 明确覆盖装箱布尔对象仍按有值处理。
    expect(fullNumber()(new Boolean(true), 'en-US')).toBe('1')
    expect(fullNumber()([5], 'en-US')).toBe('5')
    expect(compactNumber('n/a', 'en-US')).toBe('n/a')
  })

  it('leaves the date built-ins unchanged', () => {
    expect(shortDate('', 'en-US')).toBe('')
    expect(monthYear('', 'en-US')).toBe('')
    expect(shortDate(true, 'en-US')).toBe('true')
    expect(monthYear(false, 'en-US')).toBe('false')
  })

  it('types booleans as missing and primitive text as possibly missing', () => {
    const text = '' as string
    expectTypeOf(compactNumber(true, 'en')).toEqualTypeOf<undefined>()
    expectTypeOf(percent(false, 'en')).toEqualTypeOf<undefined>()
    expectTypeOf(currency('$')(true)).toEqualTypeOf<undefined>()
    expectTypeOf(fullNumber()(false, 'en')).toEqualTypeOf<undefined>()
    expectTypeOf(compactNumber(text, 'en')).toEqualTypeOf<string | undefined>()
    expectTypeOf(fullNumber()(text, 'en')).toEqualTypeOf<string | undefined>()
    expectTypeOf(compactNumber(1n, 'en')).toEqualTypeOf<string>()
  })
})

describe('negative values that round to zero', () => {
  it.each([
    ['compactNumber', (value: number) => compactNumber(value, 'en-US'), -0.04, '0', -0.05, '-0.1'],
    ['percent', (value: number) => percent(value, 'en-US'), -0.00004, '0%', -0.0005, '-0.1%'],
    ['fullNumber', (value: number) => fullNumber()(value, 'en-US'), -0.0004, '0', -0.0005, '-0.001'],
  ])('%s removes only a zero sign', (_name, format, roundsToZero, zeroText, nearestSigned, signedText) => {
    expect(format(roundsToZero)).toBe(zeroText)
    expect(format(-0)).toBe(zeroText)
    expect(format(nearestSigned)).toBe(signedText)
    expect(format(0)).toBe(zeroText)
  })

  it.each(['en-US', 'de-DE', 'ar-EG'] as const)('does not leave a minus sign in %s zero text', (locale) => {
    expect(compactNumber(-0.04, locale)).not.toMatch(/[-−]/)
    expect(fullNumber()(-0.0004, locale)).not.toMatch(/[-−]/)
    expect(currency('$', locale)(-0.0001)).not.toContain('-')
  })

  it('keeps requested fraction digits', () => {
    const format = fullNumber({ minimumFractionDigits: 2 })
    expect(format(-0.0004, 'en-US')).toBe('0.00')
    expect(format(-0.0005, 'en-US')).toBe('-0.001')
  })

  it('puts no sign before a currency symbol when the amount rounds to zero', () => {
    expect(currency('$', 'en-US')(-0.0001)).toBe('$0')
    expect(currency('$', 'en-US')(-0)).toBe('$0')
    expect(currency('$', 'en-US')(-0.001)).toBe('-$0.001')
    expect(currency('$', 'en-US')(-6200)).toBe('-$6.2K')
  })
})

describe('currency full-number options', () => {
  it('writes the full amount with locale grouping', () => {
    const format = currency('$', { compact: false })
    expect(format(1234567, 'en-US')).toBe('$1,234,567')
    expect(format(1234.5, 'en-US')).toBe('$1,234.5')
    expect(format(-1234.5, 'en-US')).toBe('-$1,234.5')
    expect(format(999.9996, 'en-US')).toBe('$1,000')
    expect(format(-0.0001, 'en-US')).toBe('$0')
  })

  it.each([
    [{ minimumFractionDigits: 2 }, 1234.5, '$1,234.50'],
    [{ minimumFractionDigits: 2 }, 1234.5678, '$1,234.568'],
    [{ maximumFractionDigits: 0 }, 1234.5678, '$1,235'],
    [{ minimumFractionDigits: 2, maximumFractionDigits: 2 }, 1234567, '$1,234,567.00'],
  ] as const)('rounds with %o', (options, value, text) => {
    expect(currency('$', { compact: false, ...options })(value, 'en-US')).toBe(text)
  })

  it.each([
    { minimumFractionDigits: 3, maximumFractionDigits: 1 },
    { maximumFractionDigits: 101 },
    { minimumFractionDigits: -1 },
  ])('rejects invalid fraction options at the factory call', (options) => {
    expect(() => currency('$', { compact: false, ...options })).toThrow(RangeError)
  })

  it('keeps the compact default and legacy locale argument', () => {
    expect(currency('$')(1234567, 'en-US')).toBe('$1.2M')
    expect(currency('$', {})(1234567, 'en-US')).toBe('$1.2M')
    expect(currency('$', { compact: true })(1234567, 'en-US')).toBe('$1.2M')
    expect(currency('$', 'en-US')(1234567)).toBe('$1.2M')
    expect(currency('€', 'de-DE')(1234.5, 'en-US')).toBe(currency('€', { compact: true })(1234.5, 'de-DE'))
  })

  it('allows fraction options only in full-number mode', () => {
    expectTypeOf(currency('$', { compact: false, minimumFractionDigits: 2 })).toExtend<ChartValueFormat>()
    const wide = true as boolean
    expectTypeOf(currency('$', { compact: wide })).toExtend<ChartValueFormat>()
    const typeOnly = () => {
      // @ts-expect-error compact mode has fixed fraction options
      currency('$', { compact: true, maximumFractionDigits: 0 })
      // @ts-expect-error a variable compact mode cannot accept fraction options
      currency('$', { compact: wide, minimumFractionDigits: 2 })
      // @ts-expect-error unrelated Intl options are not accepted
      currency('$', { compact: false, notation: 'compact' })
    }
    expect(typeof typeOnly).toBe('function')
  })
})
