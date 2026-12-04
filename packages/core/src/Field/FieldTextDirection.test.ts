import type { FieldSlotProps } from './types.js'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { h, nextTick } from 'vue'
import { CUT_TEXT_PAGE_ALIGN_CLASS } from '../utils/textDirection.js'
import Field from './Field.vue'
import FieldStatus from './FieldStatus.vue'
import StatusGlyph from './StatusGlyph.vue'

/**
 * 字段的标签、描述和状态文字：没有右到左字母的纯文字套进 `dir="ltr"` 的 span，
 * 右到左页面上保持写下的顺序；带右到左字母的文字沿用页面方向；隐藏的标签原样输出。
 */

function mountField(props: { label: string } & Record<string, unknown>) {
  return mount(Field, {
    props: { inputId: 'site', ...props },
    slots: { default: (field: FieldSlotProps) => h('input', { 'id': 'site', 'aria-describedby': field.describedBy }) },
  })
}

function directionSpan(element: Element): Element | null {
  return element.querySelector(':scope > span[dir]')
}

describe('field text keeps its written order', () => {
  it('puts plain left-to-right label, description and status text in a dir="ltr" span', () => {
    const wrapper = mountField({ label: 'Prefix https://', description: '+3 more', status: { type: 'error', message: 'Use https://' } })
    for (const selector of ['.astryx-field-label', '.astryx-field-description', '.astryx-field-status']) {
      const span = directionSpan(wrapper.get(selector).element)
      expect(span?.getAttribute('dir'), selector).toBe('ltr')
      expect(span?.classList.contains(CUT_TEXT_PAGE_ALIGN_CLASS), selector).toBe(true)
    }
    expect(directionSpan(wrapper.get('.astryx-field-label').element)?.textContent).toBe('Prefix https://')
    expect(wrapper.get('.astryx-field-label').text()).toBe('Prefix https://')
  })

  it('leaves text with a right-to-left letter in the page\'s direction', () => {
    const wrapper = mountField({ label: 'example.com موقع', description: 'وصف' })
    expect(directionSpan(wrapper.get('.astryx-field-label').element)).toBeNull()
    expect(wrapper.get('.astryx-field-label').text()).toBe('example.com موقع')
    expect(directionSpan(wrapper.get('.astryx-field-description').element)).toBeNull()
  })

  it('keeps a hidden label and its description as written', () => {
    const wrapper = mountField({ label: 'Site', description: 'https://', isLabelHidden: true })
    expect(directionSpan(wrapper.get('.astryx-field-label').element)).toBeNull()
    expect(directionSpan(wrapper.get('.astryx-field-description').element)).toBeNull()
  })

  it('wraps a detached status message inside its text span', () => {
    const wrapper = mount(FieldStatus, { props: { type: 'error', message: '+3', variant: 'detached' } })
    const message = wrapper.get('.astryx-field-status > span:not(.astryx-field-icon)').element
    expect(message.querySelector('span[dir="ltr"]')?.textContent).toBe('+3')
  })

  it('keeps the written order of a selector\'s status tooltip', async () => {
    const wrapper = mount(StatusGlyph, { props: { type: 'error', message: 'Use https://', tooltip: true }, attachTo: document.body })
    await wrapper.get('button').trigger('focus')
    await nextTick()
    await nextTick()
    const id = wrapper.get('button').attributes('aria-describedby')!
    expect(document.getElementById(id)?.textContent?.trim()).toBe('\u2066Use https://\u2069')
    wrapper.unmount()
  })
})
