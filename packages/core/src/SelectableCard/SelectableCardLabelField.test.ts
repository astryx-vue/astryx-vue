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

    // 内嵌 TextInput 不渲染 Field 外壳，标签与占位符来自卡片，description 不产生悬空引用。
    expect(otherCard.find('.astryx-field').exists()).toBe(false)
    expect(textInput.attributes('placeholder')).toBe('Something else')
    expect(textInput.attributes('aria-label')).toBe('Something else')
    expect(textInput.attributes('aria-describedby')).toBeUndefined()
    // 未选中时离开 Tab 顺序，且无默认正文时标记 data-alone。
    expect(textInput.attributes('tabindex')).toBe('-1')
    expect(otherCard.get('.astryx-text-input').attributes('data-label-field')).toBe('true')
    expect(otherCard.get('.astryx-selectable-card__label-field').attributes('data-alone')).toBe('true')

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

    // 光标不在开头时按 ArrowUp 不离开输入框。
    const inputEl = textInput.element as HTMLInputElement
    inputEl.setSelectionRange(3, 3)
    await textInput.trigger('keydown', { key: 'ArrowUp' })
    expect(document.activeElement).toBe(inputEl)

    // 光标在开头按 ArrowUp 返回卡片控件。
    inputEl.setSelectionRange(0, 0)
    await textInput.trigger('keydown', { key: 'ArrowUp' })
    expect(document.activeElement).toBe(cardRadio.element)
  })

  it('keeps an already-selected card picked without re-emitting change when focusing its labelField', async () => {
    const onChange = vi.fn()
    const wrapper = mount(SelectableCard, {
      attachTo: document.body,
      props: {
        label: 'Custom',
        isSelected: true,
        onChange,
        labelField: h(TextInput, { 'label': 'Custom', 'modelValue': '', 'onUpdate:modelValue': () => {} }),
      },
    })
    await wrapper.get('input[type="text"]').trigger('focus')
    expect(onChange).not.toHaveBeenCalled()
  })

  it('submits both card and labelField values in FormData, and keeps disabled cards focusable without submitting', async () => {
    const wrapper = mount({
      render: () => h('form', [
        h(SelectableCardGroup, {
          htmlName: 'reason',
          label: 'Reason',
          modelValue: 'other',
        }, {
          default: () => [
            h(SelectableCard, { value: 'other', label: 'Other' }, {
              labelField: () => h(TextInput, {
                'label': 'Other',
                'htmlName': 'reasonDetail',
                'modelValue': 'Custom detail',
                'onUpdate:modelValue': () => {},
              }),
            }),
          ],
        }),
        h(SelectableCard, {
          label: 'Locked',
          isSelected: false,
          isDisabled: true,
          labelField: h(TextInput, {
            'label': 'Locked',
            'htmlName': 'lockedDetail',
            'modelValue': 'Ignored',
            'onUpdate:modelValue': () => {},
          }),
        }),
      ]),
    }, { attachTo: document.body })

    const data = new FormData(wrapper.get('form').element as HTMLFormElement)
    expect(data.get('reason')).toBe('other')
    expect(data.get('reasonDetail')).toBe('Custom detail')
    expect(data.get('lockedDetail')).toBeNull()

    const disabledCard = wrapper.findAll('.astryx-selectable-card')[1]!
    const disabledControl = disabledCard.get('input[type="checkbox"]')
    const disabledInput = disabledCard.get('input[type="text"]')
    expect(disabledControl.attributes('aria-disabled')).toBe('true')
    expect(disabledInput.attributes('aria-disabled')).toBe('true')
    ;(disabledControl.element as HTMLElement).focus()
    expect(document.activeElement).toBe(disabledControl.element)
  })

  it('keeps password text out of aria-describedby, composes caller aria-labelledby, and warns on status/statusVariant', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const wrapper = mount({
      render: () => [
        h('span', { id: 'extra-label' }, 'Extra'),
        h(SelectableCard, {
          label: 'Custom secret',
          isSelected: true,
          labelField: h(TextInput, {
            'label': 'Secret',
            'modelValue': 's3cr3t',
            'onUpdate:modelValue': () => {},
            'type': 'password',
            'aria-labelledby': 'extra-label',
            'statusVariant': 'attached',
            'status': { type: 'error', message: 'Nope' },
          }),
        }),
      ],
    }, { attachTo: document.body })

    const control = wrapper.get('input[type="checkbox"]')
    const password = wrapper.get('input[type="password"]')
    const describedId = control.attributes('aria-describedby')!
    expect(document.getElementById(describedId)?.textContent).toBe('')
    expect(password.attributes('aria-labelledby')).toBe(`${control.attributes('id')} extra-label`)
    expect(wrapper.find('.astryx-field-status').exists()).toBe(false)
    expect(password.attributes('aria-invalid')).toBeUndefined()
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('status is ignored inside a labelField'))
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('statusVariant is ignored inside a labelField'))
  })

  it('warns dynamically with the right message when status or statusVariant is added after mount', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const showStatus = ref(false)
    const wrapper = mount({
      setup() {
        return () => h(SelectableCard, {
          label: 'Other',
          isSelected: true,
          labelField: h(TextInput, {
            'label': 'Other',
            'modelValue': '',
            'onUpdate:modelValue': () => {},
            ...(showStatus.value ? { status: { type: 'warning', message: 'Warn' } } : {}),
          }),
        })
      },
    }, { attachTo: document.body })

    expect(warn).not.toHaveBeenCalled()
    showStatus.value = true
    await nextTick()
    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('status is ignored inside a labelField'))
    wrapper.unmount()
  })

  it('handles email ArrowUp only when empty and covers TextArea labelField lifecycle and data-alone toggle', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const email = ref('a@b.co')
    const notesSelected = ref(false)
    const notes = ref('hello world')
    const withBody = ref(true)

    const wrapper = mount({
      setup() {
        return () => [
          h(SelectableCard, {
            label: 'Email',
            isSelected: true,
            labelField: h(TextInput, {
              'label': 'Email',
              'modelValue': email.value,
              'onUpdate:modelValue': (v: string) => { email.value = v },
              'type': 'email',
            }),
          }),
          h(SelectableCard, {
            'label': 'Notes',
            'isSelected': notesSelected.value,
            'onUpdate:isSelected': (v: boolean) => { notesSelected.value = v },
            'labelField': h(TextArea, {
              'label': 'Notes',
              'modelValue': notes.value,
              'onUpdate:modelValue': (v: string) => { notes.value = v },
              'maxLength': 5,
              'status': { type: 'error', message: 'Bad' },
            }),
          }, {
            default: () => withBody.value ? [h('span', 'Helper text')] : [],
          }),
        ]
      },
    }, { attachTo: document.body })

    const emailCard = wrapper.findAll('.astryx-selectable-card')[0]!
    const emailControl = emailCard.get('input[type="checkbox"]')
    const emailInput = emailCard.get('input[type="email"]')
    ;(emailInput.element as HTMLInputElement).focus()
    await emailInput.trigger('keydown', { key: 'ArrowUp' })
    expect(document.activeElement).toBe(emailInput.element)

    await emailInput.setValue('')
    await emailInput.trigger('keydown', { key: 'ArrowUp' })
    expect(document.activeElement).toBe(emailControl.element)

    const notesCard = wrapper.findAll('.astryx-selectable-card')[1]!
    const notesControl = notesCard.get('input[type="checkbox"]')
    const textarea = notesCard.get('textarea')
    expect(notesCard.find('.astryx-field').exists()).toBe(false)
    expect(notesCard.find('.astryx-text-area-count').exists()).toBe(false)
    expect(textarea.attributes('placeholder')).toBe('Notes')
    expect(textarea.attributes('aria-label')).toBe('Notes')
    expect(textarea.attributes('aria-invalid')).toBeUndefined()
    expect(textarea.attributes('tabindex')).toBe('-1')
    expect(notesCard.get('.astryx-text-area').attributes('data-label-field')).toBe('true')
    expect(notesCard.get('.astryx-selectable-card__label-field').attributes('data-alone')).toBeUndefined()

    await textarea.trigger('focus')
    await nextTick()
    expect(notesSelected.value).toBe(true)
    expect(textarea.attributes('tabindex')).toBeUndefined()
    expect(document.getElementById(notesControl.attributes('aria-describedby')!)?.textContent).toBe('hello world')

    ;(textarea.element as HTMLTextAreaElement).focus()
    ;(textarea.element as HTMLTextAreaElement).setSelectionRange(0, 0)
    await textarea.trigger('keydown', { key: 'ArrowUp' })
    expect(document.activeElement).toBe(notesControl.element)

    withBody.value = false
    await nextTick()
    expect(notesCard.get('.astryx-selectable-card__label-field').attributes('data-alone')).toBe('true')
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('TextArea: status is ignored inside a labelField'))
  })
})
