import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick, ref } from 'vue'
import SelectableCardGroup from '../SelectableCardGroup/SelectableCardGroup.vue'
import TextArea from '../TextArea/TextArea.vue'
import TextInput from '../TextInput/TextInput.vue'
import SelectableCard from './SelectableCard.vue'

enableAutoUnmount(afterEach)
afterEach(() => {
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

describe('selectableCard labelField', () => {
  it('supports #labelField slot with TextInput: picks on focus, manages tabindex, printable char jump, ArrowUp return, and aria-describedby', async () => {
    const selected = ref<string | null>('a')
    const otherText = ref('')
    const wrapper = mount({
      setup() {
        return () => h(SelectableCardGroup, {
          'label': 'Reason',
          'modelValue': selected.value,
          'onUpdate:modelValue': (v: string | string[] | null) => { selected.value = Array.isArray(v) ? (v[0] ?? null) : v },
        }, {
          default: () => [
            h(SelectableCard, { value: 'a', label: 'Too slow' }, { default: () => 'Too slow' }),
            h(SelectableCard, { value: 'other', label: 'Something else' }, {
              labelField: () => h(TextInput, {
                'modelValue': otherText.value,
                'onUpdate:modelValue': (v: string) => { otherText.value = v },
                'label': 'Other reason',
                'description': 'Ignored description',
              }),
            }),
          ],
        })
      },
    }, { attachTo: document.body })

    const cards = wrapper.findAll('.astryx-selectable-card')
    const otherCard = cards[1]!
    const cardRadio = otherCard.get('input[type="radio"]')
    const textInput = otherCard.get('input[type="text"]')

    // 内嵌 TextInput 不渲染 Field 外壳，标签与占位符来自卡片。
    expect(otherCard.find('.astryx-field').exists()).toBe(false)
    expect(textInput.attributes('placeholder')).toBe('Something else')
    expect(textInput.attributes('aria-label')).toBe('Something else')
    // 未选中时离开 Tab 顺序。
    expect(textInput.attributes('tabindex')).toBe('-1')
    expect(otherCard.get('.astryx-text-input').attributes('data-label-field')).toBe('true')

    // 卡片控件上按可打印字符跳转到 labelField 输入框。
    ;(cardRadio.element as HTMLElement).focus()
    await cardRadio.trigger('keydown', { key: 'x' })
    expect(document.activeElement).toBe(textInput.element)

    // 聚焦输入框自动选中卡片并恢复 Tab 顺序。
    await nextTick()
    expect(selected.value).toBe('other')
    expect(textInput.attributes('tabindex')).toBeUndefined()

    // 非密码输入文本写入隐藏副本，作为卡片控件的 aria-describedby。
    await textInput.setValue('Custom note')
    const describedId = cardRadio.attributes('aria-describedby')!
    expect(document.getElementById(describedId)?.textContent).toBe('Custom note')

    // 光标在开头按 ArrowUp 返回卡片控件。
    const inputEl = textInput.element as HTMLInputElement
    inputEl.setSelectionRange(0, 0)
    await textInput.trigger('keydown', { key: 'ArrowUp' })
    expect(document.activeElement).toBe(cardRadio.element)
  })

  it('keeps password labelField text out of card aria-describedby and warns on ignored status', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const wrapper = mount(SelectableCard, {
      attachTo: document.body,
      props: {
        label: 'Custom secret',
        isSelected: true,
        labelField: h(TextInput, {
          'label': 'Secret',
          'modelValue': 's3cr3t',
          'onUpdate:modelValue': () => {},
          'type': 'password',
          'status': { type: 'error', message: 'Nope' },
        }),
      },
    })

    const control = wrapper.get('input[type="checkbox"]')
    const describedId = control.attributes('aria-describedby')!
    expect(document.getElementById(describedId)?.textContent).toBe('')
    expect(wrapper.find('.astryx-field-status').exists()).toBe(false)
    expect(wrapper.get('input[type="password"]').attributes('aria-invalid')).toBeUndefined()
    expect(warn).toHaveBeenCalled()
  })

  it('handles email ArrowUp only when empty and suppresses TextArea counter/status inside labelField', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const wrapper = mount({
      render: () => [
        h(SelectableCard, {
          label: 'Email',
          isSelected: true,
          labelField: h(TextInput, {
            'label': 'Email',
            'modelValue': 'a@b.co',
            'onUpdate:modelValue': () => {},
            'type': 'email',
          }),
        }),
        h(SelectableCard, {
          label: 'Notes',
          isSelected: true,
          labelField: h(TextArea, {
            'label': 'Notes',
            'modelValue': 'hello world',
            'onUpdate:modelValue': () => {},
            'maxLength': 5,
            'status': { type: 'error', message: 'Bad' },
          }),
        }),
      ],
    }, { attachTo: document.body })

    const emailInput = wrapper.get('input[type="email"]')
    ;(emailInput.element as HTMLInputElement).focus()
    await emailInput.trigger('keydown', { key: 'ArrowUp' })
    expect(document.activeElement).toBe(emailInput.element)

    expect(wrapper.find('.astryx-text-area-count').exists()).toBe(false)
    expect(wrapper.get('textarea').attributes('aria-invalid')).toBeUndefined()
    expect(wrapper.get('.astryx-text-area').attributes('data-label-field')).toBe('true')
    expect(warn).toHaveBeenCalled()
  })
})
