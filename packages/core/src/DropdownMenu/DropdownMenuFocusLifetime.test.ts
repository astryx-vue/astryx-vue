/**
 * @file DropdownMenuFocusLifetime.test.ts
 * @input vitest (happy-dom)、@vue/test-utils
 * @output 校验 DropdownMenu 和 MoreMenuPanel 在初始聚焦完成前关闭、卸载或重开时
 *   取消过期聚焦回调并重置 ArrowUp 末尾聚焦意图
 */
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { defineComponent, nextTick, ref } from 'vue'
import MoreMenuPanel from '../MoreMenu/MoreMenuPanel.vue'
import DropdownMenu from './DropdownMenu.vue'

enableAutoUnmount(afterEach)

afterEach(() => {
  document.body.innerHTML = ''
})

const ITEMS = [{ label: 'First action' }, { label: 'Last action' }]

function enabledRows(): HTMLElement[] {
  return [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')]
}

describe('dropdownMenu initial focus lifetime', () => {
  it('cancels pending initial focus on Escape before nextTick and resets ArrowUp intent for next open', async () => {
    mount(DropdownMenu, {
      attachTo: document.body,
      props: { button: { label: 'Actions' }, items: ITEMS },
    })
    const trigger = document.querySelector<HTMLButtonElement>('.astryx-dropdown-menu-trigger > .astryx-button')!
    const outside = document.createElement('button')
    document.body.append(outside)

    trigger.focus()
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }))
    // Wait one tick so useDismiss registers while focusMenuOnOpen is still awaiting its own nextTick.
    await nextTick()
    document.querySelector<HTMLElement>('.astryx-dropdown-menu')!
      .dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    outside.focus()
    await flushPromises()
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(outside)

    // Next assistive-technology click (detail === 0) must land on First action, not stale Last action.
    trigger.focus()
    trigger.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 0 }))
    await flushPromises()
    expect(document.activeElement).toBe(enabledRows()[0])
  })

  it('does not steal focus when unmounted before initial focus runs', async () => {
    const wrapper = mount(DropdownMenu, {
      attachTo: document.body,
      props: { button: { label: 'Actions' }, items: ITEMS },
    })
    const trigger = document.querySelector<HTMLButtonElement>('.astryx-dropdown-menu-trigger > .astryx-button')!
    const outside = document.createElement('button')
    document.body.append(outside)

    trigger.focus()
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }))
    outside.focus()
    wrapper.unmount()
    await flushPromises()
    expect(document.activeElement).toBe(outside)
  })

  it('cancels stale initial focus on controlled close', async () => {
    const isMenuOpen = ref(false)
    const Host = defineComponent({
      components: { DropdownMenu },
      setup() {
        return { isMenuOpen, items: ITEMS }
      },
      template: '<DropdownMenu v-model:is-menu-open="isMenuOpen" :button="{ label: \'Actions\' }" :items="items" />',
    })
    mount(Host, { attachTo: document.body })
    const trigger = document.querySelector<HTMLButtonElement>('.astryx-dropdown-menu-trigger > .astryx-button')!
    const outside = document.createElement('button')
    document.body.append(outside)

    trigger.focus()
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }))
    isMenuOpen.value = false
    outside.focus()
    await flushPromises()
    expect(document.activeElement).toBe(outside)
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
  })

  it('moreMenuPanel ignores stale initial focus when closed before nextTick', async () => {
    const isOpen = ref(false)
    const Host = defineComponent({
      components: { MoreMenuPanel },
      setup() {
        return { isOpen, items: [{ label: 'One' }, { label: 'Two' }] }
      },
      template: '<MoreMenuPanel :is-open="isOpen" initial-focus="first" :items="items" label="More" />',
    })
    mount(Host, { attachTo: document.body })
    const outside = document.createElement('button')
    document.body.append(outside)
    outside.focus()

    isOpen.value = true
    isOpen.value = false
    await flushPromises()
    expect(document.activeElement).toBe(outside)
  })
})
