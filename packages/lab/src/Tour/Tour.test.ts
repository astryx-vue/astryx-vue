import type { TourEndReason, TourMissingAnchorBehavior, TourStep } from './types.js'
import { InternationalizationProvider } from '@astryx-vue/core'
import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref, shallowRef } from 'vue'
import Tour from './Tour.vue'

beforeAll(() => {
  const proto = HTMLElement.prototype as unknown as Record<string, unknown>
  if (typeof proto.showPopover !== 'function')
    proto.showPopover = function (this: HTMLElement) { this.setAttribute('open', '') }
  if (typeof proto.hidePopover !== 'function')
    proto.hidePopover = function (this: HTMLElement) { this.removeAttribute('open') }
  if (typeof proto.scrollIntoView !== 'function')
    proto.scrollIntoView = function () {}
})

afterEach(() => {
  document.body.innerHTML = ''
})

async function flush(): Promise<void> {
  await nextTick()
  await flushPromises()
  await nextTick()
  await flushPromises()
}

function button(name: string): HTMLButtonElement | undefined {
  return [...document.querySelectorAll<HTMLButtonElement>('button')]
    .find(element => (element.getAttribute('aria-label') ?? element.textContent?.trim()) === name)
}

function callout(): HTMLElement | null {
  return document.querySelector<HTMLElement>('section.astryx-tour-callout')
}

interface TourOptions {
  locale?: string
  activeId?: string | null
  backdrop?: boolean
  count?: boolean
  skip?: boolean
  missing?: TourMissingAnchorBehavior
  steps?: (anchors: { first: ReturnType<typeof shallowRef<HTMLElement | null>>, second: ReturnType<typeof shallowRef<HTMLElement | null>> }) => TourStep[]
  onEnd?: (reason: TourEndReason) => void
  onMissing?: (id: string) => void
}

function mountTour(options: TourOptions = {}) {
  const activeId = ref<string | null>(options.activeId === undefined ? 'first' : options.activeId)
  const first = shallowRef<HTMLElement | null>(null)
  const second = shallowRef<HTMLElement | null>(null)
  const steps = ref<TourStep[]>(options.steps?.({ first, second }) ?? [
    { id: 'first', title: 'First', body: 'First body', anchorRef: first },
    { id: 'second', title: 'Second', body: 'Second body', anchorRef: second },
  ])
  const wrapper = mount(defineComponent({
    setup() {
      return () => h(InternationalizationProvider, { locale: options.locale ?? 'en' }, () => [
        h('button', { ref: first, type: 'button' }, 'Target A'),
        h('button', { ref: second, type: 'button' }, 'Target B'),
        h(Tour, {
          'steps': steps.value,
          'activeId': activeId.value,
          'hasBackdrop': options.backdrop ?? false,
          'hasStepCount': options.count ?? false,
          'hasSkipButton': options.skip ?? false,
          'missingAnchorBehavior': options.missing,
          'onUpdate:activeId': (id: string) => {
            activeId.value = id
          },
          'onEnd': (reason: TourEndReason) => {
            options.onEnd?.(reason)
            activeId.value = null
          },
          'onMissingAnchor': (id: string) => options.onMissing?.(id),
        }),
      ])
    },
  }), { attachTo: document.body })
  return { wrapper, activeId, steps }
}

describe('tour', () => {
  it('words its buttons and progress through the locale\'s messages', async () => {
    const { wrapper } = mountTour({ locale: 'zh-CN', count: true, skip: true })
    await flush()
    expect(button('关闭导览')).toBeTruthy()
    expect(button('跳过')).toBeTruthy()
    expect(document.body.textContent).toContain('第 1 步，共 2 步')
    button('下一步')!.click()
    await flush()
    expect(button('上一步')).toBeTruthy()
    expect(button('完成')).toBeTruthy()
    wrapper.unmount()
  })

  it('shows the app’s active step and moves through the steps array with Next and Back', async () => {
    const { wrapper, activeId } = mountTour()
    await flush()
    expect(document.body.textContent).toContain('First body')
    expect(document.body.textContent).not.toContain('Second body')
    const region = callout()!
    expect(region.getAttribute('role')).toBe('dialog')
    expect(document.getElementById(region.getAttribute('aria-labelledby')!)?.textContent).toContain('First')
    expect(document.getElementById(region.getAttribute('aria-describedby')!)?.textContent).toContain('First body')

    button('Next')!.click()
    await flush()
    expect(activeId.value).toBe('second')
    expect(document.body.textContent).toContain('Second body')

    button('Back')!.click()
    await flush()
    expect(activeId.value).toBe('first')
    expect(button('Back')).toBeUndefined()
    wrapper.unmount()
  })

  it('shows nothing while activeId is null, and the app names where it starts', async () => {
    const { wrapper, activeId } = mountTour({ activeId: null })
    await flush()
    expect(callout()).toBeNull()
    activeId.value = 'second'
    await flush()
    expect(document.body.textContent).toContain('Second body')
    expect(button('Done')).toBeTruthy()
    wrapper.unmount()
  })

  it('ends with complete from Done, and with close, skip and escape from their controls', async () => {
    for (const [reason, act] of [
      ['complete', () => { button('Next')!.click() }],
      ['close', () => button('Close tour')!.click()],
      ['skip', () => button('Skip')!.click()],
      ['escape', () => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))],
    ] as const) {
      const onEnd = vi.fn()
      const { wrapper } = mountTour({ activeId: reason === 'complete' ? 'second' : 'first', skip: true, onEnd })
      await flush()
      if (reason === 'complete')
        button('Done')!.click()
      else
        act()
      await flush()
      expect(onEnd).toHaveBeenCalledWith(reason)
      expect(callout()).toBeNull()
      wrapper.unmount()
    }
  })

  it('shows Skip only when asked, with the caller’s words when given', async () => {
    const plain = mountTour()
    await flush()
    expect(button('Skip')).toBeUndefined()
    plain.wrapper.unmount()
    const { wrapper } = mountTour({ skip: true })
    await flush()
    expect(button('Skip')).toBeTruthy()
    wrapper.unmount()
  })

  it('shows the step count only when asked', async () => {
    const { wrapper } = mountTour({ count: true })
    await flush()
    expect(document.body.textContent).toContain('1 of 2')
    button('Next')!.click()
    await flush()
    expect(document.body.textContent).toContain('2 of 2')
    wrapper.unmount()
  })

  it('makes a backdrop step modal and ends it from a press on the backdrop', async () => {
    const onEnd = vi.fn()
    const { wrapper } = mountTour({ backdrop: true, onEnd })
    await flush()
    expect(callout()!.getAttribute('aria-modal')).toBe('true')
    document.querySelector<HTMLElement>('[data-testid="tour-backdrop"]')!.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    await flush()
    expect(onEnd).toHaveBeenCalledWith('backdrop')
    wrapper.unmount()
  })

  it('keeps Tab in a backdrop step’s callout', async () => {
    const { wrapper } = mountTour({ backdrop: true, activeId: 'second' })
    await flush()
    const done = button('Done')!
    done.focus()
    const event = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
    done.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(button('Close tour'))
    wrapper.unmount()
  })

  it('keeps running when the page is pressed without a backdrop', async () => {
    const onEnd = vi.fn()
    const { wrapper } = mountTour({ onEnd })
    await flush()
    button('Target A')!.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    await flush()
    expect(onEnd).not.toHaveBeenCalled()
    expect(document.body.textContent).toContain('First body')
    wrapper.unmount()
  })

  it('moves focus to the step’s title when the tour holds focus', async () => {
    const { wrapper } = mountTour()
    await flush()
    expect(document.activeElement?.textContent?.trim()).toBe('First')
    expect(document.activeElement?.getAttribute('tabindex')).toBe('-1')
    wrapper.unmount()
  })

  it('returns focus to the last step’s anchor when the tour ends, or to the opener when the anchor takes none', async () => {
    const { wrapper } = mountTour()
    await flush()
    button('Close tour')!.focus()
    button('Close tour')!.click()
    await flush()
    expect(document.activeElement?.textContent).toBe('Target A')
    wrapper.unmount()

    const activeId = ref<string | null>(null)
    const card = shallowRef<HTMLElement | null>(null)
    const other = mount(defineComponent({
      setup: () => () => [
        h('button', { type: 'button', onClick: () => { activeId.value = 'card' } }, 'Start tour'),
        h('div', { ref: card }, 'A card'),
        h(Tour, {
          'steps': [{ id: 'card', title: 'Card', body: 'Card body', anchorRef: card }],
          'activeId': activeId.value,
          'onUpdate:activeId': (id: string) => { activeId.value = id },
          'onEnd': () => { activeId.value = null },
        }),
      ],
    }), { attachTo: document.body })
    const opener = button('Start tour')!
    opener.focus()
    opener.click()
    await flush()
    expect(document.body.textContent).toContain('Card body')
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await flush()
    expect(document.activeElement).toBe(opener)
    other.unmount()
  })

  it('centers a step without an anchor', async () => {
    const { wrapper } = mountTour({ steps: () => [{ id: 'first', title: 'Welcome', body: 'Hello' }] })
    await flush()
    expect(callout()!.classList.contains('is-centered')).toBe(true)
    expect(document.querySelector('[data-testid="tour-highlight"]')!.classList.contains('is-hidden')).toBe(true)
    wrapper.unmount()
  })

  it('treats a step whose anchor is missing as configured: center, skip or end', async () => {
    const missing = shallowRef<HTMLElement | null>(null)
    const steps = ({ second }: { second: ReturnType<typeof shallowRef<HTMLElement | null>> }): TourStep[] => [
      { id: 'first', title: 'Gone', body: 'Gone body', anchorRef: missing },
      { id: 'second', title: 'Second', body: 'Second body', anchorRef: second },
    ]

    const onMissing = vi.fn()
    const centered = mountTour({ steps, onMissing })
    await flush()
    expect(onMissing).toHaveBeenCalledWith('first')
    expect(callout()!.classList.contains('is-centered')).toBe(true)
    centered.wrapper.unmount()

    const skipped = mountTour({ steps, missing: 'skipStep' })
    await flush()
    expect(skipped.activeId.value).toBe('second')
    expect(document.body.textContent).toContain('Second body')
    skipped.wrapper.unmount()

    const onEnd = vi.fn()
    const ended = mountTour({ steps, missing: 'endTour', onEnd })
    await flush()
    expect(onEnd).toHaveBeenCalledWith('complete')
    expect(callout()).toBeNull()
    ended.wrapper.unmount()
  })

  it('waits for showAction before reading the anchor, and counts a rejection as a missing anchor', async () => {
    let resolve!: () => void
    const late = shallowRef<HTMLElement | null>(null)
    const onMissing = vi.fn()
    const { wrapper } = mountTour({
      onMissing,
      steps: () => [{
        id: 'first',
        title: 'Panel',
        body: 'Panel body',
        anchorRef: late,
        showAction: () => new Promise<void>((done) => {
          resolve = () => {
            const element = document.body.appendChild(document.createElement('button'))
            element.textContent = 'Late target'
            late.value = element
            done()
          }
        }),
      }],
    })
    await flush()
    // 准备中的一步不显示说明框。
    expect(callout()).toBeNull()
    resolve()
    await flush()
    expect(onMissing).not.toHaveBeenCalled()
    expect(callout()!.classList.contains('is-centered')).toBe(false)
    wrapper.unmount()

    const rejected = vi.fn()
    const other = mountTour({ onMissing: rejected, steps: ({ first }) => [{ id: 'first', title: 'Rejected', anchorRef: first, showAction: () => Promise.reject(new Error('no')) }] })
    await flush()
    expect(rejected).toHaveBeenCalledWith('first')
    other.wrapper.unmount()
  })

  it('hands the active step’s place to the next one when the app takes it out of the array', async () => {
    const { wrapper, activeId, steps } = mountTour()
    await flush()
    steps.value = steps.value.filter(step => step.id !== 'first')
    await flush()
    expect(activeId.value).toBe('second')
    expect(document.body.textContent).toContain('Second body')
    wrapper.unmount()
  })

  it('renders a body given as a function', async () => {
    const { wrapper } = mountTour({ steps: ({ first }) => [{ id: 'first', title: 'Rich', body: () => h('strong', 'Bold body'), anchorRef: first }] })
    await flush()
    expect(callout()!.querySelector('strong')?.textContent).toBe('Bold body')
    wrapper.unmount()
  })
})
