import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { defineComponent } from 'vue'
import { resetInteractionModalityForTest } from '../composables/internal/interactionModality.js'
import { resetMenuPress } from '../composables/useMenuPress.js'
import ContextMenu from '../ContextMenu/ContextMenu.vue'
import ContextMenuItem from '../ContextMenu/ContextMenuItem.vue'
import ContextMenuSubMenu from '../ContextMenu/ContextMenuSubMenu.vue'
import { loadContextMenuSurface } from '../ContextMenu/lazyContextMenuSurface.js'
import DropdownMenu from './DropdownMenu.vue'
import DropdownMenuItem from './DropdownMenuItem.vue'
import DropdownMenuSubMenu from './DropdownMenuSubMenu.vue'

enableAutoUnmount(afterEach)
beforeAll(async () => {
  await loadContextMenuSurface()
})

afterEach(() => {
  document.body.innerHTML = ''
  document.body.style.direction = ''
  resetInteractionModalityForTest()
  resetMenuPress()
})

const Dropdown = defineComponent({
  components: { DropdownMenu, DropdownMenuItem, DropdownMenuSubMenu },
  template: `
    <div class="host">
      <DropdownMenu :button="{ label: 'Actions' }">
        <DropdownMenuSubMenu label="Move to">
          <DropdownMenuItem label="Folder A" />
        </DropdownMenuSubMenu>
      </DropdownMenu>
    </div>
  `,
})

function press(target: HTMLElement, key: string): void {
  target.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, cancelable: true, key }))
}

async function openDropdown(): Promise<HTMLElement> {
  document.querySelector<HTMLButtonElement>('.astryx-dropdown-menu-trigger > .astryx-button')!.click()
  await flushPromises()
  return document.querySelector<HTMLElement>('.astryx-dropdown-menu')!
}

function shown(element: HTMLElement): boolean {
  return element.style.display !== 'none'
}

describe('dropdownMenu 书写方向', () => {
  it('从右往左的页面上，左键打开子菜单、右键退回，飞出层和菜单都带上 dir', async () => {
    document.body.style.direction = 'rtl'
    mount(Dropdown, { attachTo: document.body })
    const surface = await openDropdown()
    expect(surface.getAttribute('dir')).toBe('rtl')

    const row = surface.querySelector<HTMLElement>('[aria-haspopup="menu"]')!
    expect(row.querySelector('.astryx-menu-direction-mirror')).not.toBeNull()
    press(row, 'ArrowRight')
    await flushPromises()
    const flyout = document.querySelector<HTMLElement>('.astryx-dropdown-submenu')!
    expect(shown(flyout)).toBe(false)

    press(row, 'ArrowLeft')
    await flushPromises()
    expect(shown(flyout)).toBe(true)
    expect(flyout.getAttribute('dir')).toBe('rtl')

    press(flyout, 'ArrowLeft')
    await flushPromises()
    expect(shown(flyout)).toBe(true)
    press(flyout, 'ArrowRight')
    await flushPromises()
    expect(shown(flyout)).toBe(false)
  })

  it('从右往左的页面里一块从左往右的区域，菜单按触发处的方向排', async () => {
    document.body.style.direction = 'rtl'
    const wrapper = mount(Dropdown, { attachTo: document.body })
    ;(wrapper.element as HTMLElement).style.direction = 'ltr'
    const surface = await openDropdown()
    expect(surface.getAttribute('dir')).toBe('ltr')
  })

  it('返回行的箭头按菜单自己的方向翻转', async () => {
    mount(defineComponent({
      components: { DropdownMenu, DropdownMenuItem, DropdownMenuSubMenu },
      template: `
        <DropdownMenu :button="{ label: 'Actions' }">
          <DropdownMenuSubMenu label="Move to" presentation="drill-in">
            <DropdownMenuItem label="Folder A" />
          </DropdownMenuSubMenu>
        </DropdownMenu>
      `,
    }), { attachTo: document.body })
    const surface = await openDropdown()
    surface.querySelector<HTMLElement>('[aria-haspopup="menu"]')!.click()
    await flushPromises()
    const back = document.querySelector<HTMLElement>('.astryx-dropdown-menu-drill [role="menuitem"]')!
    expect(back.querySelector('.astryx-menu-direction-mirror')).not.toBeNull()
  })
})

describe('contextMenu 书写方向', () => {
  it('从右往左的页面上，左键打开子菜单、右键退回，飞出层带上 dir', async () => {
    document.body.style.direction = 'rtl'
    mount(defineComponent({
      components: { ContextMenu, ContextMenuItem, ContextMenuSubMenu },
      template: `
        <ContextMenu label="Row actions">
          <button type="button">Target</button>
          <template #content>
            <ContextMenuSubMenu label="Move to">
              <ContextMenuItem label="Leaf" />
            </ContextMenuSubMenu>
          </template>
        </ContextMenu>
      `,
    }), { attachTo: document.body })
    document.querySelector<HTMLElement>('.astryx-context-menu-trigger')!
      .dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, detail: 1 }))
    await flushPromises()
    const panel = document.querySelector<HTMLElement>('.astryx-context-menu')!
    expect(panel.getAttribute('dir')).toBe('rtl')

    const row = panel.querySelector<HTMLElement>('[aria-haspopup="menu"]')!
    press(row, 'ArrowLeft')
    await flushPromises()
    const flyout = document.querySelector<HTMLElement>('.astryx-context-menu--flyout')!
    expect(shown(flyout)).toBe(true)
    expect(flyout.getAttribute('dir')).toBe('rtl')

    press(flyout, 'ArrowRight')
    await flushPromises()
    expect(shown(flyout)).toBe(false)
  })
})
