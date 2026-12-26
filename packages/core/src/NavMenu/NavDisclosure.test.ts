import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'
import NavDisclosure from './NavDisclosure.vue'
import NavMenu from './NavMenu.vue'
import NavMenuItem from './NavMenuItem.vue'

describe('navDisclosure stationary hover and ArrowDown handling', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
    document.body.innerHTML = ''
  })

  function mountDisclosure(onTriggerKeydown?: (e: KeyboardEvent) => void) {
    const Host = defineComponent({
      setup() {
        return () => h(NavDisclosure, { hover: true, label: 'Workspace', showDelay: 150 }, {
          trigger: ({ isOpen, panelId }: { isOpen: boolean, panelId: string }) => h('button', {
            'type': 'button',
            'class': 'trigger',
            'aria-expanded': isOpen ? 'true' : 'false',
            'aria-controls': panelId,
            'onKeydown': onTriggerKeydown,
          }, 'Open'),
          default: ({ close, focusRequest }: { close: () => void, focusRequest: 'first' | 'last' | null }) => h(NavMenu, {
            focusRequest,
            label: 'Workspace',
            onClose: close,
          }, () => [
            h(NavMenuItem, { label: 'First item' }),
            h(NavMenuItem, { label: 'Second item' }),
          ]),
        })
      },
    })
    return mount(Host, { attachTo: document.body })
  }

  it('waits for real mouse movement after a non-(0,0) pointerenter before opening', async () => {
    const wrapper = mountDisclosure()
    const root = wrapper.get('.astryx-nav-disclosure').element as HTMLElement

    root.dispatchEvent(new PointerEvent('pointerenter', { clientX: 40, clientY: 20, pointerType: 'mouse' }))
    vi.advanceTimersByTime(500)
    await nextTick()
    expect(document.body.querySelector('[role="menu"]')).toBeNull()

    root.dispatchEvent(new PointerEvent('pointermove', { clientX: 45, clientY: 22, pointerType: 'mouse' }))
    vi.advanceTimersByTime(149)
    await nextTick()
    expect(document.body.querySelector('[role="menu"]')).toBeNull()
    vi.advanceTimersByTime(1)
    await nextTick()
    expect(document.body.querySelector('[role="menu"]')).not.toBeNull()
    wrapper.unmount()
  })

  it('opens on ArrowDown, focuses the first item, and respects caller defaultPrevented', async () => {
    vi.useRealTimers()
    const callerKeydown = vi.fn()
    const wrapper = mountDisclosure(callerKeydown)
    const trigger = wrapper.get('.trigger')
    ;(trigger.element as HTMLButtonElement).focus()

    await trigger.trigger('keydown', { key: 'ArrowDown' })
    await nextTick()
    expect(callerKeydown).toHaveBeenCalledTimes(1)
    expect(document.body.querySelector('[role="menu"]')).not.toBeNull()
    expect(document.activeElement?.textContent).toContain('First item')

    document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
    await nextTick()
    await nextTick()
    expect(document.activeElement).toBe(trigger.element)
    wrapper.unmount()

    const preventedWrapper = mountDisclosure(e => e.preventDefault())
    await preventedWrapper.get('.trigger').trigger('keydown', { key: 'ArrowDown' })
    await nextTick()
    expect(document.body.querySelector('[role="menu"]')).toBeNull()
    preventedWrapper.unmount()
  })

  it('moves focus to the first item on ArrowDown even when already opened by hover', async () => {
    const wrapper = mountDisclosure()
    const root = wrapper.get('.astryx-nav-disclosure').element as HTMLElement
    const trigger = wrapper.get('.trigger')
    ;(trigger.element as HTMLButtonElement).focus()

    root.dispatchEvent(new PointerEvent('pointerenter', { clientX: 0, clientY: 0, pointerType: 'mouse' }))
    vi.advanceTimersByTime(150)
    await nextTick()
    expect(document.body.querySelector('[role="menu"]')).not.toBeNull()
    expect(document.activeElement).toBe(trigger.element)

    await trigger.trigger('keydown', { key: 'ArrowDown' })
    await nextTick()
    await nextTick()
    expect(document.activeElement?.textContent).toContain('First item')
    wrapper.unmount()
  })
})
