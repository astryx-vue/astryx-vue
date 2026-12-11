/**
 * @file nestedControlKinds.fields.test.ts
 * @input TextInput、TextArea、NumberInput 起始图标里的展开摘要、菜单勾选项、可编辑文字
 * @output 点（NumberInput 是抬起指针）这些嵌套控件不会把焦点移到输入框；点图标本身照样移过去
 */
import type { Component } from 'vue'
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { h } from 'vue'
import NumberInput from './NumberInput/NumberInput.vue'
import TextArea from './TextArea/TextArea.vue'
import TextInput from './TextInput/TextInput.vue'

const CONTROLS = [
  ['展开摘要', () => h('details', [h('summary', { class: 'nested' }, 'Hint'), 'Use quotes'])],
  ['菜单勾选项', () => h('span', { 'class': 'nested', 'role': 'menuitemcheckbox', 'aria-checked': 'false' }, 'Pin')],
  ['可编辑文字', () => h('span', { class: 'nested', contenteditable: '' }, 'Draft')],
] as const

const FIELDS: Array<{ name: string, component: Component, field: string, event: string }> = [
  { name: 'TextInput', component: TextInput, field: 'input', event: 'click' },
  { name: 'TextArea', component: TextArea, field: 'textarea', event: 'click' },
  { name: 'NumberInput', component: NumberInput, field: 'input', event: 'pointerup' },
]

afterEach(() => {
  document.body.innerHTML = ''
})

function fire(element: Element, type: string): void {
  element.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true }))
}

describe.each(FIELDS)('$name 的起始图标', ({ component, field, event }) => {
  it.each(CONTROLS)('点图标里的%s 不把焦点移到输入框', (_name, control) => {
    const wrapper = mount(component, {
      attachTo: document.body,
      props: { label: 'Search' },
      slots: { icon: control },
    })
    fire(wrapper.get('.nested').element, event)
    expect(document.activeElement).not.toBe(wrapper.get(field).element)
    wrapper.unmount()
  })

  it('点图标里不是控件的地方，焦点移到输入框', () => {
    const wrapper = mount(component, {
      attachTo: document.body,
      props: { label: 'Search' },
      slots: { icon: () => h('span', { class: 'plain' }, '*') },
    })
    fire(wrapper.get('.plain').element, event)
    expect(document.activeElement).toBe(wrapper.get(field).element)
    wrapper.unmount()
  })
})
