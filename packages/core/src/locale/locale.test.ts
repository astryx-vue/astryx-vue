import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'
import { formatCalendarMonth, formatDayNumber, standaloneShortWeekdayNames, weekdayNames } from './format.js'
import { normalizeLocale, provideAstryxLocale, useAstryxMessages } from './index.js'
import { astryxMessages } from './messages.js'

describe('locale', () => {
  it('defaults to English and keeps tags that have their own catalog', () => {
    expect(normalizeLocale(undefined)).toBe('en')
    expect(normalizeLocale('en')).toBe('en')
    expect(normalizeLocale('en-us')).toBe('en-US')
    expect(normalizeLocale('en-GB')).toBe('en-GB')
    expect(normalizeLocale('zh')).toBe('zh-CN')
    expect(normalizeLocale('zh-CN')).toBe('zh-CN')
    expect(normalizeLocale('zh-Hans')).toBe('zh-CN')
    expect(normalizeLocale('zh-TW')).toBe('zh-TW')
    expect(normalizeLocale('ja-jp')).toBe('ja-JP')
    expect(normalizeLocale('not a locale')).toBe('en')
  })

  it('formats months and Sunday-first weekdays for both locales', () => {
    expect(formatCalendarMonth(2024, 3, 'en')).toBe('March 2024')
    expect(formatCalendarMonth(2024, 3, 'zh-CN')).toBe('2024年3月')
    expect(weekdayNames('en', 'narrow')).toEqual(['S', 'M', 'T', 'W', 'T', 'F', 'S'])
    expect(standaloneShortWeekdayNames('en')).toEqual(['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'])
    expect(standaloneShortWeekdayNames('zh-CN')[0]).toBe('周日')
    expect(weekdayNames('zh-CN', 'narrow')[0]).toBe('日')
  })

  it('单独成行的月份标题在 CLDR 要求大写的语言里首字母大写', () => {
    expect(formatCalendarMonth(2026, 10, 'es')).toBe('Octubre de 2026')
    expect(formatCalendarMonth(2026, 10, 'fr-FR')).toBe('Octobre 2026')
    expect(formatCalendarMonth(2026, 10, 'ru-RU').startsWith('Октябрь')).toBe(true)
    expect(formatCalendarMonth(2026, 10, 'uk-UA').startsWith('Жовтень')).toBe(true)
    expect(formatCalendarMonth(2026, 10, 'de-DE')).toBe('Oktober 2026')
    expect(formatCalendarMonth(2026, 10, 'pt-BR').startsWith('outubro')).toBe(true)
  })

  it('reads CLDR weekday headers for every vendored locale, then the base language, then English', () => {
    expect(standaloneShortWeekdayNames('fr-FR')).toEqual(['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'])
    expect(standaloneShortWeekdayNames('ja-JP')[1]).toBe('月')
    expect(standaloneShortWeekdayNames('zh-TW')).toEqual(['週日', '週一', '週二', '週三', '週四', '週五', '週六'])
    expect(standaloneShortWeekdayNames('pt-PT')[6]).toBe('sáb.')
    expect(standaloneShortWeekdayNames('fa-IR')).toEqual(['۱ش', '۲ش', '۳ش', '۴ش', '۵ش', 'ج', 'ش'])
    expect(standaloneShortWeekdayNames('en-GB')).toEqual(['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'])
    expect(standaloneShortWeekdayNames('xx')).toEqual(['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'])
  })

  it('writes a language with no vendored row from Intl: abbreviated names when all seven fit, narrow otherwise', () => {
    // tr 的缩写写法（Paz、Pzt ...）七个都在四个字符内。
    expect(standaloneShortWeekdayNames('tr')).toEqual(weekdayNames('tr', 'short'))
    // sw 的缩写写法超过四个字符，退到窄写法。
    const long = weekdayNames('sw', 'short')
    expect(long.some(name => [...name].length > 4)).toBe(true)
    expect(standaloneShortWeekdayNames('sw')).toEqual(weekdayNames('sw', 'narrow'))
  })

  it('writes day numbers in the locale digits', () => {
    expect(formatDayNumber(12, 'en')).toBe('12')
    expect(formatDayNumber(12, 'ar-EG')).toBe('١٢')
    expect(formatDayNumber(12, 'fa-IR')).toBe('۱۲')
    expect(formatDayNumber(1000, 'en')).toBe('1000')
  })

  it('keeps a regional English tag and still reads the English copy', () => {
    const Probe = defineComponent({
      setup() {
        const messages = useAstryxMessages()
        return () => h('span', messages.value.selector.placeholder)
      },
    })
    const Parent = defineComponent({
      setup() {
        provideAstryxLocale('en-GB')
        return () => h(Probe)
      },
    })
    expect(mount(Parent).text()).toBe('Select…')
  })

  it('reads messages from the provided locale', () => {
    const Probe = defineComponent({
      setup() {
        const messages = useAstryxMessages()
        return () => h('span', messages.value.selector.placeholder)
      },
    })
    const Parent = defineComponent({
      setup() {
        provideAstryxLocale('zh-CN')
        return () => h(Probe)
      },
    })
    expect(mount(Parent).text()).toBe('请选择')
  })

  it('keeps the English and Chinese strings for inputs and pagination', () => {
    expect(astryxMessages.en.dateInput.clear('Name')).toBe('Clear Name')
    expect(astryxMessages.en.dateInput.clear(undefined)).toBe('Clear')
    expect(astryxMessages['zh-CN'].dateInput.clear('日期')).toBe('清除日期')
    expect(astryxMessages.en.numberInput.increment(undefined)).toBe('Increment')
    expect(astryxMessages['zh-CN'].numberInput.decrement('数量')).toBe('减少数量')
    expect(astryxMessages.en.pagination.total(10, 1, 10)).toBe('1–10 of 10')
    expect(astryxMessages['zh-CN'].pagination.total(10, 1, 10)).toBe('共 10 条，显示 1-10')
    expect(astryxMessages.en.pagination.compact(1, 20)).toBe('1 / 20')
    expect(astryxMessages['zh-CN'].pagination.compact(1, 20)).toBe('1 / 20')
    expect(astryxMessages['zh-CN'].selector.placeholder).toBe('请选择')
  })
})
