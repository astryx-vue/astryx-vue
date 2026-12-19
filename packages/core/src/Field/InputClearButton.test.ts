import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'
import { provideAstryxLocale } from '../locale/context.js'
import InputClearButton from './InputClearButton.vue'

function mountClear(label: string, locale?: string) {
  const Parent = defineComponent({
    setup() {
      if (locale != null)
        provideAstryxLocale(locale)
      return () => h(InputClearButton, { label, class: 'extra-clear' })
    },
  })
  return mount(Parent, { attachTo: document.body })
}

describe('inputClearButton', () => {
  afterEach(() => {
    vi.useRealTimers()
    document.body.innerHTML = ''
  })

  it('提示只说 Clear，无障碍名保留字段名', async () => {
    vi.useFakeTimers()
    const wrapper = mountClear('Clear Name')
    const button = wrapper.get('button')
    expect(button.attributes('aria-label')).toBe('Clear Name')
    expect(button.classes()).toContain('astryx-input-clear-button')
    expect(button.classes()).toContain('extra-clear')
    expect(wrapper.find('.astryx-input-clear-icon').exists()).toBe(true)
    expect(wrapper.get('.astryx-input-clear-glyph').element.contains(wrapper.get('.astryx-input-clear-icon').element)).toBe(true)

    await button.trigger('pointerenter')
    vi.advanceTimersByTime(200)
    await nextTick()
    expect(document.body.querySelector('[role="tooltip"]')?.textContent).toBe('Clear')
    // 名称已经包含提示文字：提示不再挂成描述，读屏只读一遍「Clear」。
    expect(button.attributes('aria-describedby')).toBeUndefined()
    wrapper.unmount()
  })

  it('中文提示是「清除」，无障碍名仍然带字段名', async () => {
    vi.useFakeTimers()
    const wrapper = mountClear('清除姓名', 'zh-CN')
    expect(wrapper.get('button').attributes('aria-label')).toBe('清除姓名')
    await wrapper.get('button').trigger('pointerenter')
    vi.advanceTimersByTime(200)
    await nextTick()
    expect(document.body.querySelector('[role="tooltip"]')?.textContent).toBe('清除')
    wrapper.unmount()
  })
})

describe('inputClearButton glyph pointer events', () => {
  it('restores pointer events inside Button\'s non-interactive icon box', async () => {
    const { readFileSync } = await import('node:fs')
    const { dirname, resolve } = await import('node:path')
    const { fileURLToPath } = await import('node:url')
    const css = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '../../styles/field.css'), 'utf8')
    const rule = css.slice(css.indexOf('.astryx-input-clear-glyph {'), css.indexOf('}', css.indexOf('.astryx-input-clear-glyph {')))
    expect(rule).toContain('display: contents')
    expect(rule).toContain('pointer-events: auto')
  })
})

describe('inputClearButton target under a fine pointer', () => {
  it('grows to 24 px into the padding and toward the field end, never toward the text', async () => {
    const { readFileSync } = await import('node:fs')
    const { dirname, resolve } = await import('node:path')
    const { fileURLToPath } = await import('node:url')
    const css = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '../../styles/field.css'), 'utf8')
    const fine = css.slice(css.indexOf('@media (pointer: fine)'))
    const rule = fine.slice(fine.indexOf('.astryx-input-clear-button::after {'), fine.indexOf('}'))
    // 20 px button: 2 px up and down, 4 px at the end, nothing at the start.
    expect(rule).toContain('inset-block: -2px')
    expect(rule).toContain('inset-inline-start: 0')
    expect(rule).toContain('inset-inline-end: -4px')
    expect(rule).toContain('clip-path: polygon(evenodd')
    expect(fine).toContain('.astryx-input-clear-button:dir(rtl)::after')
  })
})
