import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import NavHeadingMenu from '../NavMenu/NavHeadingMenu.vue'
import NavMenuItem from '../NavMenu/NavMenuItem.vue'
import Tab from '../TabList/Tab.vue'
import TabList from '../TabList/TabList.vue'
import TabMenu from '../TabList/TabMenu.vue'
import DropdownMenu from './DropdownMenu.vue'
import { takeMenuActivationKey } from './menuItemRoles.js'
import '../BottomSheet/BottomSheet.vue'

describe('menu held-key auto-repeat guard', () => {
  afterEach(() => {
    document.body.innerHTML = ''
    vi.restoreAllMocks()
  })

  it('takeMenuActivationKey prevents default and rejects repeated events', () => {
    const preventDefault = vi.fn()
    expect(takeMenuActivationKey({ repeat: true, preventDefault })).toBe(false)
    expect(preventDefault).toHaveBeenCalledTimes(1)
    expect(takeMenuActivationKey({ repeat: false, preventDefault })).toBe(true)
    expect(preventDefault).toHaveBeenCalledTimes(2)
  })

  it('ignores repeated Enter/Space on TabMenu options', async () => {
    const onChange = vi.fn()
    const wrapper = mount(TabList, {
      attachTo: document.body,
      props: { value: 'a', onChange },
      slots: {
        default: () => [
          h(Tab, { value: 'a', label: 'A' }),
          h(TabMenu, {
            label: 'More',
            options: [{ value: 'b', label: 'B' }],
          }),
        ],
      },
    })

    await wrapper.get('.astryx-tab-menu').trigger('click')
    await nextTick()

    const option = document.body.querySelector<HTMLElement>('.astryx-tab-menu-item')!
    const repeatEvent = new KeyboardEvent('keydown', { key: 'Enter', repeat: true, bubbles: true, cancelable: true })
    option.dispatchEvent(repeatEvent)
    expect(repeatEvent.defaultPrevented).toBe(true)
    expect(onChange).not.toHaveBeenCalled()

    const pressEvent = new KeyboardEvent('keydown', { key: 'Enter', repeat: false, bubbles: true, cancelable: true })
    option.dispatchEvent(pressEvent)
    expect(onChange).toHaveBeenCalledWith('b')
    wrapper.unmount()
  })

  it('ignores repeated Enter/Space on NavHeadingMenu items', async () => {
    const onClick = vi.fn()
    const wrapper = mount(NavHeadingMenu, {
      attachTo: document.body,
      props: { label: 'Projects' },
      slots: {
        default: () => h(NavMenuItem, { label: 'Alpha', onClick }),
      },
    })

    const item = wrapper.get('[role="menuitem"]').element as HTMLElement
    item.focus()

    const repeatEvent = new KeyboardEvent('keydown', { key: ' ', repeat: true, bubbles: true, cancelable: true })
    item.dispatchEvent(repeatEvent)
    expect(repeatEvent.defaultPrevented).toBe(true)
    expect(onClick).not.toHaveBeenCalled()

    const pressEvent = new KeyboardEvent('keydown', { key: ' ', repeat: false, bubbles: true, cancelable: true })
    item.dispatchEvent(pressEvent)
    expect(onClick).toHaveBeenCalledTimes(1)
    wrapper.unmount()
  })

  it('cancels repeated Enter on DropdownMenu sheet rows without blocking nested controls', async () => {
    const onClick = vi.fn()
    const wrapper = mount(DropdownMenu, {
      attachTo: document.body,
      props: {
        button: { label: 'Actions' },
        presentation: 'bottom-sheet',
        items: [{ label: 'First', onClick }],
      },
    })

    await wrapper.get('button').trigger('click')
    await flushPromises()
    await nextTick()

    const row = document.body.querySelector<HTMLElement>('.astryx-dropdown-menu.is-sheet [role="menuitem"]')!
    expect(row).not.toBeNull()
    const repeatEvent = new KeyboardEvent('keydown', { key: 'Enter', repeat: true, bubbles: true, cancelable: true })
    row.dispatchEvent(repeatEvent)
    expect(repeatEvent.defaultPrevented).toBe(true)
    expect(onClick).not.toHaveBeenCalled()

    const nestedInput = document.createElement('input')
    row.closest('.astryx-dropdown-menu.is-sheet')!.appendChild(nestedInput)
    const nestedRepeat = new KeyboardEvent('keydown', { key: 'Enter', repeat: true, bubbles: true, cancelable: true })
    nestedInput.dispatchEvent(nestedRepeat)
    expect(nestedRepeat.defaultPrevented).toBe(false)

    wrapper.unmount()
  })
})
