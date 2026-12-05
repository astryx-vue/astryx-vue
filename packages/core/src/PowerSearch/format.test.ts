import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { h } from 'vue'
import InternationalizationProvider from '../InternationalizationProvider/InternationalizationProvider.vue'
import { powerSearchSheetMessages } from '../locale/messages/power-search-sheet.js'
import { powerSearchMessages } from '../locale/messages/power-search.js'
import { characterCount } from '../utils/characters.js'
import { formatFilterValue } from './format.js'
import PowerSearchToken from './PowerSearchToken.vue'

describe('formatFilterValue', () => {
  it('truncates by graphemes and counts the ellipsis toward the limit', () => {
    const family = '\u{1F468}\u{200D}\u{1F469}\u{200D}\u{1F467}'.repeat(3)
    const out = formatFilterValue(
      { type: 'string' },
      { type: 'string', value: family },
      2,
      powerSearchMessages.en,
      'en',
    )
    expect(characterCount(out)).toBe(2)
    expect(out.endsWith('…')).toBe(true)
    expect(out.includes('\u{200D}')).toBe(true)
  })
})

describe('formatFilterValue date_absolute', () => {
  // 2026-03-09T15:00:00Z，也就是东京的 3 月 10 日零点。
  const tokyoMidnight = Date.UTC(2026, 2, 9, 15) / 1000

  it('reads a calendar day in the given zone, and as the UTC day without one', () => {
    const operator = { type: 'date_absolute' } as const
    const value = { type: 'date_absolute', unixSeconds: tokyoMidnight } as const
    expect(formatFilterValue(operator, value, 40, powerSearchMessages.en, 'en', 'Asia/Tokyo')).toBe('Mar 10, 2026')
    expect(formatFilterValue(operator, value, 40, powerSearchMessages.en, 'en')).toBe('Mar 9, 2026')
    expect(formatFilterValue({ ...operator, isDateOnly: true }, value, 40, powerSearchMessages.en, 'en')).toBe('Mar 9, 2026')
  })

  it('gives isDateOnly: false its time of day, in the given zone', () => {
    const out = formatFilterValue(
      { type: 'date_absolute', isDateOnly: false },
      { type: 'date_absolute', unixSeconds: tokyoMidnight },
      40,
      powerSearchMessages.en,
      'en',
      'Asia/Tokyo',
    )
    expect(out).toContain('Mar 10, 2026')
    expect(out).toMatch(/12:00\s?AM/)
  })
})

describe('formatFilterValue date_range', () => {
  const operator = { type: 'date_range' } as const
  const abs = (unixSeconds: number) => ({ type: 'ABSOLUTE', unixSeconds }) as const
  const value = (start: number, end: number) => ({ type: 'date_range', value: { start: abs(start), end: abs(end) } }) as const
  const march9 = Date.UTC(2026, 2, 9) / 1000
  const read = (filter: Parameters<typeof formatFilterValue>[1], timeZone?: string, canReadClock?: boolean) =>
    // Intl 在区间的短横两侧写窄空格，统一成普通空格再比。
    formatFilterValue(operator, filter, 80, powerSearchMessages.en, 'en', timeZone, 'gregory', undefined, canReadClock).replace(/\s/g, ' ')

  it('reads the two days, sharing the fields they have in common', () => {
    expect(read(value(march9, march9 + 86400 + 86399))).toBe('Mar 9 – 10, 2026')
  })

  it('reads one day once when both ends fall on it', () => {
    expect(read(value(march9, march9 + 86399))).toBe('Mar 9, 2026')
  })

  it('reads the days in the given zone, and as UTC days without one', () => {
    const tokyoStart = Date.UTC(2026, 2, 9, 15) / 1000
    expect(read(value(tokyoStart, tokyoStart + 86399), 'Asia/Tokyo')).toBe('Mar 10, 2026')
    expect(read(value(tokyoStart, tokyoStart + 86399))).toBe('Mar 9 – 10, 2026')
  })

  it('resolves a now or relative end to its day', () => {
    const range = { type: 'date_range', value: { start: abs(march9), end: { type: 'NOW' } } } as const
    vi.useFakeTimers({ now: Date.UTC(2026, 2, 12, 8) })
    try {
      expect(read(range)).toBe('Mar 9 – 12, 2026')
    }
    finally {
      vi.useRealTimers()
    }
  })

  it('reads "date range" for a clock-reading range when the clock cannot be read', () => {
    const range = { type: 'date_range', value: { start: abs(march9), end: { type: 'NOW' } } } as const
    expect(read(range, undefined, false)).toBe('date range')
    expect(read(value(march9, march9 + 86399), undefined, false)).toBe('Mar 9, 2026')
  })
})

describe('formatFilterValue in the provider locale', () => {
  it('joins a list with the locale\'s list format', () => {
    const operator = { type: 'enum_list', values: [{ value: 'a', label: 'Rot' }, { value: 'b', label: 'Grün' }, { value: 'c', label: 'Blau' }] } as const
    const value = { type: 'enum_list', value: ['a', 'b', 'c'] } as const
    expect(formatFilterValue(operator, value, 40, powerSearchMessages.en, 'de-DE')).toBe('Rot, Grün und Blau')
    expect(formatFilterValue({ type: 'string_list' }, { type: 'string_list', value: ['x', 'y'] }, 40, powerSearchMessages.en, 'en')).toBe('x, y')
  })

  it('reads a relative date as its choice, in the given messages', () => {
    const operator = { type: 'date_relative' } as const
    const value = { type: 'date_relative', value: '3d_ago' } as const
    expect(formatFilterValue(operator, value, 40, powerSearchMessages.en, 'en')).toBe('3 days ago')
    expect(formatFilterValue(operator, value, 40, powerSearchMessages['zh-CN'], 'zh-CN', undefined, 'gregory', powerSearchSheetMessages['zh-CN'])).toBe('3 天前')
    expect(formatFilterValue(operator, { type: 'date_relative', value: 'last_quarter' }, 40, powerSearchMessages.en, 'en')).toBe('last_quarter')
  })
})

describe('powerSearchToken value text', () => {
  it('reads a relative date as its translated choice under the provider locale', () => {
    const wrapper = mount(InternationalizationProvider, {
      props: { locale: 'zh-CN' },
      slots: {
        default: () => h(PowerSearchToken, {
          fieldLabel: '创建时间',
          operator: { key: 'within', label: '在', value: { type: 'date_relative' } },
          filter: { field: 'created', operator: 'within', value: { type: 'date_relative', value: '2w_from_now' } },
          maxLength: 40,
          messages: powerSearchMessages['zh-CN'],
          locale: 'zh-CN',
        }),
      },
    })
    expect(wrapper.text()).toContain('2 周后')
    expect(wrapper.text()).not.toContain('2w_from_now')
  })
})
