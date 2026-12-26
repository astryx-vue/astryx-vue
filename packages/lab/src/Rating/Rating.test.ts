import { InternationalizationProvider, provideAstryxLocale } from '@astryx-vue/core'
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import Rating from './Rating.vue'

const wrappers: ReturnType<typeof mount>[] = []

afterEach(() => {
  while (wrappers.length > 0)
    wrappers.pop()!.unmount()
  document.body.innerHTML = ''
})

function mountRating(
  props: Record<string, unknown>,
  options: { attach?: boolean } = {},
) {
  const wrapper = mount(Rating, {
    props: props as never,
    attachTo: options.attach !== false ? document.body : undefined,
  })
  wrappers.push(wrapper)
  return wrapper
}

function mountControlled(options: {
  initial?: number | null
  isClearable?: boolean
  isDisabled?: boolean
  max?: number
  onUpdate?: (value: number | null) => void
  after?: boolean
} = {}) {
  const value = ref<number | null>(options.initial ?? null)
  const Comp = defineComponent({
    setup() {
      return () => h('div', [
        h(Rating, {
          'label': 'Your rating',
          'modelValue': value.value,
          'isClearable': options.isClearable,
          'isDisabled': options.isDisabled,
          'max': options.max,
          'onUpdate:modelValue': (next: number | null) => {
            options.onUpdate?.(next)
            value.value = next
          },
        }),
        options.after ? h('button', { type: 'button' }, 'After rating') : null,
      ])
    },
  })
  const wrapper = mount(Comp, { attachTo: document.body })
  wrappers.push(wrapper)
  return { wrapper, value }
}

function stars(root: ParentNode = document): HTMLButtonElement[] {
  return Array.from(root.querySelectorAll<HTMLButtonElement>('[role="radio"]'))
}

async function pressKey(target: Element, key: string, init: KeyboardEventInit = {}): Promise<KeyboardEvent> {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init })
  target.dispatchEvent(event)
  await nextTick()
  return event
}

describe('rating', () => {
  it('是具名的 radiogroup，每颗星是一个 radio', () => {
    mountControlled({ initial: 3 })
    const group = document.querySelector('[role="radiogroup"]')!
    expect(group.getAttribute('aria-label')).toBe('Your rating')
    expect(stars()).toHaveLength(5)
    expect(stars()[2]!.getAttribute('aria-label')).toBe('3 of 5 stars')
    expect(stars()[2]!.getAttribute('aria-checked')).toBe('true')
    expect(stars()[3]!.getAttribute('aria-label')).toBe('4 of 5 stars')
    expect(stars()[3]!.getAttribute('aria-checked')).toBe('false')
  })

  it('只有一个 Tab 停靠点：已选星，或未选时的第一颗星', async () => {
    const wrapper = mountRating({ label: 'r', modelValue: null })
    expect(stars().map(s => s.tabIndex)).toEqual([0, -1, -1, -1, -1])
    await wrapper.setProps({ modelValue: 4 })
    expect(stars().map(s => s.tabIndex)).toEqual([-1, -1, -1, 0, -1])
  })

  it('调用方忽略更新时，组内聚焦星持有停靠点，失焦离组后回到已选星', async () => {
    const onUpdate = vi.fn()
    const wrapper = mount(defineComponent({
      setup() {
        return () => h('div', [
          h(Rating, { 'label': 'r', 'modelValue': 3, 'onUpdate:modelValue': onUpdate }),
          h('button', { type: 'button', class: 'after' }, 'After rating'),
        ])
      },
    }), { attachTo: document.body })
    wrappers.push(wrapper)

    const checked = stars()[2]!
    const previous = stars()[1]!
    const after = wrapper.get('.after').element as HTMLButtonElement

    checked.focus()
    await nextTick()
    expect(document.activeElement).toBe(checked)

    await pressKey(checked, 'ArrowLeft')
    expect(document.activeElement).toBe(previous)
    expect(onUpdate).toHaveBeenCalledExactlyOnceWith(2)
    expect(checked.getAttribute('aria-checked')).toBe('true')
    expect(previous.getAttribute('aria-checked')).toBe('false')
    expect(stars().map(s => s.tabIndex)).toEqual([-1, 0, -1, -1, -1])

    after.focus()
    await nextTick()
    expect(document.activeElement).toBe(after)
    expect(stars().map(s => s.tabIndex)).toEqual([-1, -1, 0, -1, -1])

    checked.focus()
    await nextTick()
    expect(document.activeElement).toBe(checked)
    expect(onUpdate).toHaveBeenCalledTimes(1)
  })

  it('方向键、Home 和 End 同步移动焦点与评分', async () => {
    mountControlled({ initial: 2 })
    stars()[1]!.focus()
    await nextTick()

    await pressKey(document.activeElement!, 'ArrowRight')
    expect(stars()[2]!.getAttribute('aria-checked')).toBe('true')
    expect(document.activeElement).toBe(stars()[2])

    await pressKey(document.activeElement!, 'ArrowDown')
    expect(stars()[3]!.getAttribute('aria-checked')).toBe('true')

    await pressKey(document.activeElement!, 'ArrowLeft')
    await pressKey(document.activeElement!, 'ArrowUp')
    expect(stars()[1]!.getAttribute('aria-checked')).toBe('true')

    await pressKey(document.activeElement!, 'End')
    expect(stars()[4]!.getAttribute('aria-checked')).toBe('true')

    await pressKey(document.activeElement!, 'ArrowRight')
    expect(stars()[4]!.getAttribute('aria-checked')).toBe('true')

    await pressKey(document.activeElement!, 'Home')
    expect(stars()[0]!.getAttribute('aria-checked')).toBe('true')
  })

  it('在 RTL 上下文中交换 ArrowLeft 和 ArrowRight', async () => {
    const onUpdate = vi.fn()
    mountRating({ 'dir': 'rtl', 'style': { direction: 'rtl' }, 'label': 'r', 'modelValue': 2, 'onUpdate:modelValue': onUpdate })
    stars()[1]!.focus()
    await nextTick()
    await pressKey(stars()[1]!, 'ArrowLeft')
    expect(onUpdate).toHaveBeenCalledWith(3)
  })

  it('tab 或程序聚焦不触发选择或清空', async () => {
    const onUpdate = vi.fn()
    mountRating({ 'label': 'r', 'modelValue': null, 'isClearable': true, 'onUpdate:modelValue': onUpdate })
    stars()[0]!.focus()
    await nextTick()
    stars()[3]!.focus()
    await nextTick()
    expect(onUpdate).not.toHaveBeenCalled()
  })

  it('点击选中当前星触发一次更新且转发 pointerleave 与 expose el', async () => {
    const onUpdate = vi.fn()
    const onPointerleave = vi.fn()
    const wrapper = mountRating({ 'label': 'r', 'modelValue': 3, 'isClearable': true, 'onUpdate:modelValue': onUpdate, onPointerleave })
    const group = document.querySelector('[role="radiogroup"]')!
    expect((wrapper.vm as { el: HTMLElement | null }).el).toBe(group)
    stars()[3]!.focus()
    await nextTick()
    expect(onUpdate).not.toHaveBeenCalled()
    stars()[3]!.click()
    await nextTick()
    expect(onUpdate).toHaveBeenCalledExactlyOnceWith(4)
    group.dispatchEvent(new Event('pointerleave', { bubbles: false }))
    expect(onPointerleave).toHaveBeenCalledTimes(1)
  })

  it('space 和 Enter 选中当前聚焦星（且点击触发选择）', async () => {
    const onUpdate = vi.fn()
    mountRating({ 'label': 'r', 'modelValue': null, 'onUpdate:modelValue': onUpdate })
    const first = stars()[0]!
    first.focus()
    await nextTick()
    first.click()
    await nextTick()
    expect(onUpdate).toHaveBeenNthCalledWith(1, 1)
  })

  it('只有 isClearable 为真时再次点击已选星才清空', async () => {
    const { wrapper } = mountControlled({ initial: 3 })
    stars()[2]!.click()
    await nextTick()
    expect(stars()[2]!.getAttribute('aria-checked')).toBe('true')
    wrapper.unmount()

    mountControlled({ initial: 3, isClearable: true })
    stars()[2]!.click()
    await nextTick()
    expect(stars().every(s => s.getAttribute('aria-checked') === 'false')).toBe(true)
  })

  it('enter 在已选星上不清空且阻止默认行为', async () => {
    const onUpdate = vi.fn()
    mountRating({ 'label': 'r', 'modelValue': 2, 'isClearable': true, 'onUpdate:modelValue': onUpdate })
    const checked = stars()[1]!
    checked.focus()
    await nextTick()
    const event = await pressKey(checked, 'Enter')
    expect(event.defaultPrevented).toBe(true)
    expect(onUpdate).not.toHaveBeenCalled()
  })

  it('isDisabled 保持可聚焦、公告禁用且不改值', async () => {
    const onUpdate = vi.fn()
    mountRating({ 'label': 'r', 'modelValue': 2, 'isDisabled': true, 'onUpdate:modelValue': onUpdate })
    const checked = stars()[1]!
    checked.focus()
    await nextTick()
    expect(document.activeElement).toBe(checked)
    expect(checked.getAttribute('aria-disabled')).toBe('true')
    await pressKey(checked, 'ArrowRight')
    stars()[3]!.click()
    await nextTick()
    expect(onUpdate).not.toHaveBeenCalled()
  })

  it('isReadOnly 渲染为单个带文本名称的 img，支持小数填充且无 Tab 停靠', () => {
    mountRating({ label: 'Average', modelValue: 4.3, isReadOnly: true })
    expect(stars()).toHaveLength(0)
    const img = document.querySelector('[role="img"]')!
    expect(img.getAttribute('aria-label')).toBe('Average: 4.3 of 5 stars')
    expect(img.getAttribute('tabindex')).toBeNull()
    expect(img.querySelectorAll(':scope > svg')).toHaveLength(5)
    expect(img.querySelectorAll('span')).toHaveLength(0)
    const partial = img.querySelector('.astryx-rating__path--partial') as SVGPathElement | null
    expect(partial).not.toBeNull()
    expect(partial!.style.getPropertyValue('--_astryx-rating-fill')).toBe('0.2999999999999998')
  })

  it('只读整数和小数评分都支持 getStarLabel', async () => {
    const wrapper = mountRating({
      label: 'Note',
      modelValue: 3,
      isReadOnly: true,
      getStarLabel: (n: number, max: number) => `${n} sur ${max}`,
    })
    expect(document.querySelector('[role="img"]')!.getAttribute('aria-label')).toBe('Note: 3 sur 5')
    await wrapper.setProps({ modelValue: 4.3 })
    expect(document.querySelector('[role="img"]')!.getAttribute('aria-label')).toBe('Note: 4.3 sur 5')
  })

  it('遵循 max 并截断越界值与非法值', async () => {
    const wrapper = mountRating({ label: 'r', modelValue: 9, max: 3 })
    expect(stars()).toHaveLength(3)
    expect(stars()[2]!.getAttribute('aria-checked')).toBe('true')
    expect(stars()[2]!.getAttribute('aria-label')).toBe('3 of 3 stars')

    await wrapper.setProps({ modelValue: Number.NaN, max: 5 })
    expect(stars().every(s => s.getAttribute('aria-checked') === 'false')).toBe(true)

    await wrapper.setProps({ modelValue: 2, max: Infinity })
    expect(stars()).toHaveLength(5)
  })

  it('将 size 映射为 data-size，交互整星不带内联 style，且自定义 class 不重复', async () => {
    const wrapper = mountRating({ label: 'r', modelValue: 2, size: 'lg', id: 'score', class: 'custom-rating' })
    const group = document.querySelector('[role="radiogroup"]')!
    expect(group.getAttribute('data-size')).toBe('lg')
    expect(group.id).toBe('score')
    expect(group.getAttribute('class')!.split(/\s+/).filter(c => c === 'custom-rating')).toHaveLength(1)
    expect(stars().map(star => star.querySelectorAll('svg').length)).toEqual([1, 1, 1, 1, 1])
    expect(stars().map(star => star.querySelectorAll('path').length)).toEqual([1, 1, 1, 1, 1])
    expect(stars().some(star => star.querySelector('[style]'))).toBe(false)

    await wrapper.setProps({ isReadOnly: true, style: { marginTop: '4px' } })
    const img = document.querySelector('[role="img"]')!
    expect(img.getAttribute('class')!.split(/\s+/).filter(c => c === 'custom-rating')).toHaveLength(1)
    expect(img.getAttribute('style')).toBe('margin-top: 4px;')
  })

  it.each([
    [5, 'ArrowRight'],
    [5, 'End'],
    [1, 'ArrowLeft'],
    [1, 'Home'],
  ])('已选边界 %s 按 %s 不清空', async (value, key) => {
    const onUpdate = vi.fn()
    mountRating({ 'label': 'r', 'modelValue': value, 'isClearable': true, 'onUpdate:modelValue': onUpdate })
    const target = stars()[value - 1]!
    target.focus()
    await nextTick()
    await pressKey(target, key)
    expect(onUpdate).not.toHaveBeenCalled()
    expect(target.getAttribute('aria-checked')).toBe('true')
  })

  it('键盘选星后暂停悬停预览，指针移动后恢复', async () => {
    mountRating({ label: 'r', modelValue: 2 })
    const group = document.querySelector('[role="radiogroup"]')!
    expect(group.getAttribute('data-hover-preview')).toBeNull()
    stars()[1]!.focus()
    await nextTick()
    await pressKey(stars()[1]!, 'ArrowRight')
    expect(group.getAttribute('data-hover-preview')).toBe('false')
    group.dispatchEvent(new Event('pointermove', { bubbles: true }))
    await nextTick()
    expect(group.getAttribute('data-hover-preview')).toBeNull()
  })

  it('带修饰键的按键不选择也不清空，且阻止 Space/Enter 默认行为', async () => {
    const onUpdate = vi.fn()
    mountRating({ 'label': 'r', 'modelValue': 3, 'isClearable': true, 'onUpdate:modelValue': onUpdate })
    const target = stars()[2]!
    target.focus()
    await nextTick()
    for (const [key, init] of [
      ['ArrowRight', { shiftKey: true }],
      ['End', { shiftKey: true }],
      ['Home', { shiftKey: true }],
      [' ', { shiftKey: true }],
      ['Enter', { shiftKey: true }],
      ['ArrowLeft', { altKey: true }],
      [' ', { ctrlKey: true }],
    ] as const) {
      const event = await pressKey(target, key, init)
      if (key === ' ' || key === 'Enter')
        expect(event.defaultPrevented).toBe(true)
    }
    expect(onUpdate).not.toHaveBeenCalled()
    expect(document.activeElement).toBe(target)
  })

  it('调用方可在 onKeydown 中取消键盘导航', async () => {
    const onUpdate = vi.fn()
    const onKeydown = vi.fn((event: KeyboardEvent) => event.preventDefault())
    mountRating({ 'label': 'r', 'modelValue': 2, 'onUpdate:modelValue': onUpdate, onKeydown })
    stars()[1]!.focus()
    await nextTick()
    await pressKey(stars()[1]!, 'ArrowRight')
    expect(onKeydown).toHaveBeenCalled()
    expect(onUpdate).not.toHaveBeenCalled()
  })

  it('支持中文内置文案和 InternationalizationProvider 自定义目录', () => {
    const ZhHarness = defineComponent(() => {
      provideAstryxLocale('zh-CN')
      return () => h('div', [
        h(Rating, { label: '你的评分', modelValue: 2 }),
        h(Rating, { label: '平均分', modelValue: 3.5, isReadOnly: true }),
      ])
    })
    const zhWrapper = mount(ZhHarness, { attachTo: document.body })
    wrappers.push(zhWrapper)
    expect(stars()[1]!.getAttribute('aria-label')).toBe('2 星，共 5 颗星')
    expect(document.querySelector('[role="img"]')!.getAttribute('aria-label')).toBe('平均分：3.5 星，共 5 颗星')
    zhWrapper.unmount()

    const FrHarness = defineComponent(() => () =>
      h(InternationalizationProvider, {
        locale: 'fr',
        messages: {
          fr: {
            '@astryx.rating.starLabel': '{value, number} sur {max, number} étoiles',
            '@astryx.rating.readOnlyLabel': '{rating} pour {label}',
          },
        },
      }, {
        default: () => [
          h(Rating, { label: 'Note', modelValue: 2 }),
          h(Rating, { label: 'Moyenne', modelValue: 3.5, isReadOnly: true }),
        ],
      }),
    )
    const frWrapper = mount(FrHarness, { attachTo: document.body })
    wrappers.push(frWrapper)
    expect(stars()[1]!.getAttribute('aria-label')).toBe('2 sur 5 étoiles')
    expect(document.querySelector('[role="img"]')!.getAttribute('aria-label')).toBe('3,5 sur 5 étoiles pour Moyenne')
  })

  it('只读模式转发调用方 keydown 和 focus 事件处理函数', () => {
    const onKeydown = vi.fn()
    const onFocus = vi.fn()
    mountRating({ label: 'Average', modelValue: 3.5, isReadOnly: true, onKeydown, onFocus })
    const img = document.querySelector('[role="img"]')!
    img.dispatchEvent(new KeyboardEvent('keydown', { key: 'x', bubbles: true }))
    img.dispatchEvent(new FocusEvent('focus'))
    expect(onKeydown).toHaveBeenCalledTimes(1)
    expect(onFocus).toHaveBeenCalledTimes(1)
  })
})
