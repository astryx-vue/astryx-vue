import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import Outline from './Outline.vue'
import { indentLevel } from './scrollGeometry.js'

const items = [
  { id: 'overview', label: 'Overview', level: 2 },
  { id: 'tokens', label: 'Tokens', level: 3 },
  { id: 'accessibility', label: 'Accessibility', level: 2 },
]

describe('outline', () => {
  it('renders a labelled nav and marks the controlled section', () => {
    const wrapper = mount(Outline, {
      props: { items, activeId: 'tokens', label: 'On this page' },
    })
    expect(wrapper.get('nav').attributes('aria-label')).toBe('On this page')
    const current = wrapper.get('[aria-current="location"]')
    expect(current.text()).toBe('Tokens')
    expect(current.attributes('href')).toBe('#tokens')
    expect(current.attributes('data-level')).toBe('2')
    expect(wrapper.get('[href="#overview"]').attributes('data-level')).toBe('1')
  })

  it('uses compact padding and the localized landmark name', () => {
    const wrapper = mount(Outline, {
      props: { items, density: 'compact' },
    })
    expect(wrapper.get('nav').attributes('aria-label')).toBe('Table of contents')
    expect(wrapper.get('nav').attributes('data-density')).toBe('compact')
  })

  it('marks each link as pressable', () => {
    const wrapper = mount(Outline, {
      props: { items: [{ id: 'overview', label: 'Overview', level: 2 }] },
    })
    expect(wrapper.get('a').attributes('data-astryx-pressable')).toBe('')
  })

  it('keeps every link in the normal Tab order with no roving tabindex or arrow movement', async () => {
    const wrapper = mount(Outline, { attachTo: document.body, props: { items, activeId: 'tokens' } })
    for (const link of wrapper.findAll('a'))
      expect(link.attributes('tabindex')).toBeUndefined()
    await wrapper.get('[href="#overview"]').trigger('focus')
    await wrapper.get('[href="#overview"]').trigger('keydown', { key: 'ArrowDown' })
    for (const link of wrapper.findAll('a'))
      expect(link.attributes('tabindex')).toBeUndefined()
    wrapper.unmount()
  })

  it('lets a caller aria-label win over label', () => {
    const wrapper = mount(Outline, { props: { items, label: 'On this page' }, attrs: { 'aria-label': 'Page sections' } })
    expect(wrapper.get('nav').attributes('aria-label')).toBe('Page sections')
  })

  it('moves focus to the chosen section after following a link', async () => {
    const section = document.createElement('section')
    section.id = 'tokens'
    document.body.append(section)
    section.scrollIntoView = () => {}
    const wrapper = mount(Outline, { attachTo: document.body, props: { items } })
    await wrapper.get('[href="#tokens"]').trigger('click')
    expect(document.activeElement).toBe(section)
    wrapper.unmount()
    section.remove()
  })

  it('maps heading levels onto four indents', () => {
    expect(indentLevel(1)).toBe(1)
    expect(indentLevel(2)).toBe(1)
    expect(indentLevel(3)).toBe(2)
    expect(indentLevel(4)).toBe(3)
    expect(indentLevel(6)).toBe(4)
  })

  it('listens to window scroll and scrolls window when <html> has overflow-y: scroll', async () => {
    const html = document.documentElement
    const sections = items.map((item) => {
      const el = document.createElement('section')
      el.id = item.id
      document.body.append(el)
      return el
    })
    html.style.overflowY = 'scroll'
    Object.defineProperty(html, 'clientHeight', { value: 800, configurable: true })
    Object.defineProperty(html, 'scrollHeight', { value: 4000, configurable: true })
    const scrollByWindow = vi.spyOn(window, 'scrollBy').mockImplementation(() => {})
    const scrollByElement = vi.spyOn(Element.prototype, 'scrollBy').mockImplementation(() => {})
    vi.spyOn(sections[0]!, 'getBoundingClientRect').mockReturnValue({ top: -500 } as DOMRect)
    const tokensRect = vi.spyOn(sections[1]!, 'getBoundingClientRect').mockReturnValue({ top: 300 } as DOMRect)
    vi.spyOn(sections[2]!, 'getBoundingClientRect').mockReturnValue({ top: 900 } as DOMRect)

    const onNavigateEnd = vi.fn()
    const wrapper = mount(Outline, {
      attachTo: document.body,
      props: { items, offset: 48, onNavigateEnd },
    })

    tokensRect.mockReturnValue({ top: -10 } as DOMRect)
    window.dispatchEvent(new Event('scroll'))
    await nextTick()
    expect(wrapper.get('[href="#tokens"]').attributes('aria-current')).toBe('location')

    tokensRect.mockReturnValue({ top: 400 } as DOMRect)
    await wrapper.get('[href="#tokens"]').trigger('click')
    expect(scrollByWindow).toHaveBeenCalledWith({ top: 352, behavior: 'smooth' })
    expect(scrollByElement).not.toHaveBeenCalled()
    expect(onNavigateEnd).not.toHaveBeenCalled()

    window.dispatchEvent(new Event('scrollend'))
    expect(onNavigateEnd).toHaveBeenCalledWith('tokens')

    wrapper.unmount()
    sections.forEach(el => el.remove())
    html.style.overflowY = ''
    Reflect.deleteProperty(html, 'clientHeight')
    Reflect.deleteProperty(html, 'scrollHeight')
    vi.restoreAllMocks()
  })
})
