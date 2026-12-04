import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { h, nextTick } from 'vue'
import { resetLiveRegionsForTest } from '../composables/testing/resetLiveRegions.js'
import Popover from './Popover.vue'

enableAutoUnmount(afterEach)

afterEach(() => {
  resetLiveRegionsForTest()
  document.body.innerHTML = ''
})

function frames(count = 3): Promise<void> {
  return new Promise((resolve) => {
    const step = (left: number): void => {
      if (left === 0)
        resolve()
      else
        requestAnimationFrame(() => step(left - 1))
    }
    step(count)
  })
}

async function renderPageOrder(props: Record<string, unknown> = {}) {
  const wrapper = mount({
    render: () => h('div', [
      h('button', { id: 'before' }, 'Before'),
      h(Popover, { label: 'Tip', tabBehavior: 'pageOrder', hasAutoFocus: false, hasCloseButton: false, ...props }, {
        default: () => h('button', { id: 'trigger' }, 'Open'),
        content: () => [h('button', { id: 'first' }, 'First'), h('button', { id: 'last' }, 'Last')],
      }),
      h('button', { id: 'after' }, 'After'),
    ]),
  }, { attachTo: document.body })
  const byId = (id: string) => document.getElementById(id) as HTMLElement
  byId('trigger').click()
  await nextTick()
  await nextTick()
  return { wrapper, byId, surface: document.querySelector('.astryx-popover') as HTMLElement }
}

function tab(shiftKey = false): void {
  const target = (document.activeElement ?? document.body) as HTMLElement
  target.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey, bubbles: true, cancelable: true }))
}

function escape(): void {
  const target = (document.activeElement ?? document.body) as HTMLElement
  target.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
}

describe('popover tabBehavior pageOrder', () => {
  it('takes its place after its trigger in the Tab order', async () => {
    const { byId } = await renderPageOrder()
    byId('trigger').focus()
    tab()
    expect(document.activeElement).toBe(byId('first'))
    byId('last').focus()
    tab()
    expect(document.activeElement).toBe(byId('after'))
    tab(true)
    expect(document.activeElement).toBe(byId('last'))
    byId('first').focus()
    tab(true)
    expect(document.activeElement).toBe(byId('trigger'))
  })

  it('pulls no Tab pressed elsewhere into the popover', async () => {
    const { byId } = await renderPageOrder()
    byId('before').focus()
    const event = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
    byId('before').dispatchEvent(event)
    expect(event.defaultPrevented).toBe(false)
  })

  it('is never modal', async () => {
    const { surface } = await renderPageOrder({ isModal: true })
    expect(surface.getAttribute('role')).toBe('dialog')
    expect(surface.hasAttribute('aria-modal')).toBe(false)
  })

  it('closes on Escape only while focus is inside it or on its trigger', async () => {
    const { byId, surface } = await renderPageOrder()
    byId('after').focus()
    await nextTick()
    escape()
    await nextTick()
    expect(surface.style.display).not.toBe('none')
    byId('first').focus()
    await nextTick()
    escape()
    await nextTick()
    expect(surface.style.display).toBe('none')
  })

  it('keeps Tab cycling inside by default', async () => {
    const { surface } = await renderPageOrder({ tabBehavior: 'contain' })
    expect(surface.getAttribute('aria-modal')).toBe('true')
  })
})

describe('popover open announcement', () => {
  function politeText(): string {
    return document.querySelector('[data-astryx-live-region="polite"]')?.textContent ?? ''
  }

  it('announces the name of a dialog popover that code opens and that takes no focus', async () => {
    const wrapper = mount(Popover, {
      attachTo: document.body,
      props: { label: 'Tour step', isOpen: false, hasAutoFocus: false },
      slots: { default: () => h('button', 'Open'), content: () => h('p', 'Hello') },
    })
    await wrapper.setProps({ isOpen: true })
    await frames(4)
    expect(politeText()).toBe('Tour step')
  })

  it('announces nothing for an open from the trigger', async () => {
    mount(Popover, {
      attachTo: document.body,
      props: { label: 'Tour step', hasAutoFocus: false },
      slots: { default: () => h('button', 'Open'), content: () => h('p', 'Hello') },
    })
    ;(document.querySelector('.astryx-popover-trigger > button') as HTMLElement).click()
    await nextTick()
    await frames(4)
    expect(politeText()).toBe('')
  })
})

describe('popover anchor at rest', () => {
  it('keeps a pressable anchor from scaling while the popover is open', async () => {
    const anchor = document.createElement('button')
    anchor.setAttribute('data-astryx-pressable', '')
    document.body.append(anchor)
    const wrapper = mount(Popover, {
      attachTo: document.body,
      props: { label: 'Details', anchor, isOpen: false },
      slots: { content: () => h('p', 'Hello') },
    })
    expect(anchor.style.transform).toBe('')
    await wrapper.setProps({ isOpen: true })
    expect(anchor.style.transform).toBe('none')
    await wrapper.setProps({ isOpen: false })
    expect(anchor.style.transform).toBe('')
  })
})
