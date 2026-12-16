import type { VueWrapper } from '@vue/test-utils'
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import ComplexSelector from '../ComplexSelector/ComplexSelector.vue'
import MultiSelector from '../MultiSelector/MultiSelector.vue'
import Selector from '../Selector/Selector.vue'

const options = [
  { value: 'a', label: 'Apple' },
  { value: 'b', label: 'Banana' },
]

type Found = ReturnType<VueWrapper['get']>

interface Case {
  name: string
  mount: (props: Record<string, unknown>) => VueWrapper
  box: (wrapper: VueWrapper) => Found
  trigger: (wrapper: VueWrapper) => Found
  disabled: Record<string, unknown>
  readOnly?: Record<string, unknown>
}

const cases: Case[] = [
  {
    name: 'Selector',
    mount: props => mount(Selector, { attachTo: document.body, props: { label: 'Fruit', options, ...props } }),
    box: wrapper => wrapper.get('.astryx-selector-field'),
    trigger: wrapper => wrapper.get('button.astryx-selector-trigger'),
    disabled: { disabled: true },
    readOnly: { isReadOnly: true },
  },
  {
    name: 'MultiSelector',
    mount: props => mount(MultiSelector, { attachTo: document.body, props: { label: 'Fruit', options, ...props } }),
    box: wrapper => wrapper.get('.astryx-multi-selector-control'),
    trigger: wrapper => wrapper.get('button.astryx-multi-selector-trigger'),
    disabled: { disabled: true },
    readOnly: { isReadOnly: true },
  },
  {
    name: 'ComplexSelector',
    mount: props => mount(ComplexSelector, {
      attachTo: document.body,
      props: { label: 'Range', modelValue: 'week', triggerLabel: 'Week', ...props },
      slots: { default: () => 'body' },
    }),
    box: wrapper => wrapper.get('button.astryx-complex-selector'),
    trigger: wrapper => wrapper.get('button.astryx-complex-selector'),
    disabled: { isDisabled: true },
  },
]

let mounted: VueWrapper | null = null
afterEach(() => {
  mounted?.unmount()
  mounted = null
})

describe.each(cases)('$name 控件框的按压', (c) => {
  function render(props: Record<string, unknown>): VueWrapper {
    mounted = c.mount(props)
    return mounted
  }

  it.each(['ghost', 'secondary'])('%s 外观的框能按：带按压缩放的类和可按标记', (variant) => {
    const box = c.box(render({ variant }))
    expect(box.classes()).toContain('astryx-selector-press')
    expect(box.attributes('data-trigger-press')).toBe('rest')
    expect(box.attributes('data-astryx-pressable')).toBe('')
  })

  it('input 外观的框只是可按表面，按下不缩放', () => {
    const box = c.box(render({ variant: 'input' }))
    expect(box.attributes('data-astryx-pressable')).toBe('')
    expect(box.classes()).not.toContain('astryx-selector-press')
    expect(box.attributes('data-trigger-press')).toBeUndefined()
  })

  it('自己的列表开着时框不缩放', async () => {
    const wrapper = render({ variant: 'ghost' })
    await c.trigger(wrapper).trigger('click')
    await nextTick()
    expect(c.box(wrapper).attributes('data-trigger-press')).toBe('open')
  })

  it('禁用时框不缩放', () => {
    expect(c.box(render({ variant: 'secondary', ...c.disabled })).attributes('data-trigger-press')).toBe('off')
  })

  it.runIf(c.readOnly != null)('只读时框不缩放', () => {
    expect(c.box(render({ variant: 'ghost', ...c.readOnly })).attributes('data-trigger-press')).toBe('off')
  })
})
