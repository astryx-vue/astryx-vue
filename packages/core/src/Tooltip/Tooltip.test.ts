import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import Tooltip from './Tooltip.vue'

enableAutoUnmount(afterEach)

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
  document.body.innerHTML = ''
})

function renderTooltip(props: Record<string, unknown> = {}, slot = '<button type="button">Trigger</button>') {
  const wrapper = mount(Tooltip, {
    attachTo: document.body,
    props: { content: 'Helpful text', ...props },
    slots: { default: slot },
  })
  const trigger = document.querySelector('.astryx-tooltip-trigger > *') as HTMLElement
  const bubble = document.querySelector('[role="tooltip"]') as HTMLElement
  return { wrapper, trigger, bubble }
}

/**
 * 气泡第一次显示时才挂上，挂上之前是同 id 的隐藏副本；所以按 id 现查，不用渲染时拿到的元素。
 */
function isShown(bubble: HTMLElement): boolean {
  const shown = document.querySelector<HTMLElement>(`.astryx-tooltip[id="${bubble.id}"]`)
  return shown != null && shown.style.display !== 'none'
}

describe('tooltip', () => {
  it('renders hidden tooltip content linked by aria-describedby', () => {
    const { trigger, bubble } = renderTooltip()

    expect(bubble.textContent).toContain('Helpful text')
    expect(isShown(bubble)).toBe(false)
    expect(trigger.getAttribute('aria-describedby')).toBe(bubble.id)
  })

  it('binds hover and aria-describedby to the actual root in anchors-on-self mode', async () => {
    const wrapper = mount(Tooltip, {
      attachTo: document.body,
      props: { anchorsOnSelf: true, content: 'Current full text' },
      slots: { default: '<p id="self-anchor">Truncated text</p>' },
    })
    const trigger = wrapper.get('#self-anchor')
    const bubble = document.querySelector('[role="tooltip"]') as HTMLElement
    expect(trigger.attributes('aria-describedby')).toBe(bubble.id)

    await trigger.trigger('mouseenter')

    await trigger.trigger('mousemove')
    vi.advanceTimersByTime(200)
    await nextTick()
    expect(isShown(bubble)).toBe(true)
  })

  it('shows after the delay on pointer hover and reports openChange', async () => {
    const { wrapper, trigger, bubble } = renderTooltip()

    trigger.dispatchEvent(new Event('mouseenter'))

    trigger.dispatchEvent(new MouseEvent('mousemove'))
    vi.advanceTimersByTime(199)
    await nextTick()
    expect(isShown(bubble)).toBe(false)

    vi.advanceTimersByTime(1)
    await nextTick()
    expect(isShown(bubble)).toBe(true)
    expect(wrapper.emitted('openChange')).toEqual([[true]])
  })

  it('hides after the bridge delay when the pointer leaves', async () => {
    const { wrapper, trigger, bubble } = renderTooltip({ delay: 0 })

    trigger.dispatchEvent(new Event('mouseenter'))

    trigger.dispatchEvent(new MouseEvent('mousemove'))
    vi.advanceTimersByTime(0)
    await nextTick()
    trigger.dispatchEvent(new Event('mouseleave'))
    vi.advanceTimersByTime(99)
    await nextTick()
    expect(isShown(bubble)).toBe(true)

    vi.advanceTimersByTime(1)
    await nextTick()
    expect(isShown(bubble)).toBe(false)
    expect(wrapper.emitted('openChange')).toEqual([[true], [false]])
  })

  it('hides immediately on mouse pointerdown', async () => {
    const { trigger, bubble } = renderTooltip({ delay: 0 })

    trigger.dispatchEvent(new Event('mouseenter'))

    trigger.dispatchEvent(new MouseEvent('mousemove'))
    vi.advanceTimersByTime(0)
    await nextTick()
    trigger.dispatchEvent(new Event('pointerdown'))
    await nextTick()

    expect(isShown(bubble)).toBe(false)
  })

  it('closes on Escape when uncontrolled', async () => {
    const { wrapper, bubble } = renderTooltip({ isDefaultOpen: true })
    await nextTick()
    expect(isShown(bubble)).toBe(true)

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await nextTick()

    expect(isShown(bubble)).toBe(false)
    expect(wrapper.emitted('openChange')?.at(-1)).toEqual([false])
  })

  it('keeps a controlled open tooltip visible and asks the parent on Escape', async () => {
    const { wrapper, trigger, bubble } = renderTooltip({ isOpen: true })
    await nextTick()
    expect(isShown(bubble)).toBe(true)

    trigger.dispatchEvent(new Event('mouseleave'))
    vi.advanceTimersByTime(500)
    await nextTick()
    expect(isShown(bubble)).toBe(true)

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await nextTick()

    expect(isShown(bubble)).toBe(true)
    expect(wrapper.emitted('openChange')).toEqual([[false]])
  })

  it('never shows when disabled', async () => {
    const { trigger, bubble } = renderTooltip({ isEnabled: false, delay: 0 })

    trigger.dispatchEvent(new Event('mouseenter'))

    trigger.dispatchEvent(new MouseEvent('mousemove'))
    vi.advanceTimersByTime(1000)
    await nextTick()

    expect(isShown(bubble)).toBe(false)
  })

  it('makes a text-only trigger focusable and marks it for hover indication', async () => {
    const { bubble } = renderTooltip({}, 'Read more')
    const trigger = document.querySelector('.astryx-tooltip-trigger') as HTMLElement
    await nextTick()

    expect(trigger.classList.contains('astryx-tooltip-trigger--text')).toBe(true)
    expect(trigger.tabIndex).toBe(0)
    expect(trigger.classList.contains('astryx-tooltip-trigger--indicated')).toBe(true)
    expect(trigger.getAttribute('aria-describedby')).toBe(bubble.id)
  })

  it('does not mark element triggers for hover indication under auto', () => {
    renderTooltip()

    const wrapper = document.querySelector('.astryx-tooltip-trigger') as HTMLElement
    expect(wrapper.classList.contains('astryx-tooltip-trigger--indicated')).toBe(false)
  })

  it('attaches to an external anchor element instead of wrapping one', async () => {
    const anchor = document.createElement('button')
    anchor.type = 'button'
    anchor.textContent = 'Sibling trigger'
    document.body.append(anchor)

    const wrapper = mount(Tooltip, {
      attachTo: document.body,
      props: { content: 'Helpful text', anchor },
    })
    await nextTick()

    expect(wrapper.find('.astryx-tooltip-trigger').exists()).toBe(false)
    const bubble = document.querySelector('[role="tooltip"]') as HTMLElement
    expect(anchor.getAttribute('aria-describedby')).toBe(bubble.id)

    anchor.dispatchEvent(new MouseEvent('mouseenter'))

    anchor.dispatchEvent(new MouseEvent('mousemove'))
    vi.advanceTimersByTime(200)
    await nextTick()
    expect(document.getElementById(bubble.id)!.style.display).not.toBe('none')

    wrapper.unmount()
    expect(anchor.hasAttribute('aria-describedby')).toBe(false)
    anchor.remove()
  })
})

describe('tooltip hover arrival', () => {
  it('opens nothing for a trigger that appears under a still pointer, until the pointer moves', async () => {
    const { trigger, bubble } = renderTooltip()
    trigger.dispatchEvent(new MouseEvent('mouseenter'))
    vi.advanceTimersByTime(400)
    await nextTick()
    expect(isShown(bubble)).toBe(false)

    trigger.dispatchEvent(new MouseEvent('mousemove'))
    vi.advanceTimersByTime(200)
    await nextTick()
    expect(isShown(bubble)).toBe(true)
  })

  it('ends the arrival on a press before the first move', async () => {
    const { trigger, bubble } = renderTooltip()
    trigger.dispatchEvent(new MouseEvent('mouseenter'))
    trigger.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'mouse', bubbles: true }))
    trigger.dispatchEvent(new MouseEvent('mousemove'))
    vi.advanceTimersByTime(400)
    await nextTick()
    expect(isShown(bubble)).toBe(false)
  })
})

describe('tooltip layer mount', () => {
  it('mounts its layer at the first show; until then a hidden copy describes the trigger', async () => {
    const { trigger } = renderTooltip()
    expect(document.querySelector('.astryx-tooltip')).toBeNull()
    const copy = document.getElementById(trigger.getAttribute('aria-describedby')!)!
    expect(copy.textContent?.trim()).toBe('Helpful text')
    expect(copy.style.display).toBe('none')

    trigger.dispatchEvent(new MouseEvent('mouseenter'))
    trigger.dispatchEvent(new MouseEvent('mousemove'))
    vi.advanceTimersByTime(200)
    await nextTick()
    const surface = document.querySelector<HTMLElement>('.astryx-tooltip')!
    expect(surface.id).toBe(copy.id)
    expect(copy.isConnected).toBe(false)
    expect(document.querySelectorAll(`[id="${copy.id}"]`)).toHaveLength(1)
  })
})

describe('tooltip description', () => {
  it('adds no description when its text repeats the trigger\'s name', () => {
    const { trigger } = renderTooltip({ content: 'Save' }, '<button type="button">Save</button>')
    expect(trigger.hasAttribute('aria-describedby')).toBe(false)
  })

  it('compares with the trigger\'s aria-label, and describes a trigger named by other elements', () => {
    const labelled = renderTooltip({ content: 'Close' }, '<button type="button" aria-label="Close">×</button>')
    expect(labelled.trigger.hasAttribute('aria-describedby')).toBe(false)
    labelled.wrapper.unmount()
    const named = renderTooltip({ content: 'Close' }, '<button type="button" aria-labelledby="elsewhere">Close</button>')
    expect(named.trigger.hasAttribute('aria-describedby')).toBe(true)
  })

  it('describes the trigger when its text says more than the name', () => {
    const { trigger } = renderTooltip({ content: 'Saves every minute' }, '<button type="button">Save</button>')
    expect(trigger.getAttribute('aria-describedby')).toMatch(/astryx-layer-/)
  })
})
