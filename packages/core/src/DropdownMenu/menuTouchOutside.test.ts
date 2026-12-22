/**
 * @file menuTouchOutside.test.ts
 * @input vitest (happy-dom)、@vue/test-utils、合成触屏/笔/鼠标事件
 * @output 校验 TabMenu、TopNavMenu、TopNavHeading、SideNavHeading（展开与收起）
 *   在触屏/笔轻点菜单外时关闭且拦截下方点击，保留平移滚动与鼠标点击
 */
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { computed, defineComponent, h, provide, ref } from 'vue'
import NavHeadingMenu from '../NavMenu/NavHeadingMenu.vue'
import NavHeadingMenuItem from '../NavMenu/NavHeadingMenuItem.vue'
import { sideNavCollapseKey } from '../SideNav/context.js'
import SideNavHeading from '../SideNav/SideNavHeading.vue'
import Tab from '../TabList/Tab.vue'
import TabList from '../TabList/TabList.vue'
import TabMenu from '../TabList/TabMenu.vue'
import TopNavHeading from '../TopNav/TopNavHeading.vue'
import TopNavMenu from '../TopNav/TopNavMenu.vue'

enableAutoUnmount(afterEach)

afterEach(() => {
  document.body.innerHTML = ''
})

let nextPointer = 40

function pointer(target: Element, type: string, pointerType: string, pointerId: number, clientY = 100): PointerEvent {
  const event = new PointerEvent(type, { bubbles: true, cancelable: true, composed: true, pointerType, pointerId, clientX: 10, clientY })
  target.dispatchEvent(event)
  return event
}

function touch(target: Element, type: string, identifier: number, down: number): Event {
  const event = new Event(type, { bubbles: true, cancelable: true, composed: true })
  const list = [{ identifier, target }]
  Object.defineProperty(event, 'changedTouches', { value: list })
  Object.defineProperty(event, 'touches', { value: down > 0 ? list : [] })
  target.dispatchEvent(event)
  return event
}

function tap(target: Element, pointerType: 'touch' | 'pen' | 'mouse'): void {
  const id = nextPointer++
  pointer(target, 'pointerdown', pointerType, id)
  if (pointerType !== 'mouse')
    touch(target, 'touchstart', id, 1)
  pointer(target, 'pointerup', pointerType, id)
  if (pointerType !== 'mouse')
    touch(target, 'touchend', id, 0)
  target.dispatchEvent(new PointerEvent('click', { bubbles: true, cancelable: true, composed: true, detail: 1, pointerType }))
}

function createBeneath(): { button: HTMLButtonElement, heard: string[] } {
  const heard: string[] = []
  const button = document.createElement('button')
  button.type = 'button'
  button.textContent = 'Beneath'
  for (const type of ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'click'])
    button.addEventListener(type, () => heard.push(type))
  document.body.append(button)
  return { button, heard }
}

function navMenu() {
  return h(NavHeadingMenu, () => [
    h(NavHeadingMenuItem, { label: 'Docs', href: '/docs' }),
    h(NavHeadingMenuItem, { label: 'Status', href: '/status' }),
  ])
}

interface MenuCase {
  name: string
  mount: () => { trigger: HTMLElement }
}

const MENUS: MenuCase[] = [
  {
    name: 'TabMenu',
    mount: () => {
      const Host = defineComponent({
        components: { Tab, TabList, TabMenu },
        setup: () => ({ value: ref('home') }),
        template: `
          <TabList v-model:value="value" role="tablist">
            <Tab value="home">Home</Tab>
            <TabMenu label="More" :options="[{ value: 'analytics', label: 'Analytics' }]" />
          </TabList>
        `,
      })
      mount(Host, { attachTo: document.body })
      return { trigger: document.querySelector<HTMLElement>('[data-tab-menu]')! }
    },
  },
  {
    name: 'TopNavMenu',
    mount: () => {
      mount(TopNavMenu, {
        attachTo: document.body,
        props: { label: 'Products', items: [{ label: 'Docs', href: '/docs' }] },
      })
      return { trigger: document.querySelector<HTMLElement>('.astryx-top-nav-menu__trigger')! }
    },
  },
  {
    name: 'TopNavHeading',
    mount: () => {
      mount(TopNavHeading, {
        attachTo: document.body,
        props: { heading: 'My App' },
        slots: { menu: navMenu },
      })
      return { trigger: document.querySelector<HTMLElement>('.astryx-top-nav-heading__chevron')! }
    },
  },
  {
    name: 'SideNavHeading (expanded)',
    mount: () => {
      mount(SideNavHeading, {
        attachTo: document.body,
        props: { heading: 'Acme' },
        slots: { menu: navMenu },
      })
      return { trigger: document.querySelector<HTMLElement>('.astryx-side-nav-heading__chevron')! }
    },
  },
  {
    name: 'SideNavHeading (collapsed)',
    mount: () => {
      const Host = defineComponent({
        components: { SideNavHeading },
        setup() {
          provide(sideNavCollapseKey, {
            navId: 'test-nav',
            isCollapsed: computed(() => true),
            isCollapsible: computed(() => true),
            toggle: () => {},
          })
        },
        template: '<SideNavHeading heading="Acme"><template #icon><span>A</span></template><template #menu><slot /></template></SideNavHeading>',
      })
      mount(Host, { attachTo: document.body, slots: { default: navMenu } })
      return { trigger: document.querySelector<HTMLElement>('.astryx-side-nav-heading--collapsed')! }
    },
  },
]

describe('anchored menus hold a finger or pen tap outside', () => {
  for (const menuCase of MENUS) {
    it(`${menuCase.name}: touch outside closes menu and blocks click beneath`, async () => {
      const { button, heard } = createBeneath()
      const { trigger } = menuCase.mount()
      trigger.click()
      await flushPromises()
      expect(trigger.getAttribute('aria-expanded')).toBe('true')

      tap(button, 'touch')
      await flushPromises()
      expect(trigger.getAttribute('aria-expanded')).toBe('false')
      expect(heard).toEqual([])
    })

    it(`${menuCase.name}: pen outside closes menu and blocks click beneath`, async () => {
      const { button, heard } = createBeneath()
      const { trigger } = menuCase.mount()
      trigger.click()
      await flushPromises()

      tap(button, 'pen')
      await flushPromises()
      expect(trigger.getAttribute('aria-expanded')).toBe('false')
      expect(heard).toEqual([])
    })

    it(`${menuCase.name}: outside pan closes menu without canceling touchmove`, async () => {
      const { button } = createBeneath()
      const { trigger } = menuCase.mount()
      trigger.click()
      await flushPromises()

      const id = nextPointer++
      pointer(button, 'pointerdown', 'touch', id, 100)
      touch(button, 'touchstart', id, 1)
      pointer(button, 'pointermove', 'touch', id, 80)
      await flushPromises()
      expect(trigger.getAttribute('aria-expanded')).toBe('false')
      const move = touch(button, 'touchmove', id, 1)
      expect(move.defaultPrevented).toBe(false)
      pointer(button, 'pointercancel', 'touch', id, 80)
      touch(button, 'touchend', id, 0)
    })

    it(`${menuCase.name}: mouse click outside still reaches beneath`, async () => {
      const { button, heard } = createBeneath()
      const { trigger } = menuCase.mount()
      trigger.click()
      await flushPromises()

      tap(button, 'mouse')
      await flushPromises()
      expect(trigger.getAttribute('aria-expanded')).toBe('false')
      expect(heard).toContain('click')
    })
  }
})
