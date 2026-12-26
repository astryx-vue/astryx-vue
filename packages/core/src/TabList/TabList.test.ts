import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import Toolbar from '../Toolbar/Toolbar.vue'
import Tab from './Tab.vue'
import TabList from './TabList.vue'

function mountBound(initial: string) {
  const Host = defineComponent({
    setup() {
      const value = ref(initial)
      return () => h(
        TabList,
        {
          'role': 'tablist',
          'value': value.value,
          'onUpdate:value': (next: string) => {
            value.value = next
          },
        },
        {
          default: () => [
            h(Tab, { value: 'a' }, () => 'Tab A'),
            h(Tab, { value: 'b' }, () => 'Tab B'),
          ],
        },
      )
    },
  })

  return mount(Host)
}

describe('tab-list', () => {
  it('renders tabs with role and aria-selected', () => {
    const wrapper = mount(TabList, {
      props: { role: 'tablist', value: 'b' },
      slots: {
        default: () => [
          h(Tab, { value: 'a' }, () => 'Tab A'),
          h(Tab, { value: 'b' }, () => 'Tab B'),
        ],
      },
    })

    const tabs = wrapper.findAll('[role="tab"]')
    expect(tabs.length).toBe(2)
    expect(tabs[0].attributes('aria-selected')).toBe('false')
    expect(tabs[1].attributes('aria-selected')).toBe('true')
    expect(tabs[1].attributes('tabindex')).toBe('0')
    expect(tabs[0].attributes('tabindex')).toBe('-1')
  })

  it('emits change when a tab is clicked', async () => {
    const wrapper = mount(TabList, {
      props: { role: 'tablist', value: 'a' },
      slots: {
        default: () => [
          h(Tab, { value: 'a' }, () => 'Tab A'),
          h(Tab, { value: 'b' }, () => 'Tab B'),
        ],
      },
    })

    await wrapper.findAll('[role="tab"]')[1].trigger('click')
    expect(wrapper.emitted('update:value')).toBeTruthy()
    expect(wrapper.emitted('update:value')![0]).toEqual(['b'])
    expect(wrapper.emitted('change')![0]).toEqual(['b'])
  })

  it('does not select disabled tabs', async () => {
    const wrapper = mount(TabList, {
      props: { role: 'tablist', value: 'a' },
      slots: {
        default: () => [
          h(Tab, { value: 'a' }, () => 'Tab A'),
          h(Tab, { value: 'b', disabled: true }, () => 'Tab B'),
        ],
      },
    })

    const disabled = wrapper.findAll('[role="tab"]')[1]
    expect(disabled.attributes('disabled')).toBeDefined()
    await disabled.trigger('click')
    expect(wrapper.emitted('update:value')).toBeFalsy()
  })

  it('moves selection with arrow keys', async () => {
    const wrapper = mount(TabList, {
      props: { role: 'tablist', value: 'a' },
      slots: {
        default: () => [
          h(Tab, { value: 'a' }, () => 'Tab A'),
          h(Tab, { value: 'b' }, () => 'Tab B'),
          h(Tab, { value: 'c' }, () => 'Tab C'),
        ],
      },
    })

    const tabs = wrapper.findAll('[role="tab"]')
    await tabs[0].trigger('keydown', { key: 'ArrowRight' })
    expect(wrapper.emitted('update:value')![0]).toEqual(['b'])

    await tabs[1].trigger('keydown', { key: 'ArrowRight' })
    expect(wrapper.emitted('update:value')![1]).toEqual(['c'])

    await tabs[2].trigger('keydown', { key: 'ArrowLeft' })
    expect(wrapper.emitted('update:value')![2]).toEqual(['b'])
  })

  it('moves the selection when the value prop changes', async () => {
    const wrapper = mount(TabList, {
      props: { role: 'tablist', value: 'a' },
      slots: {
        default: () => [
          h(Tab, { value: 'a' }, () => 'Tab A'),
          h(Tab, { value: 'b' }, () => 'Tab B'),
        ],
      },
    })

    await wrapper.setProps({ value: 'b' })

    const tabs = wrapper.findAll('[role="tab"]')
    expect(tabs[0].attributes('aria-selected')).toBe('false')
    expect(tabs[1].attributes('aria-selected')).toBe('true')
    expect(tabs[1].attributes('tabindex')).toBe('0')
  })

  it('selects the clicked tab when the value is bound', async () => {
    const wrapper = mountBound('a')

    await wrapper.findAll('[role="tab"]')[1].trigger('click')

    const tabs = wrapper.findAll('[role="tab"]')
    expect(tabs[0].attributes('aria-selected')).toBe('false')
    expect(tabs[1].attributes('aria-selected')).toBe('true')
    expect(wrapper.find('.astryx-tab--selected .astryx-tab__label-text').text()).toBe('Tab B')
  })

  it('applies size and layout classes', () => {
    const wrapper = mount(TabList, {
      props: { role: 'tablist', value: 'a', size: 'sm', layout: 'fill', hasDivider: true },
      slots: {
        default: () => h(Tab, { value: 'a' }, () => 'Tab A'),
      },
    })

    expect(wrapper.classes()).toContain('astryx-tab-list--size-sm')
    expect(wrapper.classes()).toContain('astryx-tab-list--layout-fill')
    expect(wrapper.classes()).toContain('astryx-tab-list--has-divider')
    expect(wrapper.find('.astryx-tab--size-sm').exists()).toBe(true)
  })
})

describe('tab strip role', () => {
  const tabs = () => [
    h(Tab, { value: 'a' }, () => 'Tab A'),
    h(Tab, { value: 'b' }, () => 'Tab B'),
  ]

  it('is a nav landmark with aria-current while role is unset', () => {
    const wrapper = mount(TabList, {
      props: { value: 'b' },
      slots: { default: tabs },
    })

    expect(wrapper.element.tagName).toBe('NAV')
    expect(wrapper.attributes('role')).toBeUndefined()
    const buttons = wrapper.findAll('button')
    expect(buttons[0].attributes('aria-current')).toBeUndefined()
    expect(buttons[1].attributes('aria-current')).toBe('true')
    expect(buttons[1].attributes('aria-selected')).toBeUndefined()
    expect(wrapper.find('[role="tab"]').exists()).toBe(false)
  })

  it('passes any other role through to a plain element', () => {
    const wrapper = mount(TabList, {
      props: { role: 'group', value: 'a' },
      slots: { default: tabs },
    })

    expect(wrapper.element.tagName).toBe('DIV')
    expect(wrapper.attributes('role')).toBe('group')
  })

  it('renders an href tab as a link outside the tabs pattern only', () => {
    const linkTab = [h(Tab, { href: '/home', value: 'home' }, () => 'Home')]

    const nav = mount(TabList, {
      props: { value: 'home' },
      slots: { default: () => linkTab },
    })
    expect(nav.get('a').attributes('href')).toBe('/home')
    expect(nav.get('a').attributes('aria-current')).toBe('true')

    const pattern = mount(TabList, {
      props: { role: 'tablist', value: 'home' },
      slots: { default: () => linkTab },
    })
    expect(pattern.find('a').exists()).toBe(false)
    expect(pattern.get('[role="tab"]').attributes('aria-selected')).toBe('true')
  })

  it('renders the passed link component for a tab with href', () => {
    const RouterLink = defineComponent({
      props: { to: { type: String, default: '' } },
      setup(_props, { slots }) {
        return () => h('a', { 'data-router-link': 'true' }, slots.default?.())
      },
    })
    const wrapper = mount(TabList, {
      props: { value: 'home' },
      slots: {
        default: () => [h(Tab, { as: RouterLink, href: '/home', value: 'home' }, () => 'Home')],
      },
    })

    expect(wrapper.get('[data-router-link="true"]').attributes('href')).toBe('/home')
  })
})

/** 把单个 Tab 放进 TabList，让它能拿到 TabList 提供的上下文。 */
function mountTab(props: InstanceType<typeof Tab>['$props'], slots: Record<string, () => unknown> = {}) {
  return mount(TabList, {
    props: { role: 'tablist', value: 'a' },
    slots: { default: () => h(Tab, props, slots) },
  })
}

describe('tab content', () => {
  it('shows the icon, the selected icon, and the end content', () => {
    const wrapper = mount(TabList, {
      props: { role: 'tablist', value: 'a' },
      slots: {
        default: () => [
          h(Tab, { value: 'a' }, {
            default: () => 'Tab A',
            endContent: () => h('span', { class: 'count' }, '5'),
            icon: () => h('span', { class: 'plain-icon' }),
            selectedIcon: () => h('span', { class: 'selected-icon' }),
          }),
        ],
      },
    })

    expect(wrapper.find('.astryx-tab__icon .selected-icon').exists()).toBe(true)
    expect(wrapper.find('.astryx-tab__icon .plain-icon').exists()).toBe(false)
    expect(wrapper.get('.astryx-tab__end .count').text()).toBe('5')
  })

  it('falls back to the icon when no selected icon is given', () => {
    const wrapper = mountTab(
      { value: 'a' },
      { default: () => 'Tab A', icon: () => h('span', { class: 'plain-icon' }) },
    )

    expect(wrapper.get('.astryx-tab__icon .plain-icon').attributes('class')).toBe('plain-icon')
  })

  it('uses the label prop as text, and the slot wins when both are given', () => {
    const fromProp = mountTab({ label: 'From prop', value: 'a' })
    expect(fromProp.get('.astryx-tab__label-text').text()).toBe('From prop')

    const fromSlot = mountTab({ label: 'From prop', value: 'a' }, { default: () => 'From slot' })
    expect(fromSlot.get('.astryx-tab__label-text').text()).toBe('From slot')
  })

  it('hides the label visually and names the tab with it', () => {
    const wrapper = mount(TabList, {
      props: { role: 'tablist', value: 'a' },
      slots: {
        default: () => [
          h(Tab, { isLabelHidden: true, label: 'Home', value: 'a' }, {
            icon: () => h('span', { class: 'box-icon' }),
          }),
        ],
      },
    })

    const tab = wrapper.get('[role="tab"]')
    expect(tab.attributes('aria-label')).toBe('Home')
    expect(tab.classes()).toContain('astryx-tab--label-hidden')
    expect(wrapper.get('.astryx-tab__label').classes()).toContain('astryx-visually-hidden')
    expect(wrapper.find('.astryx-tab__icon .box-icon').exists()).toBe(true)
  })

  it('names the nav landmark "Tabs" unless the caller supplies a label', () => {
    const plain = mount(TabList, { props: { value: 'a' } })
    expect(plain.get('nav').attributes('aria-label')).toBe('Tabs')
    const named = mount(TabList, { props: { value: 'a' }, attrs: { 'aria-label': 'Sections' } })
    expect(named.get('nav').attributes('aria-label')).toBe('Sections')
    const tabs = mount(TabList, { props: { value: 'a', role: 'tablist' } })
    expect(tabs.get('[role="tablist"]').attributes('aria-label')).toBeUndefined()
  })

  it('forwards aria-* attributes to the tablist element, drops aria-orientation, and keeps aria-hidden on root', () => {
    const wrapper = mount(TabList, {
      props: { value: 'a', role: 'tablist' },
      attrs: {
        'aria-label': 'Project views',
        'aria-describedby': 'views-help',
        'aria-description': 'Filters the same projects',
        'aria-orientation': 'vertical',
        'aria-hidden': 'true',
      },
      slots: {
        default: () => h(Tab, { value: 'a', label: 'Alpha', panelId: 'panel-a' }),
      },
    })
    const root = wrapper.get('.astryx-tab-list')
    const tablist = wrapper.get('[role="tablist"]')

    expect(root.attributes('role')).toBeUndefined()
    expect(root.attributes('aria-hidden')).toBe('true')
    expect(root.attributes('aria-label')).toBeUndefined()
    expect(root.attributes('aria-describedby')).toBeUndefined()
    expect(root.attributes('aria-description')).toBeUndefined()
    expect(root.attributes('aria-orientation')).toBeUndefined()

    expect(tablist.classes()).toContain('astryx-tab-list__strip')
    expect(tablist.attributes('aria-label')).toBe('Project views')
    expect(tablist.attributes('aria-describedby')).toBe('views-help')
    expect(tablist.attributes('aria-description')).toBe('Filters the same projects')
    expect(tablist.attributes('aria-orientation')).toBeUndefined()
    expect(tablist.attributes('aria-hidden')).toBeUndefined()
  })

  it('yields arrow keys at the edges to an enclosing horizontal Toolbar (tablist mode)', async () => {
    const value = ref('a')
    const wrapper = mount(defineComponent({
      setup() {
        return () => h(Toolbar, { label: 'Views' }, {
          start: () => [
            h('button', { type: 'button', class: 'before' }, 'Before'),
            h(TabList, {
              'role': 'tablist',
              'value': value.value,
              'onUpdate:value': (next: unknown) => { value.value = String(next) },
            }, () => [
              h(Tab, { value: 'a', label: 'Alpha' }),
              h(Tab, { value: 'b', label: 'Beta' }),
            ]),
            h('button', { type: 'button', class: 'after' }, 'After'),
          ],
        })
      },
    }), { attachTo: document.body })
    await nextTick()

    const before = wrapper.get('.before').element as HTMLButtonElement
    const after = wrapper.get('.after').element as HTMLButtonElement
    const [tabA, tabB] = wrapper.findAll<HTMLButtonElement>('[role="tab"]').map(t => t.element)

    tabA!.focus()
    tabA!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }))
    await nextTick()
    expect(document.activeElement).toBe(tabB)

    tabB!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }))
    await nextTick()
    expect(document.activeElement).toBe(after)

    tabB!.focus()
    tabB!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }))
    await nextTick()
    expect(document.activeElement).toBe(tabA)

    tabA!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }))
    await nextTick()
    expect(document.activeElement).toBe(before)
    wrapper.unmount()
  })

  it('yields ArrowDown/ArrowUp at the edges to an enclosing vertical Toolbar (nav mode)', async () => {
    const value = ref('a')
    const wrapper = mount(defineComponent({
      setup() {
        return () => h(Toolbar, { label: 'Views', orientation: 'vertical' }, {
          start: () => [
            h('button', { type: 'button', class: 'before' }, 'Before'),
            h(TabList, {
              'value': value.value,
              'onUpdate:value': (next: unknown) => { value.value = String(next) },
            }, () => [
              h(Tab, { value: 'a', label: 'Alpha' }),
              h(Tab, { value: 'b', label: 'Beta' }),
            ]),
            h('button', { type: 'button', class: 'after' }, 'After'),
          ],
        })
      },
    }), { attachTo: document.body })
    await nextTick()

    const before = wrapper.get('.before').element as HTMLButtonElement
    const after = wrapper.get('.after').element as HTMLButtonElement
    const [tabA, tabB] = wrapper.findAll<HTMLButtonElement>('.astryx-tab').map(t => t.element)

    tabA!.focus()
    tabA!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }))
    await nextTick()
    expect(document.activeElement).toBe(tabB)

    tabB!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }))
    await nextTick()
    expect(document.activeElement).toBe(after)

    tabB!.focus()
    tabB!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true }))
    await nextTick()
    expect(document.activeElement).toBe(tabA)

    tabA!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true }))
    await nextTick()
    expect(document.activeElement).toBe(before)
    wrapper.unmount()
  })
})
