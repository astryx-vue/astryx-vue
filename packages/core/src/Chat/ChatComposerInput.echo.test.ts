import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import ChatComposerInput from './ChatComposerInput.vue'

/**
 * 受控父级晚一步、按顺序提交每个发出的值时，输入框认出这些回声，
 * 不重建内容、不挪光标、不丢新打的字。
 */

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  mounted.splice(0).forEach(wrapper => wrapper.unmount())
})

function mountControlled(modelValue: string) {
  const emitted: string[] = []
  const wrapper = mount(ChatComposerInput, {
    attachTo: document.body,
    props: { modelValue, 'debounceMs': 0, 'onUpdate:modelValue': (value: string) => emitted.push(value) },
  })
  mounted.push(wrapper)
  const editable = wrapper.get('.astryx-chat-composer-input__editable').element as HTMLElement
  return { wrapper, editable, emitted }
}

/** 把编辑区内容换成 `text`、光标放到末尾，然后发一次 input。 */
function type(editable: HTMLElement, text: string): void {
  editable.focus()
  editable.textContent = text
  const range = document.createRange()
  range.selectNodeContents(editable)
  range.collapse(false)
  const selection = window.getSelection()
  selection?.removeAllRanges()
  selection?.addRange(range)
  editable.dispatchEvent(new InputEvent('input', { bubbles: true }))
}

/** 编辑区里的文字节点是不是还是同一个（重建会换掉它）。 */
function firstNode(editable: HTMLElement): Node | null {
  return editable.firstChild
}

describe('chatComposerInput 晚到的回声', () => {
  it('父级晚一步提交较早发出的值时保留新打的字', async () => {
    const { wrapper, editable, emitted } = mountControlled('')
    type(editable, 'h')
    type(editable, 'he')
    type(editable, 'hel')
    expect(emitted).toEqual(['h', 'he', 'hel'])
    const node = firstNode(editable)
    for (const value of emitted) {
      await wrapper.setProps({ modelValue: value })
      expect(editable.textContent).toBe('hel')
    }
    expect(firstNode(editable)).toBe(node)
  })

  it('回车发送后的清空也排队，父级晚提交清空时不清掉下一条', async () => {
    const { wrapper, editable, emitted } = mountControlled('')
    type(editable, 'first')
    editable.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }))
    await nextTick()
    type(editable, 'n')
    expect(emitted).toEqual(['first', '', 'n'])
    await wrapper.setProps({ modelValue: 'first' })
    await wrapper.setProps({ modelValue: '' })
    expect(editable.textContent).toBe('n')
    await wrapper.setProps({ modelValue: 'n' })
    expect(editable.textContent).toBe('n')
  })

  it('第一次发出的值等于父级已有的值时不记，下一个晚到的回声照样认得出', async () => {
    const { wrapper, editable, emitted } = mountControlled('')
    // 空白读作空串，和父级已有的值一样，父级不会因此重新渲染。
    type(editable, '   ')
    type(editable, '   a')
    expect(emitted).toEqual(['', '   a'])
    type(editable, '   ab')
    await wrapper.setProps({ modelValue: '   a' })
    expect(editable.textContent).toBe('   ab')
  })

  it('父级跳过这些发出的值后自己设的空值照常应用，哪怕用户曾经清空过', async () => {
    const { wrapper, editable } = mountControlled('draft')
    await nextTick()
    type(editable, '')
    type(editable, 'next')
    // 父级没有提交上面两次，直接换成另一个会话的空草稿。
    await wrapper.setProps({ modelValue: 'other' })
    expect(editable.textContent).toBe('other')
    type(editable, 'other!')
    await wrapper.setProps({ modelValue: '' })
    expect(editable.textContent).toBe('')
  })

  it('用户打字后父级设的新值仍然会还原', async () => {
    const { wrapper, editable } = mountControlled('')
    type(editable, 'typed')
    await wrapper.setProps({ modelValue: 'loaded draft' })
    expect(editable.textContent).toBe('loaded draft')
  })
})
