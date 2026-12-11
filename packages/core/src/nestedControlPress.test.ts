/**
 * @file nestedControlPress.test.ts
 * @input 可点卡片、可选卡片、列表行、TreeList 行、Token、SideNav 拆开的行
 * @output 鼠标或笔按在容器里别的控件上，容器带上 `data-astryx-nested-press`（它的 `:active` 让开），
 *   按在容器自己的表面或动作上不带；行把点击转给的控件带上转发标记，按它画行
 */
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { h, nextTick, ref } from 'vue'
import ClickableCard from './ClickableCard/ClickableCard.vue'
import { NESTED_PRESS_ATTRIBUTE } from './composables/internal/pressNested.js'
import { PRESS_DELEGATE_ATTRIBUTE } from './composables/internal/pressSurface.js'
import Item from './List/Item.vue'
import List from './List/List.vue'
import ListItem from './List/ListItem.vue'
import { createReorderable } from './reorderable/createReorderable.js'
import SelectableCard from './SelectableCard/SelectableCard.vue'
import SideNavItem from './SideNav/SideNavItem.vue'
import Token from './Token/Token.vue'
import TreeList from './TreeList/TreeList.vue'

function press(element: Element, pointerType: string, type = 'pointerdown'): void {
  const event = new Event(type, { bubbles: true, cancelable: true })
  Object.assign(event, { button: 0, clientX: 1, clientY: 1, pointerId: 1, pointerType })
  element.dispatchEvent(event)
}

function release(element: Element): void {
  press(element, 'mouse', 'pointerup')
}

afterEach(() => {
  document.body.innerHTML = ''
})

describe('鼠标或笔按在容器里的控件上，只画控件', () => {
  it.each(['mouse', 'pen'])('可点卡片 ClickableCard（%s）', (pointerType) => {
    const wrapper = mount(ClickableCard, {
      attachTo: document.body,
      props: { label: 'View', onClick: () => undefined },
      slots: { default: () => [h('span', { 'data-testid': 'title' }, 'Title'), h('button', { 'data-testid': 'cart' }, 'Cart')] },
    })
    const card = wrapper.get('.astryx-clickable-card').element
    press(wrapper.get('[data-testid="cart"]').element, pointerType)
    expect(card.hasAttribute(NESTED_PRESS_ATTRIBUTE)).toBe(true)
    release(card)
    expect(card.hasAttribute(NESTED_PRESS_ATTRIBUTE)).toBe(false)
    press(wrapper.get('[data-testid="title"]').element, pointerType)
    expect(card.hasAttribute(NESTED_PRESS_ATTRIBUTE)).toBe(false)
    wrapper.unmount()
  })

  it('可选卡片 SelectableCard', () => {
    const wrapper = mount(SelectableCard, {
      attachTo: document.body,
      props: { label: 'Pro', isSelected: false },
      slots: { default: () => [h('span', { 'data-testid': 'title' }, 'Pro'), h('button', { 'data-testid': 'info' }, 'Info')] },
    })
    const card = wrapper.get('.astryx-selectable-card').element
    press(wrapper.get('[data-testid="info"]').element, 'mouse')
    expect(card.hasAttribute(NESTED_PRESS_ATTRIBUTE)).toBe(true)
    release(card)
    press(wrapper.get('[data-testid="title"]').element, 'mouse')
    expect(card.hasAttribute(NESTED_PRESS_ATTRIBUTE)).toBe(false)
    press(wrapper.get('input[type="checkbox"]').element, 'mouse')
    expect(card.hasAttribute(NESTED_PRESS_ATTRIBUTE)).toBe(false)
    wrapper.unmount()
  })

  it('列表行 Item：行尾按钮让开，行自己的按钮不让；只读输入框也让开', () => {
    const wrapper = mount(Item, {
      attachTo: document.body,
      props: { label: 'Row', onClick: () => undefined },
      slots: { endContent: () => [h('button', { 'data-testid': 'more' }, 'More'), h('input', { 'data-testid': 'ro', 'readonly': true, 'aria-readonly': 'true' })] },
    })
    const row = wrapper.get('.astryx-item').element
    press(wrapper.get('[data-testid="more"]').element, 'mouse')
    expect(row.hasAttribute(NESTED_PRESS_ATTRIBUTE)).toBe(true)
    release(row)
    press(wrapper.get('[data-testid="ro"]').element, 'mouse')
    expect(row.hasAttribute(NESTED_PRESS_ATTRIBUTE)).toBe(true)
    release(row)
    press(wrapper.get('.astryx-item__content').element, 'mouse')
    expect(row.hasAttribute(NESTED_PRESS_ATTRIBUTE)).toBe(false)
    wrapper.unmount()
  })

  it('树形列表 TreeList 的行：行尾按钮让开，行自己的链接不让', () => {
    const wrapper = mount(TreeList, {
      attachTo: document.body,
      props: { items: [{ id: 'guide', label: 'Guide', href: '#guide', endContent: () => h('button', { 'data-testid': 'act' }, 'Act') }] },
    })
    const content = wrapper.get('.astryx-tree-list__content').element
    const nested = wrapper.get('[data-testid="act"]').element
    press(nested, 'mouse')
    expect(content.hasAttribute(NESTED_PRESS_ATTRIBUTE)).toBe(true)
    release(content)
    press(wrapper.get('a[href="#guide"]').element, 'mouse')
    expect(content.hasAttribute(NESTED_PRESS_ATTRIBUTE)).toBe(false)
    wrapper.unmount()
  })

  it('标签 Token：删除按钮让开，主按钮不让', () => {
    const wrapper = mount(Token, {
      attachTo: document.body,
      props: { label: 'Ada', removable: true },
      attrs: { onClick: () => undefined },
    })
    const token = wrapper.get('.astryx-token').element
    press(wrapper.get('.astryx-token-remove').element, 'mouse')
    expect(token.hasAttribute(NESTED_PRESS_ATTRIBUTE)).toBe(true)
    release(token)
    press(wrapper.get('.astryx-token-action').element, 'mouse')
    expect(token.hasAttribute(NESTED_PRESS_ATTRIBUTE)).toBe(false)
    wrapper.unmount()
  })

  it('侧边导航 SideNav 拆开的行：展开按钮让开，行自己的链接不让', () => {
    const wrapper = mount(SideNavItem, {
      attachTo: document.body,
      props: { label: 'Docs', href: '/docs' },
      slots: { default: () => h(SideNavItem, { label: 'Guide', href: '/docs/guide' }) },
    })
    const row = wrapper.get('.astryx-side-nav-item__main > .astryx-nav-item').element
    press(wrapper.get('.astryx-side-nav-item__toggle').element, 'mouse')
    expect(row.hasAttribute(NESTED_PRESS_ATTRIBUTE)).toBe(true)
    release(row)
    press(wrapper.get('a[href="/docs"]').element, 'mouse')
    expect(row.hasAttribute(NESTED_PRESS_ATTRIBUTE)).toBe(false)
    wrapper.unmount()
  })
})

describe('可重排列表的重排手柄', () => {
  it.each(['mouse', 'pen'])('%s 按住手柄：带 onClick 的行的 :active 让开，只留悬停态', async (pointerType) => {
    const reorderable = createReorderable<string>({ onReorder: () => undefined })
    const wrapper = mount({
      setup: () => () => h(List, { reorderable }, () => [h(ListItem, { itemKey: 'row', label: 'Invoice 42', onClick: () => undefined })]),
    }, { attachTo: document.body })
    await nextTick()
    const handle = wrapper.get('.astryx-list-reorder-handle').element
    const row = handle.closest('.astryx-item')!
    press(handle, pointerType)
    expect(row.hasAttribute(NESTED_PRESS_ATTRIBUTE)).toBe(true)
    press(handle, pointerType, 'pointerup')
    expect(row.hasAttribute(NESTED_PRESS_ATTRIBUTE)).toBe(false)
    wrapper.unmount()
  })
})

describe('行把点击转给的控件', () => {
  it('行可用时控件带转发标记，按它时控件的 :active 让开；行停用后摘掉', async () => {
    const control = ref<HTMLElement | null>(null)
    const disabled = ref(false)
    const wrapper = mount({
      setup: () => () => h(Item, { interactiveRef: control, label: 'Row', isDisabled: disabled.value }, {
        endContent: () => h('a', { 'ref': control, 'href': '#x', 'class': 'astryx-pressable', 'data-astryx-pressable': '' }, 'Open'),
      }),
    }, { attachTo: document.body })
    await nextTick()
    const link = wrapper.get('a[href="#x"]').element
    expect(link.hasAttribute(PRESS_DELEGATE_ATTRIBUTE)).toBe(true)
    press(link, 'mouse')
    expect(link.hasAttribute(NESTED_PRESS_ATTRIBUTE)).toBe(true)
    expect(wrapper.get('.astryx-item').element.hasAttribute(NESTED_PRESS_ATTRIBUTE)).toBe(false)
    release(link)
    disabled.value = true
    await nextTick()
    expect(link.hasAttribute(PRESS_DELEGATE_ATTRIBUTE)).toBe(false)
    wrapper.unmount()
  })
})
