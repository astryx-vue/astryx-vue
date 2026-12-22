import type { UseTooltipOptions, UseTooltipReturn } from './useTooltip.js'
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'
import { resetInteractionModalityForTest } from '../composables/internal/interactionModality.js'
import { useTooltip } from './useTooltip.js'

function setup(options: UseTooltipOptions = {}) {
  let tooltip!: UseTooltipReturn
  const trigger = document.createElement('button')
  trigger.textContent = 'Trigger'
  document.body.append(trigger)
  const wrapper = mount(defineComponent({
    setup() {
      tooltip = useTooltip(options)
      return () => h('div')
    },
  }))
  tooltip.triggerRef.value = trigger
  return { tooltip, trigger, wrapper }
}

function hover(trigger: HTMLElement) {
  trigger.dispatchEvent(new Event('mouseenter'))
  trigger.dispatchEvent(new MouseEvent('mousemove'))
}

beforeEach(() => {
  vi.useFakeTimers()
  resetInteractionModalityForTest()
})

afterEach(() => {
  vi.useRealTimers()
  document.body.innerHTML = ''
})

describe('useTooltip hover group', () => {
  it('opens the next tooltip at once when moving from a hover-opened tooltip', async () => {
    const first = setup({ delay: 200, hideDelay: 100 })
    const second = setup({ delay: 200, hideDelay: 100 })

    hover(first.trigger)
    vi.advanceTimersByTime(200)
    await nextTick()
    expect(first.tooltip.isOpen.value).toBe(true)

    first.trigger.dispatchEvent(new Event('mouseleave'))
    hover(second.trigger)
    await nextTick()
    expect(first.tooltip.isOpen.value).toBe(false)
    expect(second.tooltip.isOpen.value).toBe(true)

    first.wrapper.unmount()
    second.wrapper.unmount()
  })

  it('keeps a keyboard-focused tooltip out of the hover group', async () => {
    const first = setup({ delay: 200 })
    const second = setup({ delay: 200 })

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }))
    first.trigger.focus()
    await nextTick()
    expect(first.tooltip.isOpen.value).toBe(true)

    hover(second.trigger)
    await nextTick()
    expect(first.tooltip.isOpen.value).toBe(true)
    expect(second.tooltip.isOpen.value).toBe(false)

    vi.advanceTimersByTime(200)
    await nextTick()
    expect(second.tooltip.isOpen.value).toBe(true)

    first.wrapper.unmount()
    second.wrapper.unmount()
  })

  it('removes a hover-opened tooltip from the group once keyboard focus reaches it', async () => {
    const first = setup({ delay: 200 })
    const second = setup({ delay: 200 })

    hover(first.trigger)
    vi.advanceTimersByTime(200)
    await nextTick()
    expect(first.tooltip.isOpen.value).toBe(true)

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }))
    first.trigger.focus()
    await nextTick()

    first.trigger.dispatchEvent(new Event('mouseleave'))
    hover(second.trigger)
    await nextTick()
    expect(first.tooltip.isOpen.value).toBe(true)
    expect(second.tooltip.isOpen.value).toBe(false)

    first.wrapper.unmount()
    second.wrapper.unmount()
  })

  it('keeps a default-open tooltip and controlled tooltip out of the hover group', async () => {
    const defaultOpen = setup({ delay: 200, isDefaultOpen: true })
    const next = setup({ delay: 200 })
    await nextTick()
    expect(defaultOpen.tooltip.isOpen.value).toBe(true)

    hover(next.trigger)
    await nextTick()
    expect(next.tooltip.isOpen.value).toBe(false)

    vi.advanceTimersByTime(200)
    await nextTick()
    expect(next.tooltip.isOpen.value).toBe(true)

    const controlled = setup({ delay: 200, isOpen: true })
    hover(controlled.trigger)
    await nextTick()
    expect(controlled.tooltip.isOpen.value).toBe(true)

    defaultOpen.wrapper.unmount()
    next.wrapper.unmount()
    controlled.wrapper.unmount()
  })

  it('opens the next tooltip at once when the first was pinned after hover, leaving the pinned one open', async () => {
    const pinned = setup({ delay: 200 })
    const next = setup({ delay: 200 })

    hover(pinned.trigger)
    vi.advanceTimersByTime(200)
    await nextTick()
    pinned.tooltip.show()
    await nextTick()

    hover(next.trigger)
    await nextTick()
    expect(pinned.tooltip.isOpen.value).toBe(true)
    expect(next.tooltip.isOpen.value).toBe(true)

    pinned.wrapper.unmount()
    next.wrapper.unmount()
  })
})
