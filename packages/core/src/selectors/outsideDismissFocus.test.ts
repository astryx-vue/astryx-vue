import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'
import MultiSelector from '../MultiSelector/MultiSelector.vue'
import Selector from '../Selector/Selector.vue'

const fruits = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
]

afterEach(() => {
  document.body.innerHTML = ''
})

function pointer(target: Element, type: string, pointerType: string): void {
  target.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, composed: true, pointerType, pointerId: 1 }))
}

function browserClick(target: Element): void {
  target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, composed: true, detail: 1 }))
}

/** 等这次按压的 click 之后的那个任务。 */
function afterClickTask(): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, 0))
}

/**
 * 手指轻点：抬起时列表就关了，之后兼容的 mousedown 才把焦点交给按到的元素，最后是 click。
 * jsdom 不会在 mousedown 时移动焦点，这里按浏览器的顺序手动聚焦。
 */
async function tap(target: HTMLElement): Promise<void> {
  pointer(target, 'pointerdown', 'touch')
  pointer(target, 'pointerup', 'touch')
  target.focus()
  browserClick(target)
  await afterClickTask()
}

/** 鼠标按压：按下时列表就关了，随后的 mousedown 移动焦点，最后是 click。 */
async function mousePress(target: HTMLElement): Promise<void> {
  pointer(target, 'pointerdown', 'mouse')
  target.focus()
  pointer(target, 'pointerup', 'mouse')
  browserClick(target)
  await afterClickTask()
}

function inContainer(field: () => ReturnType<typeof h>) {
  return defineComponent({
    setup: () => () => h('div', [
      h('div', { 'class': 'box', 'tabindex': '-1', 'aria-label': 'Dialog content' }, [field()]),
      h('input', { class: 'other', type: 'text' }),
      h('div', { class: 'tab-stop-box', tabindex: '0' }, 'Tab stop'),
    ]),
  })
}

async function openSelector(): Promise<{ trigger: HTMLElement, box: HTMLElement }> {
  const wrapper = mount(inContainer(() => h(Selector, { label: 'Fruit', options: fruits, searchable: true })), { attachTo: document.body })
  const trigger = wrapper.get('button.astryx-selector-trigger').element as HTMLElement
  trigger.focus()
  await wrapper.get('button.astryx-selector-trigger').trigger('click')
  await nextTick()
  expect(trigger.getAttribute('aria-expanded')).toBe('true')
  return { trigger, box: wrapper.get('.box').element as HTMLElement }
}

describe('selector 点外面关掉后的焦点', () => {
  it('手指轻点不在 Tab 顺序里的外层容器：列表先关、焦点后移，焦点也回到触发器', async () => {
    const { trigger, box } = await openSelector()
    await tap(box)
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(trigger)
  })

  it('鼠标按在外层容器上，焦点回到触发器', async () => {
    const { trigger, box } = await openSelector()
    await mousePress(box)
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(trigger)
  })

  it('按在空白处，焦点回到触发器，不掉到 body', async () => {
    const { trigger } = await openSelector()
    document.body.focus()
    pointer(document.body, 'pointerdown', 'mouse')
    ;(document.activeElement as HTMLElement | null)?.blur()
    browserClick(document.body)
    await afterClickTask()
    expect(document.activeElement).toBe(trigger)
  })

  it('按在另一个控件或 Tab 停靠的容器上，焦点留在那里', async () => {
    const { trigger } = await openSelector()
    const other = document.querySelector<HTMLElement>('.other')!
    await tap(other)
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(other)

    trigger.click()
    await nextTick()
    const tabStop = document.querySelector<HTMLElement>('.tab-stop-box')!
    await mousePress(tabStop)
    expect(document.activeElement).toBe(tabStop)
  })

  it('列表关着时再轻点外层容器，是新的一次按压，焦点留在容器上', async () => {
    const { trigger, box } = await openSelector()
    await tap(box)
    expect(document.activeElement).toBe(trigger)
    await tap(box)
    expect(document.activeElement).toBe(box)
  })
})

describe('multiSelector 点外面关掉后的焦点', () => {
  it('手指轻点外层容器，焦点回到触发器；按在另一个控件上焦点留在那里', async () => {
    const wrapper = mount(inContainer(() => h(MultiSelector, { label: 'Fruit', options: fruits, modelValue: [] })), { attachTo: document.body })
    const trigger = wrapper.get('[aria-haspopup]').element as HTMLElement
    trigger.focus()
    await wrapper.get('[aria-haspopup]').trigger('click')
    await nextTick()
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
    const box = wrapper.get('.box').element as HTMLElement
    await tap(box)
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(trigger)

    trigger.click()
    await nextTick()
    const other = document.querySelector<HTMLElement>('.other')!
    await mousePress(other)
    expect(document.activeElement).toBe(other)
  })

  it('调用方自己写的触发器：按到另一个控件，焦点也回到触发器', async () => {
    const wrapper = mount(inContainer(() => h(MultiSelector, { label: 'Fruit', options: fruits, modelValue: [] }, {
      trigger: ({ triggerRef, ...bindings }: Record<string, unknown>) => h('button', { ...bindings, ref: triggerRef as (element: unknown) => void, type: 'button', class: 'own-trigger' }, 'Pick'),
    })), { attachTo: document.body })
    const trigger = wrapper.get('.own-trigger').element as HTMLElement
    trigger.focus()
    await wrapper.get('.own-trigger').trigger('click')
    await nextTick()
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
    await mousePress(document.querySelector<HTMLElement>('.other')!)
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(trigger)
  })
})
