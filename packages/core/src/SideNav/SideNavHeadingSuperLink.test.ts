import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'
import SideNavHeading from './SideNavHeading.vue'

const css = readFileSync(resolve(__dirname, '../../styles/side-nav.css'), 'utf8')

function rule(selector: string): string {
  const start = css.indexOf(selector)
  expect(start).toBeGreaterThanOrEqual(0)
  return css.slice(start, css.indexOf('}', start))
}

const RouterLink = defineComponent({
  props: { to: { type: String, required: true } },
  setup(props, { slots }) {
    return () => h('a', { href: props.to }, slots.default?.())
  },
})

afterEach(() => {
  document.body.innerHTML = ''
})

describe('sideNavHeading superheading link hit layer', () => {
  it('grows upward to at most 24px and lets the later heading row own the shared edge', () => {
    const link = rule('.astryx-side-nav-heading__super.astryx-side-nav-heading__link::before {')
    expect(link).toContain('position: absolute')
    expect(link).toContain('inset-block-end: 0')
    expect(link).toContain('block-size: max(100%, 24px)')
    expect(link).toContain('inline-size: max(100%, 24px)')
    expect(link).not.toContain('inset-block-start')
    expect(rule('.astryx-side-nav-heading__row {')).toContain('position: relative')
    // 命中层不画轮廓，也不改变文字盒子的布局。
    expect(link).not.toContain('outline')
    expect(link).not.toContain('margin')
  })

  it('uses the hit-layer class on custom route links without taking keyboard focus away', async () => {
    const wrapper = mount(SideNavHeading, {
      attachTo: document.body,
      props: {
        as: RouterLink,
        heading: 'Product',
        headingHref: '/product',
        superheading: 'Suite',
        superheadingHref: '/suite',
      },
    })
    const suite = wrapper.get('a[href="/suite"]')
    expect(suite.classes()).toEqual(expect.arrayContaining([
      'astryx-side-nav-heading__super',
      'astryx-side-nav-heading__link',
    ]))
    expect(wrapper.get('a[href="/product"]').classes()).toContain('astryx-side-nav-heading__title')
    ;(suite.element as HTMLElement).focus()
    expect(document.activeElement).toBe(suite.element)
    await suite.trigger('keydown', { key: 'Tab' })
    expect(suite.element.tagName).toBe('A')
    wrapper.unmount()
  })
})
