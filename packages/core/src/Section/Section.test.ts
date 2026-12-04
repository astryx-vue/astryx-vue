import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Section from './Section.vue'

describe('section', () => {
  it('escapes the parent padding and paints the surface variant', () => {
    const wrapper = mount(Section, {
      slots: { default: 'Account' },
    })

    expect(wrapper.classes()).toContain('astryx-section')
    const inner = wrapper.get('.astryx-section__inner')
    expect(inner.attributes('data-variant')).toBe('section')
    expect(inner.text()).toBe('Account')
    expect(wrapper.element.style.marginInlineStart).toBe('')
  })

  it('applies a muted wash, explicit padding, and dividers', () => {
    const wrapper = mount(Section, {
      props: { variant: 'muted', padding: 6, dividers: ['bottom', 'start'] },
      slots: { default: 'Price' },
    })

    const inner = wrapper.get('.astryx-section__inner')
    expect(inner.attributes('data-variant')).toBe('muted')
    expect(inner.attributes('data-divider-bottom')).toBe('true')
    expect(inner.attributes('data-divider-start')).toBe('true')
    expect(inner.attributes('data-divider-top')).toBeUndefined()
    const innerElement = inner.element as HTMLElement
    expect(innerElement.style.getPropertyValue('--_section-inline-start')).toContain('--astryx-spacing-6')
    expect(innerElement.style.getPropertyValue('--_section-block-end')).toContain('--astryx-spacing-6')
  })

  it('lets one edge override the shared padding', () => {
    const wrapper = mount(Section, {
      props: { padding: 5, paddingInlineStart: 1 },
    })

    const inner = wrapper.get('.astryx-section__inner').element as HTMLElement
    expect(inner.style.getPropertyValue('--_section-inline-start')).toContain('--astryx-spacing-1')
    expect(inner.style.getPropertyValue('--_section-inline-end')).toContain('--astryx-spacing-5')
    expect(inner.style.getPropertyValue('--_section-block-start')).toContain('--astryx-spacing-5')
  })

  it('treats numeric sizes as pixels', () => {
    const wrapper = mount(Section, {
      props: { width: 320, minHeight: 80, maxWidth: '40rem' },
    })

    expect(wrapper.element.style.width).toBe('320px')
    expect(wrapper.element.style.minHeight).toBe('80px')
    expect(wrapper.element.style.maxWidth).toBe('40rem')
  })

  it('fills a minHeight the wrapper reaches with the painted container, and only then', () => {
    const filled = mount(Section, { props: { minHeight: 240, dividers: ['bottom'], variant: 'muted' } })
    expect(filled.classes()).toContain('astryx-section--fills-min-height')
    expect(filled.attributes('style')).toContain('min-height: 240px')
    const plain = mount(Section, { props: { height: 240 } })
    expect(plain.classes()).not.toContain('astryx-section--fills-min-height')

    const css = readFileSync(resolve(process.cwd(), 'packages/core/styles/section.css'), 'utf8')
    expect(css).toMatch(/\.astryx-section--fills-min-height \{[^}]*display: flex;[^}]*flex-direction: column;/)
    expect(css).toMatch(/\.astryx-section--fills-min-height > \.astryx-section__inner \{[^}]*flex-grow: 1;[^}]*min-height: 0;/)
  })

  it('passes an explicit padding down to nested Sections, which stops at a layout root and an overlay', () => {
    const outer = mount(Section, { props: { padding: 8 }, slots: { default: () => 'Body' } })
    expect(outer.get('.astryx-section__inner').attributes('style')).toContain('--_section-inline-start')
    const section = readFileSync(resolve(process.cwd(), 'packages/core/styles/section.css'), 'utf8')
    const edges = ['inline-start', 'inline-end', 'block-start', 'block-end']
    for (const edge of edges)
      expect(section).toContain(`padding-${edge}: var(--_section-${edge}, var(--_section-pad))`)
    for (const file of ['app-shell.css', 'layer.css']) {
      const css = readFileSync(resolve(process.cwd(), `packages/core/styles/${file}`), 'utf8')
      for (const edge of edges)
        expect(css, file).toContain(`--_section-${edge}: initial;`)
    }
  })
})
