/**
 * @file DropdownMenu.ariaControls.test.ts
 * @input vitest (happy-dom)、@vue/test-utils
 * @output 校验 DropdownMenu 和 MoreMenu 的 Button 触发器仅在打开时设 `aria-controls`，
 *   关闭/Escape/选中后移除；自定义 `#trigger` 插槽仍透传 `aria-controls`
 */
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { defineComponent } from 'vue'
import MoreMenu from '../MoreMenu/MoreMenu.vue'
import DropdownMenu from './DropdownMenu.vue'

enableAutoUnmount(afterEach)

afterEach(() => {
  document.body.innerHTML = ''
})

const ITEMS = [{ label: 'Edit' }, { label: 'Delete' }]

function controlledElement(trigger: HTMLElement): HTMLElement | null {
  const id = trigger.getAttribute('aria-controls')
  return id == null ? null : document.getElementById(id)
}

function mountMenu(withHeader: boolean): HTMLButtonElement {
  const Host = defineComponent({
    components: { DropdownMenu },
    setup() {
      return { items: ITEMS, withHeader }
    },
    template: `
      <DropdownMenu :button="{ label: 'Actions' }" :items="items">
        <template v-if="withHeader" #header><span>Recent</span></template>
      </DropdownMenu>
    `,
  })
  mount(Host, { attachTo: document.body })
  return document.querySelector<HTMLButtonElement>('.astryx-dropdown-menu-trigger > .astryx-button')!
}

describe('button trigger aria-controls only when open', () => {
  for (const withHeader of [false, true]) {
    const label = withHeader ? 'with header' : 'without header or footer'

    it(`DropdownMenu ${label}: closed, open by click, closed by Escape, reopen`, async () => {
      const trigger = mountMenu(withHeader)
      expect(trigger.getAttribute('aria-expanded')).toBe('false')
      expect(trigger.hasAttribute('aria-controls')).toBe(false)

      trigger.click()
      await flushPromises()
      expect(trigger.getAttribute('aria-expanded')).toBe('true')
      expect(controlledElement(trigger)?.querySelector('[role="menu"]') ?? controlledElement(trigger)?.matches('[role="menu"]')).toBeTruthy()

      const target = document.querySelector<HTMLElement>('[role="menu"]')!
      target.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
      await flushPromises()
      expect(trigger.getAttribute('aria-expanded')).toBe('false')
      expect(trigger.hasAttribute('aria-controls')).toBe(false)

      trigger.click()
      await flushPromises()
      expect(controlledElement(trigger)).not.toBeNull()
    })

    it(`DropdownMenu ${label}: keyboard open sets aria-controls, pick removes it`, async () => {
      const trigger = mountMenu(withHeader)
      trigger.focus()
      trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }))
      await flushPromises()
      expect(controlledElement(trigger)).not.toBeNull()

      const firstItem = document.querySelector<HTMLElement>('[role="menuitem"]')!
      firstItem.click()
      await flushPromises()
      expect(trigger.getAttribute('aria-expanded')).toBe('false')
      expect(trigger.hasAttribute('aria-controls')).toBe(false)
    })
  }

  it('custom #trigger slot still receives aria-controls when closed', () => {
    const Host = defineComponent({
      components: { DropdownMenu },
      setup() {
        return { items: ITEMS }
      },
      template: `
        <DropdownMenu :items="items">
          <template #trigger="triggerProps">
            <button type="button" class="custom" v-bind="triggerProps">Actions</button>
          </template>
        </DropdownMenu>
      `,
    })
    mount(Host, { attachTo: document.body })
    const trigger = document.querySelector<HTMLButtonElement>('.custom')!
    const surface = document.querySelector<HTMLElement>('.astryx-dropdown-menu')!
    expect(trigger.getAttribute('aria-controls')).toBe(surface.id)
  })

  it('moreMenu trigger sets aria-controls only while open', async () => {
    mount(MoreMenu, {
      attachTo: document.body,
      props: { label: 'More actions', items: ITEMS },
    })
    const trigger = document.querySelector<HTMLButtonElement>('.astryx-more-menu button')!
    expect(trigger.hasAttribute('aria-controls')).toBe(false)

    trigger.click()
    await flushPromises()
    expect(controlledElement(trigger)?.getAttribute('role')).toBe('menu')

    document.querySelector<HTMLElement>('[role="menu"]')!
      .dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await flushPromises()
    expect(trigger.hasAttribute('aria-controls')).toBe(false)
  })
})
