import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { defineComponent, h, ref, watch } from 'vue'
import ChatComposerInput from './ChatComposerInput.vue'

/**
 * 页面点按钮载入草稿时，文字和占位文字的去留落在同一轮更新里：
 * Vue 的 `watch` 默认在组件重新渲染之前运行，写进编辑区的文字和 `isEmpty` 一起提交，
 * 浏览器绘制前不会出现「文字压在占位文字上」的那一帧。
 */

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  mounted.splice(0).forEach(wrapper => wrapper.unmount())
})

describe('chatComposerInput controlled value set by the page', () => {
  it('drops the placeholder in the same update that writes the text', async () => {
    const frames: Array<{ text: string, placeholder: boolean }> = []
    const Page = defineComponent({
      setup() {
        const draft = ref('')
        // 父级的 post 回调在这一轮 DOM 更新全部提交后运行：这就是浏览器下一次能画出来的样子。
        watch(draft, () => {
          frames.push({
            text: document.querySelector('.astryx-chat-composer-input__editable')?.textContent ?? '',
            placeholder: document.querySelector('.astryx-chat-composer-input__placeholder') != null,
          })
        }, { flush: 'post' })
        return () => h('div', [
          h('button', { type: 'button', onClick: () => { draft.value = 'Saved draft' } }, 'Load draft'),
          h(ChatComposerInput, { 'modelValue': draft.value, 'onUpdate:modelValue': (value: string) => { draft.value = value } }),
        ])
      },
    })
    const wrapper = mount(Page, { attachTo: document.body })
    mounted.push(wrapper)
    expect(wrapper.find('.astryx-chat-composer-input__placeholder').exists()).toBe(true)

    await wrapper.get('button').trigger('click')

    expect(frames).toEqual([{ text: 'Saved draft', placeholder: false }])
  })
})
