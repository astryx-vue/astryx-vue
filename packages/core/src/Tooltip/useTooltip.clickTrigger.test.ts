import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import { useTooltip } from './useTooltip.js'

enableAutoUnmount(afterEach)

afterEach(() => {
  vi.useRealTimers()
  document.body.innerHTML = ''
})

function mountToggle(options: Parameters<typeof useTooltip>[0] = {}, tag: 'button' | 'span' = 'button') {
  let api!: ReturnType<typeof useTooltip>
  const wrapper = mount(defineComponent({
    setup() {
      api = useTooltip(options)
      return () => h('div', [
        h(tag, {
          ...api.triggerProps.value,
          ...(tag === 'button' ? { type: 'button' } : {}),
        }, 'Info'),
        api.isOpen.value
          ? h('div', {
              ...api.contentProps.value,
              ref: api.contentRef,
              style: api.contentStyle.value,
            }, 'Tooltip text')
          : null,
      ])
    },
  }), { attachTo: document.body })
  return { wrapper, api }
}

describe('useTooltip clickTrigger: toggle and triggerProps', () => {
  it('pins open on click, closes on next click, and tracks aria-expanded', async () => {
    const { wrapper, api } = mountToggle({ clickTrigger: 'toggle' })
    await nextTick()
    const btn = wrapper.get('button')

    expect(btn.attributes('aria-describedby')).toBe(api.id)
    expect(btn.attributes('aria-expanded')).toBe('false')
    expect(btn.attributes('role')).toBeUndefined()

    await btn.trigger('click', { detail: 1 })
    await nextTick()
    expect(api.isOpen.value).toBe(true)
    expect(btn.attributes('aria-expanded')).toBe('true')

    await btn.trigger('click', { detail: 1 })
    await nextTick()
    expect(api.isOpen.value).toBe(false)
    expect(btn.attributes('aria-expanded')).toBe('false')
  })

  it('adds button role, tabindex, and Enter/Space activation on non-button elements', async () => {
    const { wrapper, api } = mountToggle({ clickTrigger: 'toggle' }, 'span')
    await nextTick()
    const trigger = wrapper.get('span')

    expect(trigger.attributes('role')).toBe('button')
    expect(trigger.attributes('tabindex')).toBe('0')

    await trigger.trigger('keydown', { key: 'Enter', repeat: true })
    await nextTick()
    expect(api.isOpen.value).toBe(false)

    await trigger.trigger('keydown', { key: 'Enter' })
    await nextTick()
    expect(api.isOpen.value).toBe(true)
    expect(trigger.attributes('aria-expanded')).toBe('true')

    await trigger.trigger('keydown', { key: ' ' })
    await nextTick()
    expect(api.isOpen.value).toBe(true)

    await trigger.trigger('keyup', { key: ' ' })
    await nextTick()
    expect(api.isOpen.value).toBe(false)
  })

  it('holds a hover preview across mouse pointerdown without flicker before click pins it', async () => {
    vi.useFakeTimers()
    const { wrapper, api } = mountToggle({ clickTrigger: 'toggle', delay: 100 })
    await nextTick()
    const btn = wrapper.get('button')

    btn.element.dispatchEvent(new MouseEvent('mouseenter'))
    btn.element.dispatchEvent(new PointerEvent('pointermove', { pointerType: 'mouse', clientX: 10, clientY: 10, bubbles: true }))
    await vi.advanceTimersByTimeAsync(150)
    await nextTick()
    expect(api.isOpen.value).toBe(true)
    expect(btn.attributes('aria-expanded')).toBe('false')

    btn.element.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'mouse', button: 0, bubbles: true }))
    await nextTick()
    // Still open (no flicker) and not yet reported as pinned until click lands
    expect(api.isOpen.value).toBe(true)
    expect(btn.attributes('aria-expanded')).toBe('false')

    await btn.trigger('click', { detail: 1 })
    await nextTick()
    expect(api.isOpen.value).toBe(true)
    expect(btn.attributes('aria-expanded')).toBe('true')
  })

  it('only calls onShow and onHide under controlled isOpen', async () => {
    const isOpen = ref(false)
    const onShow = vi.fn()
    const onHide = vi.fn()
    const { wrapper } = mountToggle({ clickTrigger: 'toggle', isOpen, onShow, onHide })
    await nextTick()
    const btn = wrapper.get('button')

    await btn.trigger('click', { detail: 1 })
    await nextTick()
    expect(onShow).toHaveBeenCalledTimes(1)
    expect(btn.attributes('aria-expanded')).toBe('false')

    isOpen.value = true
    await nextTick()
    expect(btn.attributes('aria-expanded')).toBe('true')

    await btn.trigger('click', { detail: 1 })
    await nextTick()
    expect(onHide).toHaveBeenCalledTimes(1)
  })

  it('exposes only ref and aria-describedby in triggerProps when isEnabled is false', async () => {
    const { wrapper, api } = mountToggle({ clickTrigger: 'toggle', isEnabled: false }, 'span')
    await nextTick()
    const props = api.triggerProps.value
    expect(Object.keys(props).sort()).toEqual(['aria-describedby', 'ref'])
    expect(wrapper.get('span').attributes('aria-expanded')).toBeUndefined()
    expect(wrapper.get('span').attributes('role')).toBeUndefined()
  })
})
