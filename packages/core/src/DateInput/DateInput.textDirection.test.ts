import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'
import { provideAstryxLocale } from '../locale/index.js'
import DateInput from './DateInput.vue'

/** 语言写出来的日期按这门语言的方向排：右到左页面上的英文日期仍从左往右读，调用方的 `dir` 优先。 */

beforeEach(() => {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: false,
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

function inLocale(locale: string, props: Record<string, unknown>) {
  return mount(defineComponent({
    setup() {
      provideAstryxLocale(locale)
      return () => h('div', { dir: 'rtl' }, [h(DateInput, { label: 'Date', modelValue: new Date(2026, 0, 25), ...props })])
    },
  }), { attachTo: document.body })
}

describe('dateInput reads a formatted date in its locale direction', () => {
  it.each([
    ['en-US', 'ltr'],
    ['he', 'rtl'],
    ['ar', 'rtl'],
  ])('a %s date takes dir %s on a right-to-left page', (locale, dir) => {
    const wrapper = inLocale(locale, {})
    expect(wrapper.get('input[role="combobox"]').attributes('dir')).toBe(dir)
  })

  it('lets the caller\'s dir win', () => {
    const wrapper = inLocale('en-US', { dir: 'rtl' })
    expect(wrapper.get('input[role="combobox"]').attributes('dir')).toBe('rtl')
  })

  it('the native date field and its overlay text take the locale direction', () => {
    const wrapper = inLocale('en-US', { presentation: 'native' })
    expect(wrapper.get('input[type="date"]').attributes('dir')).toBe('ltr')
    expect(wrapper.find('.astryx-date-input-overlay-text').attributes('dir')).toBe('ltr')
  })
})
