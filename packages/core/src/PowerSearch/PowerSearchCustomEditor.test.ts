import type { Component } from 'vue'
import type { PartialFilter, PowerSearchConfig, PowerSearchFilter } from './types.js'
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, ref } from 'vue'
import PowerSearchEditor from './PowerSearchEditor.vue'
import { buttonByText, click, openSheet, phone, pickField, renderPowerSearch, settle, step } from './sheetTestUtils.js'
// 底部弹层平时按需加载；这里在收集阶段先编译好，打开它的用例不会因为第一次编译超时。
import '../BottomSheet/BottomSheet.vue'

enableAutoUnmount(afterEach)

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  document.body.innerHTML = ''
})

/** 自己留草稿、自己接 Enter 的编辑器，像组合框那样：浮层的 Enter 处理看到的是已处理的按键。 */
const DraftEditor = defineComponent({
  props: { placeholder: String },
  emits: ['save'],
  setup(props, { emit }) {
    const draft = ref('')
    return () => h('input', {
      'aria-label': 'Code',
      'placeholder': props.placeholder,
      'value': draft.value,
      'onInput': (event: Event) => {
        draft.value = (event.target as HTMLInputElement).value
      },
      'onKeydown': (event: KeyboardEvent) => {
        if (event.key === 'Enter') {
          event.preventDefault()
          emit('save', draft.value === '' ? null : draft.value.toUpperCase())
        }
      },
    })
  },
})

/** 报告每次改动，在一次不拦下的 Enter 里发 save。`saved` 决定 save 带什么值。 */
function enterSaveEditor(saved: (value: string) => string | null): Component {
  return defineComponent({
    props: { modelValue: String },
    emits: ['update:modelValue', 'save'],
    setup(props, { emit }) {
      return () => h('input', {
        'aria-label': 'Code',
        'value': props.modelValue,
        'onInput': (event: Event) => emit('update:modelValue', (event.target as HTMLInputElement).value),
        'onKeydown': (event: KeyboardEvent) => {
          if (event.key === 'Enter')
            emit('save', saved((event.target as HTMLInputElement).value))
        },
      })
    },
  })
}

/** 写在 save 之前的编辑器：只报告改动。 */
const ChangeEditor = defineComponent({
  props: { modelValue: String },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    return () => h('input', {
      'aria-label': 'Code',
      'value': props.modelValue,
      'onInput': (event: Event) => emit('update:modelValue', (event.target as HTMLInputElement).value),
    })
  },
})

function customConfig(Editor: Component): PowerSearchConfig {
  return {
    name: 'custom',
    fields: [
      { key: 'group', label: 'Group', operators: [{ key: 'all_of', label: 'all of', value: { type: 'nested' } }] },
      { key: 'code', label: 'Code', operators: [{ key: 'is', label: 'is', value: { type: 'custom', Editor, getString: value => value } }] },
    ],
  }
}

function mountEditor(
  Editor: Component,
  filter: PartialFilter = { field: 'code', operator: 'is' },
  config: PowerSearchConfig = customConfig(Editor),
) {
  const onSave = vi.fn<(filter: PowerSearchFilter | null) => void>()
  const wrapper = mount(PowerSearchEditor, {
    attachTo: document.body,
    props: { config, filter, mode: 'create', onSave, onCancel: () => {} },
  })
  return { wrapper, onSave }
}

async function typeAndEnter(wrapper: ReturnType<typeof mountEditor>['wrapper'], text: string): Promise<void> {
  const input = wrapper.get('input[aria-label="Code"]')
  await input.setValue(text)
  await input.trigger('keydown', { key: 'Enter' })
  await flushPromises()
}

describe('power search custom editor focus', () => {
  it('focuses an iframe before other controls, skips native disabled controls with tabindex, and refocuses after a field switch', async () => {
    const Editor = defineComponent(() => () => [
      h('iframe', { title: 'Custom frame', tabindex: 0 }),
      h('button', { type: 'button', disabled: true, tabindex: 0 }, 'Disabled'),
      h('button', { type: 'button' }, 'Enabled'),
    ])
    const base = customConfig(Editor)
    const config: PowerSearchConfig = {
      ...base,
      fields: [
        ...base.fields,
        { key: 'title', label: 'Title', operators: [{ key: 'contains', label: 'contains', value: { type: 'string' } }] },
      ],
    }
    const { wrapper } = mountEditor(Editor, { field: 'code', operator: 'is' }, config)
    const frame = () => wrapper.get('iframe[title="Custom frame"]').element
    await vi.waitFor(() => expect(document.activeElement).toBe(frame()))
    expect(wrapper.get('button[disabled]').element).not.toBe(document.activeElement)

    const field = () => wrapper.findAllComponents({ name: 'AstryxSelector' })[0]!
    field().vm.$emit('update:modelValue', 'title')
    await vi.waitFor(() => expect(document.activeElement).toBe(wrapper.get('input').element))
    field().vm.$emit('update:modelValue', 'code')
    await vi.waitFor(() => expect(document.activeElement).toBe(frame()))
  })

  it('skips a leading native disabled control with tabindex and focuses the next enabled control', async () => {
    const Editor = defineComponent(() => () => [
      h('button', { type: 'button', disabled: true, tabindex: 0 }, 'Disabled'),
      h('button', { type: 'button' }, 'Enabled'),
    ])
    const { wrapper } = mountEditor(Editor)
    const enabled = wrapper.findAll('button').find(button => button.text() === 'Enabled')!.element
    await vi.waitFor(() => expect(document.activeElement).toBe(enabled))
  })
})

describe('power search custom operator editor save', () => {
  it('saves the filter once when the editor\'s own Enter emits save', async () => {
    const { wrapper, onSave } = mountEditor(DraftEditor)
    await typeAndEnter(wrapper, 'ab12')
    expect(onSave).toHaveBeenCalledTimes(1)
    expect(onSave).toHaveBeenCalledWith({ field: 'code', operator: 'is', value: { type: 'custom', value: 'AB12' } })
  })

  it('saves nothing when the editor emits save with no value', async () => {
    const { wrapper, onSave } = mountEditor(DraftEditor)
    await typeAndEnter(wrapper, '')
    expect(onSave).not.toHaveBeenCalled()
  })

  it('saves once when an editor saves from an Enter it does not prevent', async () => {
    const { wrapper, onSave } = mountEditor(enterSaveEditor(value => value.toUpperCase()))
    await typeAndEnter(wrapper, 'ab12')
    expect(onSave).toHaveBeenCalledTimes(1)
    expect(onSave).toHaveBeenCalledWith({ field: 'code', operator: 'is', value: { type: 'custom', value: 'AB12' } })
  })

  it('saves nothing when an editor emits save with no value from an Enter it does not prevent', async () => {
    const { wrapper, onSave } = mountEditor(enterSaveEditor(() => null))
    await typeAndEnter(wrapper, 'ab12')
    expect(onSave).not.toHaveBeenCalled()
  })

  it('sets a nested row\'s value from save, and the editor\'s Apply saves it', async () => {
    const { wrapper, onSave } = mountEditor(enterSaveEditor(value => value.toUpperCase()), {
      field: 'group',
      operator: 'all_of',
      value: { type: 'nested', value: [{ field: 'code', operator: 'is', value: { type: 'custom', value: 'old' } }] },
    })
    await typeAndEnter(wrapper, 'ab12')
    expect(onSave).not.toHaveBeenCalled()

    await wrapper.findAll('button').find(button => button.text() === 'Apply')!.trigger('click')
    expect(onSave).toHaveBeenCalledTimes(1)
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({
      field: 'group',
      value: { type: 'nested', value: [expect.objectContaining({ field: 'code', value: { type: 'custom', value: 'AB12' } })] },
    }))
  })

  it('saves on Enter, as before, for an editor that does not emit save', async () => {
    const { wrapper, onSave } = mountEditor(ChangeEditor)
    await typeAndEnter(wrapper, 'ab12')
    expect(onSave).toHaveBeenCalledTimes(1)
    expect(onSave).toHaveBeenCalledWith({ field: 'code', operator: 'is', value: { type: 'custom', value: 'ab12' } })
  })

  it('stages the value in the bottom sheet value step, and the step\'s confirm button applies it', async () => {
    phone()
    const { filters, changes } = renderPowerSearch({ props: { config: customConfig(enterSaveEditor(value => value.toUpperCase())) } })
    await openSheet()
    await pickField('code')
    const input = step('value')!.querySelector<HTMLInputElement>('input[aria-label="Code"]')!
    input.value = 'teal'
    input.dispatchEvent(new Event('input'))
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
    await settle()
    expect(changes).toEqual([])
    expect(step('value')).not.toBeNull()

    await click(step('value')!.querySelector<HTMLButtonElement>('[data-sheet-save]'))
    await vi.waitFor(() => expect(step('manage')).not.toBeNull())
    await click(buttonByText(step('manage')!, 'Done'))
    expect(filters.value).toEqual([{ field: 'code', operator: 'is', value: { type: 'custom', value: 'TEAL' } }])
  })
})
