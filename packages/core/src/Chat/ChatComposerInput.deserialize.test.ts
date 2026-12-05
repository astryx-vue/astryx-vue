import type { ChatComposerTrigger } from './types.js'
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { createStaticSource } from '../composables/useAsyncSource.js'
import ChatComposerInput from './ChatComposerInput.vue'

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  mounted.splice(0).forEach(wrapper => wrapper.unmount())
})

const mentionTrigger: ChatComposerTrigger = {
  character: '@',
  searchSource: createStaticSource([{ id: 'cindy', label: 'Cindy Zhang' }]),
  deserialize: value => value === '@cindy' ? { value, label: 'Cindy Zhang' } : null,
  onSelect: item => ({ value: `@${item.id}`, label: item.label }),
}

function mountInput(props: Record<string, unknown>) {
  const wrapper = mount(ChatComposerInput, {
    attachTo: document.body,
    props: { triggers: [mentionTrigger], debounceMs: 0, ...props },
  })
  mounted.push(wrapper)
  const editable = wrapper.get('.astryx-chat-composer-input__editable').element as HTMLElement
  return { wrapper, editable }
}

function press(editable: HTMLElement, key: string): void {
  editable.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))
}

function placeCaret(editable: HTMLElement, atStart: boolean): void {
  const range = document.createRange()
  range.selectNodeContents(editable)
  range.collapse(atStart)
  const selection = window.getSelection()
  selection?.removeAllRanges()
  selection?.addRange(range)
}

describe('chatComposerInput 草稿里的令牌经 deserialize 还原', () => {
  it('载入的草稿把「@cindy」画成芯片，序列化结果不变，其余整词仍是文字', async () => {
    const onChange = vi.fn()
    const onSubmit = vi.fn()
    const { editable } = mountInput({ modelValue: 'Hi @cindy  @unknown', onChange, onSubmit })
    await nextTick()

    expect(editable.querySelectorAll('[data-astryx-token]')).toHaveLength(1)
    expect(editable.querySelector('[data-astryx-token]')?.getAttribute('data-astryx-token-value')).toBe('@cindy')
    expect(editable.textContent).toContain('@unknown')
    expect(onChange).not.toHaveBeenCalled()

    editable.focus()
    press(editable, 'Enter')
    expect(onSubmit).toHaveBeenCalledWith('Hi @cindy  @unknown')
  })

  it('外部改了值同样还原，Badge 在芯片里渲染', async () => {
    const { wrapper, editable } = mountInput({ modelValue: '' })
    await wrapper.setProps({ modelValue: '@cindy Ping' })
    await nextTick()
    const chip = editable.querySelector('[data-astryx-token]')
    expect(chip).not.toBeNull()
    expect(chip?.textContent).toContain('Cindy Zhang')
    expect(editable.textContent).toContain('Ping')
  })

  it('值对不上的词不还原，含空白的令牌值保持文字', async () => {
    const trigger: ChatComposerTrigger = {
      ...mentionTrigger,
      deserialize: value => ({ value: `${value}!`, label: 'x' }),
    }
    const { editable } = mountInput({ modelValue: '@cindy hello', triggers: [trigger] })
    await nextTick()
    expect(editable.querySelector('[data-astryx-token]')).toBeNull()
    expect(editable.textContent).toBe('@cindy hello')
  })

  it('没有 deserialize 的触发器照旧把草稿当文字', async () => {
    const { editable } = mountInput({ modelValue: '@cindy', triggers: [{ ...mentionTrigger, deserialize: undefined }] })
    await nextTick()
    expect(editable.querySelector('[data-astryx-token]')).toBeNull()
    expect(editable.textContent).toBe('@cindy')
  })

  it('发送后按 ArrowUp 回溯，令牌回到芯片', async () => {
    const onSubmit = vi.fn()
    const { wrapper, editable } = mountInput({ modelValue: '@cindy Ping', onSubmit })
    await nextTick()
    editable.focus()
    press(editable, 'Enter')
    await wrapper.setProps({ modelValue: '' })
    await nextTick()
    expect(editable.querySelector('[data-astryx-token]')).toBeNull()

    placeCaret(editable, true)
    press(editable, 'ArrowUp')
    await nextTick()
    expect(editable.querySelector('[data-astryx-token]')?.getAttribute('data-astryx-token-value')).toBe('@cindy')
    expect(editable.textContent).toContain('Ping')
  })
})
