import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { defineComponent, ref } from 'vue'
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
  resetInteractionModalityForTest()
  resetMenuPress()
  vi.unstubAllGlobals()
})

/** 手机：粗指针、窄屏。菜单打开时按它决定子菜单在原地展开。 */
function stubPhone(): void {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('coarse') || query.includes('max-width') || query.includes('max-height'),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }))
}

function openTrigger(): void {
  document.querySelector<HTMLButtonElement>('.astryx-dropdown-menu-trigger > .astryx-button')!.click()
}

function root(): HTMLElement {
  return document.querySelector<HTMLElement>('.astryx-dropdown-menu')!
}

function drillInto(container: ParentNode = root()): void {
  container.querySelector<HTMLElement>('[aria-haspopup="menu"]')!.click()
}

describe('dropdownMenu 抽屉视图', () => {
  it('抽屉视图显示时它是唯一的菜单，返回后外面的盒子恢复成菜单和名字', async () => {
    mount(defineComponent({
      components: { DropdownMenu, DropdownMenuItem, DropdownMenuSubMenu },
      template: `
        <DropdownMenu :button="{ label: 'Actions' }">
          <DropdownMenuItem label="Rename" />
          <DropdownMenuSubMenu label="Move to" presentation="drill-in">
            <DropdownMenuItem label="Folder A" />
          </DropdownMenuSubMenu>
        </DropdownMenu>
      `,
    }), { attachTo: document.body })
    openTrigger()
    await flushPromises()
    expect(root().getAttribute('role')).toBe('menu')
    expect(root().getAttribute('aria-label')).toBe('Actions')

    drillInto()
    await flushPromises()
    expect(root().getAttribute('role')).toBe('none')
    expect(root().hasAttribute('aria-label')).toBe(false)
    expect(root().hasAttribute('aria-labelledby')).toBe(false)
    const shownMenus = [...document.querySelectorAll<HTMLElement>('[role="menu"]')].filter(menu => !menu.closest('[hidden]'))
    expect(shownMenus).toHaveLength(1)
    expect(shownMenus[0]!.getAttribute('aria-label')).toBe('Move to')

    shownMenus[0]!.querySelector<HTMLElement>('[role="menuitem"]')!.click()
    await flushPromises()
    expect(root().getAttribute('role')).toBe('menu')
    expect(root().getAttribute('aria-label')).toBe('Actions')
  })

  it('在抽屉视图里关掉菜单，重新打开回到顶层', async () => {
    mount(defineComponent({
      components: { DropdownMenu, DropdownMenuItem, DropdownMenuSubMenu },
      template: `
        <DropdownMenu :button="{ label: 'Actions' }">
          <DropdownMenuItem label="Rename" />
          <DropdownMenuSubMenu label="Move to" presentation="drill-in">
            <DropdownMenuItem label="Folder A" />
          </DropdownMenuSubMenu>
        </DropdownMenu>
      `,
    }), { attachTo: document.body })
    openTrigger()
    await flushPromises()
    drillInto()
    await flushPromises()
    expect(root().getAttribute('role')).toBe('none')

    // 抽屉视图还开着时，再按一次触发器把菜单关掉。
    openTrigger()
    await flushPromises()
    expect(root().style.display).toBe('none')

    openTrigger()
    await flushPromises()
    expect(root().style.display).not.toBe('none')
    expect(root().getAttribute('role')).toBe('menu')
    expect(root().getAttribute('aria-label')).toBe('Actions')
    const shownMenus = [...document.querySelectorAll<HTMLElement>('[role="menu"]')].filter(menu => !menu.closest('[hidden]'))
    expect(shownMenus).toEqual([root()])
  })

  it('返回行里上一级的名字单独隔离，从右往左的标题保持自己的方向', async () => {
    mount(defineComponent({
      components: { DropdownMenu, DropdownMenuItem, DropdownMenuSubMenu },
      template: `
        <DropdownMenu :button="{ label: 'פעולות (2)' }">
          <DropdownMenuSubMenu label="Move to" presentation="drill-in">
            <DropdownMenuItem label="Folder A" />
          </DropdownMenuSubMenu>
        </DropdownMenu>
      `,
    }), { attachTo: document.body })
    openTrigger()
    await flushPromises()
    drillInto()
    await flushPromises()

    const back = document.querySelector<HTMLElement>('.astryx-dropdown-menu-drill [role="menuitem"]')!
    const parent = back.querySelector<HTMLElement>('.astryx-dropdown-menu-back-parent')!
    expect(parent.textContent).toBe('פעולות (2)')
    expect(parent.getAttribute('dir')).toBe('rtl')
    // 拉丁文的「Back to」加希伯来文标题是混排，整句跟页面方向。
    expect(back.querySelector('.astryx-dropdown-menu-back-label')!.hasAttribute('dir')).toBe(false)
    expect(back.textContent?.trim()).toBe('Back to פעולות (2)')
  })

  it('打开着的子菜单从菜单里消失时，菜单回到还在的那一层', async () => {
    stubPhone()
    const hasMore = ref(true)
    mount(defineComponent({
      components: { DropdownMenu },
      setup: () => ({ hasMore }),
      template: `
        <DropdownMenu
          :button="{ label: 'Options' }"
          :items="[
            { label: 'First' },
            ...(hasMore ? [{ label: 'More', items: [{ label: 'Remove this menu', hasCloseOnSelect: false }] }] : []),
          ]"
        />
      `,
    }), { attachTo: document.body })
    openTrigger()
    await flushPromises()
    drillInto()
    await flushPromises()
    expect(root().querySelector<HTMLElement>('.astryx-dropdown-menu-tree')!.hidden).toBe(true)
    hasMore.value = false
    await flushPromises()

    const tree = root().querySelector<HTMLElement>('.astryx-dropdown-menu-tree')!
    expect(tree.hidden).toBe(false)
    expect(root().getAttribute('role')).toBe('menu')
  })
})

describe('dropdownMenu 抽屉视图的返回键', () => {
  const Drill = defineComponent({
    components: { DropdownMenu, DropdownMenuItem, DropdownMenuSubMenu },
    template: `
      <DropdownMenu :button="{ label: 'Actions' }">
        <DropdownMenuSubMenu label="Move to" presentation="drill-in">
          <DropdownMenuItem label="Folder A" />
        </DropdownMenuSubMenu>
      </DropdownMenu>
    `,
  })

  function press(key: string): void {
    const view = [...document.querySelectorAll<HTMLElement>('[role="menu"]')].find(menu => !menu.closest('[hidden]'))!
    view.querySelector<HTMLElement>('[role="menuitem"]:not([aria-haspopup])')!
      .dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, cancelable: true, key }))
  }

  function isDrilled(): boolean {
    return root().getAttribute('role') === 'none'
  }

  afterEach(() => {
    document.body.style.direction = ''
  })

  it('从左往右时按 ArrowLeft 返回上一级，焦点回到那一行', async () => {
    mount(Drill, { attachTo: document.body })
    openTrigger()
    await flushPromises()
    drillInto()
    await flushPromises()
    press('ArrowRight')
    await flushPromises()
    expect(isDrilled()).toBe(true)
    press('ArrowLeft')
    await flushPromises()
    expect(isDrilled()).toBe(false)
    expect(document.activeElement?.getAttribute('aria-haspopup')).toBe('menu')
  })

  it('从右往左时按 ArrowRight 返回上一级，ArrowLeft 不返回', async () => {
    document.body.style.direction = 'rtl'
    mount(Drill, { attachTo: document.body })
    openTrigger()
    await flushPromises()
    drillInto()
    await flushPromises()
    press('ArrowLeft')
    await flushPromises()
    expect(isDrilled()).toBe(true)
    press('ArrowRight')
    await flushPromises()
    expect(isDrilled()).toBe(false)
    expect(document.activeElement?.getAttribute('aria-haspopup')).toBe('menu')
  })
})

describe('contextMenu 抽屉视图', () => {
  it('抽屉视图显示时外面的面板不再是菜单', async () => {
    mount(defineComponent({
      components: { ContextMenu, ContextMenuItem, ContextMenuSubMenu },
      template: `
        <ContextMenu label="Row actions">
          <button type="button">Target</button>
          <template #content>
            <ContextMenuSubMenu presentation="drill-in" label="Move to">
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
    expect(panel.getAttribute('role')).toBe('menu')

    drillInto(panel)
    await flushPromises()
    expect(panel.getAttribute('role')).toBe('none')
    expect(panel.hasAttribute('aria-label')).toBe(false)
  })
})
