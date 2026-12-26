import { describe, expect, it } from 'vitest'
import { formatChartFallback } from './messages.js'

describe('formatChartFallback', () => {
  it('replaces simple placeholders and preserves unknown ones', () => {
    expect(formatChartFallback('{label} data', { label: 'Sales' }, 'en')).toBe('Sales data')
    expect(formatChartFallback('{unknown}', {}, 'en')).toBe('{unknown}')
  })

  it('formats ICU numbers and English plural rules', () => {
    const template = '{name}: {points, number} {points, plural, one {point} other {points}}, from {min} at {minPlace} to {max} at {maxPlace}, {missing, number} missing'
    expect(formatChartFallback(template, {
      name: 'Revenue',
      points: 1,
      min: '$10',
      minPlace: 'Jan',
      max: '$10',
      maxPlace: 'Jan',
      missing: 0,
    }, 'en')).toBe('Revenue: 1 point, from $10 at Jan to $10 at Jan, 0 missing')
    expect(formatChartFallback(template, {
      name: 'Revenue',
      points: 1200,
      min: '$10',
      minPlace: 'Jan',
      max: '$9,800',
      maxPlace: 'Dec',
      missing: 2,
    }, 'en')).toBe('Revenue: 1,200 points, from $10 at Jan to $9,800 at Dec, 2 missing')
  })

  it('supports exact plural matches and # replacement', () => {
    expect(formatChartFallback('{n, plural, =0 {none} one {# item} other {# items}}', { n: 0 }, 'en')).toBe('none')
    expect(formatChartFallback('{n, plural, =0 {none} one {# item} other {# items}}', { n: 1 }, 'en')).toBe('1 item')
    expect(formatChartFallback('{n, plural, =0 {none} one {# item} other {# items}}', { n: 1000 }, 'en')).toBe('1,000 items')
  })
})
