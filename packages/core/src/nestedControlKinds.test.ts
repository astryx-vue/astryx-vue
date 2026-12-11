/**
 * @file nestedControlKinds.test.ts
 * @input 可点卡片、列表行、TreeList 行、SideNav 行的 actions、可点 Token
 * @output 展开摘要 `<summary>`、菜单勾选项 / 单选项、可编辑文字（contenteditable）都算嵌套控件：
 *   点它们不跑容器的动作，鼠标、笔按它们时容器的 `:active` 让开，手指按它们时容器不亮
 * @position 经由组合了共用嵌套控件清单（INTERACTIVE_SELECTORS）的容器验证这份清单
 */
import type { VNodeChild } from 'vue'
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h } from 'vue'
import ClickableCard from './ClickableCard/ClickableCard.vue'
import { INTERACTIVE_SELECTORS } from './composables/index.js'
import { PRESSED_ATTRIBUTE } from './composables/internal/pressFeedback.js'
import { NESTED_PRESS_ATTRIBUTE } from './composables/internal/pressNested.js'
import Item from './List/Item.vue'
import SideNavItem from './SideNav/SideNavItem.vue'
import Token from './Token/Token.vue'
import TreeList from './TreeList/TreeList.vue'

interface Control {
  name: string
  render: () => VNodeChild
}

const CONTROLS: Control[] = [
  { name: '展开摘要 summary', render: () => h('details', [h('summary', 'Nested'), 'Details']) },
  { name: '菜单勾选项', render: () => h('span', { 'role': 'menuitemcheckbox', 'aria-checked': 'false', 'tabindex': 0 }, 'Nested') },
  { name: '菜单单选项', render: () => h('span', { 'role': 'menuitemradio', 'aria-checked': 'false', 'tabindex': 0 }, 'Nested') },
  { name: '可编辑文字', render: () => h('div', { role: 'textbox', contenteditable: '' }, [h('span', 'Nested')]) },
]

interface Container {
  name: string
  mount: (nested: () => VNodeChild, onAction: () => void) => ReturnType<typeof mount>
  /** 按压时让开、或者被手指点亮的那个元素。 */
  selector: string
}

const CONTAINERS: Container[] = [
  {
    name: 'ClickableCard',
    mount: (nested, onAction) => mount(ClickableCard, {
      attachTo: document.body,
      props: { label: 'Open billing', onClick: onAction },
      slots: { default: nested },
    }),
    selector: '.astryx-clickable-card',
  },
  {
    name: '带 onClick 的 Item',
    mount: (nested, onAction) => mount(Item, {
      attachTo: document.body,
      props: { label: 'Row', onClick: onAction },
      slots: { endContent: nested },
    }),
    selector: '.astryx-item',
  },
  {
    name: 'TreeList 行',
    mount: (nested, onAction) => mount(TreeList, {
      attachTo: document.body,
      props: { items: [{ id: 'row', label: 'Row', onClick: onAction, endContent: nested }] },
    }),
    selector: '.astryx-tree-list__content',
  },
  {
    name: '可点 Token',
    mount: (nested, onAction) => mount(Token, {
      attachTo: document.body,
      props: { label: 'Tag' },
      attrs: { onClick: onAction },
      slots: { endContent: nested },
    }),
    selector: '.astryx-token',
  },
]

function pointer(element: Element, type: string, pointerType: string): void {
  const event = new Event(type, { bubbles: true, cancelable: true })
  Object.assign(event, { button: 0, clientX: 1, clientY: 1, pointerId: pointerType === 'mouse' ? 1 : 2, pointerType })
  element.dispatchEvent(event)
}

function nestedIn(wrapper: ReturnType<typeof mount>): HTMLElement {
  const found = [...(wrapper.element as Element).ownerDocument.querySelectorAll<HTMLElement>('summary, [role="menuitemcheckbox"], [role="menuitemradio"], [contenteditable] span')]
    .find(element => element.textContent === 'Nested')
  if (found == null)
    throw new Error('找不到嵌套控件')
  return found
}

function surfaceOf(nested: HTMLElement, selector: string): HTMLElement {
  const found = nested.closest<HTMLElement>(selector)
  if (found == null)
    throw new Error(`嵌套控件外面没有 ${selector}`)
  return found
}

afterEach(() => {
  document.body.innerHTML = ''
  vi.useRealTimers()
})

describe('共用嵌套控件清单', () => {
  it('包含展开摘要、菜单勾选项、菜单单选项和可编辑文字', () => {
    const selectors = INTERACTIVE_SELECTORS.split(',')
    expect(selectors).toEqual(expect.arrayContaining([
      'summary',
      '[contenteditable]:not([contenteditable="false"])',
      '[role="menuitemcheckbox"]',
      '[role="menuitemradio"]',
    ]))
  })
})

describe.each(CONTAINERS)('$name', (container) => {
  it.each(CONTROLS)('点$name 不跑容器的动作', (control) => {
    const onAction = vi.fn()
    const wrapper = container.mount(control.render, onAction)
    nestedIn(wrapper).click()
    expect(onAction).not.toHaveBeenCalled()
    wrapper.unmount()
  })

  it.each(CONTROLS)('鼠标按$name：容器的 :active 让开，抬手摘掉', (control) => {
    const wrapper = container.mount(control.render, () => undefined)
    const nested = nestedIn(wrapper)
    const surface = surfaceOf(nested, container.selector)
    pointer(nested, 'pointerdown', 'mouse')
    expect(surface.hasAttribute(NESTED_PRESS_ATTRIBUTE)).toBe(true)
    pointer(nested, 'pointerup', 'mouse')
    expect(surface.hasAttribute(NESTED_PRESS_ATTRIBUTE)).toBe(false)
    wrapper.unmount()
  })

  it.each(CONTROLS)('手指按$name：容器不亮', (control) => {
    vi.useFakeTimers()
    const wrapper = container.mount(control.render, () => undefined)
    const nested = nestedIn(wrapper)
    const surface = surfaceOf(nested, container.selector)
    pointer(nested, 'pointerdown', 'touch')
    vi.advanceTimersByTime(500)
    expect(surface.hasAttribute(PRESSED_ATTRIBUTE)).toBe(false)
    pointer(nested, 'pointerup', 'touch')
    wrapper.unmount()
  })
})

describe('contenteditable="false" 的区域', () => {
  it('仍是行的一部分，点它照样跑行的动作', () => {
    const onAction = vi.fn()
    const wrapper = mount(Item, {
      attachTo: document.body,
      props: { label: 'Row', onClick: onAction },
      slots: { endContent: () => h('span', { contenteditable: 'false', class: 'off' }, 'Nested') },
    })
    wrapper.get('.off').element.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(onAction).toHaveBeenCalledTimes(1)
    wrapper.unmount()
  })
})

describe('sideNavItem 的 actions', () => {
  it.each(CONTROLS)('actions 里的$name 落在整行之外：鼠标按它不会带动行的 :active，手指按它行也不亮', (control) => {
    const wrapper = mount(SideNavItem, {
      attachTo: document.body,
      props: { label: 'Docs', href: '/docs' },
      slots: { actions: control.render },
    })
    const nested = nestedIn(wrapper)
    const row = wrapper.get('.astryx-side-nav-item__main > .astryx-nav-item').element
    expect(row.contains(nested)).toBe(false)
    pointer(nested, 'pointerdown', 'touch')
    expect(row.hasAttribute(PRESSED_ATTRIBUTE)).toBe(false)
    pointer(nested, 'pointerup', 'touch')
    wrapper.unmount()
  })
})
