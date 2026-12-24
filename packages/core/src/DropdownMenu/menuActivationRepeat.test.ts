import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import NavHeadingMenu from '../NavMenu/NavHeadingMenu.vue'
import NavMenuItem from '../NavMenu/NavMenuItem.vue'
import Tab from '../TabList/Tab.vue'
import TabList from '../TabList/TabList.vue'
import TabMenu from '../TabList/TabMenu.vue'
import { takeMenuActivationKey } from './menuItemRoles.js'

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
})
