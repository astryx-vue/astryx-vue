import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import MultiSelector from './MultiSelector.vue'

afterEach(() => {
  document.body.innerHTML = ''
})

async function openPopup(options: string[]): Promise<HTMLElement> {
  const wrapper = mount(MultiSelector, {
    attachTo: document.body,
    props: { label: 'Labels', options, modelValue: [], required: true },
  })
  await wrapper.get('[aria-haspopup]').trigger('click')
  await nextTick()
  const trigger = wrapper.get('[aria-haspopup]').element
  const popup = document.getElementById(trigger.getAttribute('aria-controls')!)
  expect(popup).not.toBeNull()
  return popup!
}

describe('multiSelector 默认浮层的名字', () => {
  it('打开的列表用字段的 label 命名，不借触发器上的「Select...」', async () => {
    const popup = await openPopup(['Bug', 'Docs'])
    expect(popup.getAttribute('role')).toBe('listbox')
    expect(popup.getAttribute('aria-label')).toBe('Labels')
    expect(popup.hasAttribute('aria-labelledby')).toBe(false)
  })

  it('没有选项时弹层是 group，名字同样是 label', async () => {
    const popup = await openPopup([])
    expect(popup.getAttribute('role')).toBe('group')
    expect(popup.getAttribute('aria-label')).toBe('Labels')
    expect(popup.hasAttribute('aria-labelledby')).toBe(false)
  })
})
