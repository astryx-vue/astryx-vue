import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import Selector from './Selector.vue'

/** 清除后按钮消失：键盘按下时焦点回到触发器；指针按下不抢焦点，焦点留在原处。 */

const options = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
]

afterEach(() => {
  document.body.innerHTML = ''
})

function mountClearable() {
  return mount(Selector, {
    attachTo: document.body,
    props: { 'label': 'Fruit', options, 'modelValue': 'banana', 'hasClear': true, 'onUpdate:modelValue': () => {} },
  })
}

describe('selector clear focus', () => {
  it('returns focus to the trigger after a keyboard clear', async () => {
    const wrapper = mountClearable()
    const clear = wrapper.get<HTMLButtonElement>('.astryx-selector-clear')
    clear.element.focus()
    // 键盘激活按钮派发的 click 没有点击次数。
    clear.element.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 0 }))
    await nextTick()
    await nextTick()
    expect(document.activeElement).toBe(wrapper.get('.astryx-selector-trigger').element)
    wrapper.unmount()
  })

  it('leaves focus where it was after a pointer press', async () => {
    const wrapper = mountClearable()
    const clear = wrapper.get<HTMLButtonElement>('.astryx-selector-clear')
    const down = new MouseEvent('mousedown', { bubbles: true, cancelable: true })
    clear.element.dispatchEvent(down)
    expect(down.defaultPrevented).toBe(true)
    clear.element.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }))
    await nextTick()
    await nextTick()
    expect(document.activeElement).not.toBe(wrapper.get('.astryx-selector-trigger').element)
    wrapper.unmount()
  })
})
