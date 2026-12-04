import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'
import DateTimeInput from '../DateTimeInput/DateTimeInput.vue'
import { provideAstryxLocale } from '../locale/index.js'
import { CUT_TEXT_PAGE_ALIGN_CLASS } from '../utils/textDirection.js'
import TimeInput from './TimeInput.vue'

/**
 * 时间和日期文字按格式化它的语言的方向排：英文时间在右到左页面上仍是 "9:00 AM"，
 * he-IL 的时间在左到右页面上也从右往左读。调用方给的 `dir` 优先，对齐仍跟页面。
 */

let coarse = false

beforeEach(() => {
  coarse = false
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: coarse && query.includes('coarse'),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
    onchange: null,
  }))
})

afterEach(() => {
  document.body.innerHTML = ''
  vi.unstubAllGlobals()
})

function inLocale(locale: string, child: () => ReturnType<typeof h>) {
  return mount(defineComponent({
    setup() {
      provideAstryxLocale(locale)
      return child
    },
  }), { attachTo: document.body })
}

function timeControl(): HTMLInputElement {
  return document.querySelector<HTMLInputElement>('.astryx-time-input-control')!
}

describe('time and date text take the formatting locale\'s direction', () => {
  it('a left-to-right locale reads left to right, with the page\'s alignment', () => {
    inLocale('en-US', () => h(TimeInput, { label: 'Start', modelValue: '14:30' }))
    expect(timeControl().getAttribute('dir')).toBe('ltr')
    expect(timeControl().classList.contains(CUT_TEXT_PAGE_ALIGN_CLASS)).toBe(true)
  })

  it('a right-to-left locale reads right to left', () => {
    inLocale('he-IL', () => h(TimeInput, { label: 'Start', modelValue: '14:30' }))
    expect(timeControl().getAttribute('dir')).toBe('rtl')
  })

  it('a caller\'s dir wins', () => {
    inLocale('he-IL', () => h(TimeInput, { label: 'Start', modelValue: '14:30', dir: 'ltr' }))
    expect(timeControl().getAttribute('dir')).toBe('ltr')
  })

  it('each time option is isolated in the locale\'s direction', async () => {
    inLocale('he-IL', () => h(TimeInput, { label: 'Start', optionInterval: 60 }))
    timeControl().focus()
    timeControl().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }))
    await nextTick()
    const option = document.querySelector('.astryx-time-input-option > .astryx-text-isolate')
    expect(option?.getAttribute('dir')).toBe('rtl')
  })

  it('date and time fields of DateTimeInput take the locale\'s direction', () => {
    inLocale('he-IL', () => h(DateTimeInput, { label: 'Meeting', modelValue: '2026-03-10T10:30' }))
    expect(document.querySelector('.astryx-date-input-field')?.getAttribute('dir')).toBe('rtl')
    expect(timeControl().getAttribute('dir')).toBe('rtl')
  })

  it('the touch sheet fields of DateTimeInput take the locale\'s direction', () => {
    inLocale('he-IL', () => h(DateTimeInput, { label: 'Meeting', modelValue: '2026-03-10T10:30', presentation: 'bottom-sheet' }))
    const texts = Array.from(document.querySelectorAll('.astryx-date-touch-segment > span[dir], .astryx-date-touch-segment > span:not(.astryx-icon)'))
    expect(texts).toHaveLength(2)
    texts.forEach(text => expect(text.getAttribute('dir')).toBe('rtl'))
  })
})
