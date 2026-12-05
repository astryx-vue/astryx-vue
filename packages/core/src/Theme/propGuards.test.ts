/**
 * @file propGuards.test.ts
 * @input defineTheme with Text `type` and `size` rules at the root, in an
 *   adaptation rule and on a media surface
 * @output Checks that the `size` prop's guard keeps a theme's own size font
 *   size, color-mode blocks included, wherever the theme writes it, and that
 *   an adaptation's size font size holds on a surface that restyles a type
 * @position Companion to propGuards.ts and themeCss.ts
 */

import { describe, expect, it } from 'vitest'
import { defineTheme } from './defineTheme.js'

const CORE_SM = 'font-size: var(--astryx-text-sm-size'
const QUERY = '(width < 640px)'

/** The sheet after the last occurrence of `marker`. */
function after(css: string, marker: string): string {
  const index = css.lastIndexOf(marker)
  expect(index, `sheet has ${marker}`).toBeGreaterThanOrEqual(0)
  return css.slice(index + marker.length)
}

/** The body of the last rule whose selector list starts with `selector`. */
function lastRule(css: string, selector: string): string {
  const rest = after(css, `${selector}`)
  return rest.slice(0, rest.indexOf('}'))
}

describe('the Text size prop guard', () => {
  it('keeps a theme\'s own dark size font size after Core\'s token', () => {
    const theme = defineTheme({
      name: 'guard-dark-size',
      components: {
        text: {
          'type:body': { fontSize: '15px' },
          'size:sm': { '@dark': { fontSize: '13px' } },
        },
      },
    })
    const css = theme.css ?? ''
    expect(after(css, CORE_SM)).toContain('font-size: 13px')
  })

  it('keeps the root size in light under an adaptation that sets a size only in dark', () => {
    const theme = defineTheme({
      name: 'guard-adapted-dark-size',
      components: {
        text: {
          'type:body': { fontSize: '15px' },
          'size:sm': { fontSize: '9px' },
        },
      },
      adaptations: {
        rules: [{
          when: { width: { below: 'sm' } },
          value: { components: { text: { 'size:sm': { '@dark': { fontSize: '13px' } } } } },
        }],
      },
    })
    const css = theme.css ?? ''
    const tail = after(css, 'font-size: 9px')
    expect(tail).toContain('font-size: 13px')
    expect(tail).not.toContain(CORE_SM)
  })

  it('keeps an adaptation\'s size font size on a surface that restyles a type', () => {
    const theme = defineTheme({
      name: 'guard-adapted-surface',
      components: {
        text: {
          'type:body': { fontSize: '15px' },
          'size:sm': { fontSize: '9px' },
        },
      },
      onDark: { components: { text: { 'type:body': { fontSize: '16px' } } } },
      adaptations: {
        rules: [{
          when: { width: { below: 'sm' } },
          value: { components: { text: { 'size:sm': { fontSize: '11px' } } } },
        }],
      },
    })
    const css = theme.css ?? ''
    const onSurface = after(css, `@media ${QUERY}`)
    expect(lastRule(onSurface, '[data-astryx-media="dark"] .astryx-text[data-size="sm"]')).toContain('font-size: 11px')
  })

  it('keeps a surface\'s own size over the adaptation\'s', () => {
    const theme = defineTheme({
      name: 'guard-surface-own',
      components: { text: { 'type:body': { fontSize: '15px' } } },
      onDark: { components: { text: { 'type:body': { fontSize: '16px' }, 'size:sm': { fontSize: '12px' } } } },
      adaptations: {
        rules: [{
          when: { width: { below: 'sm' } },
          value: { components: { text: { 'size:sm': { fontSize: '11px' } } } },
        }],
      },
    })
    const css = theme.css ?? ''
    expect(after(css, '[data-astryx-media="dark"] .astryx-text[data-size="sm"]')).not.toContain('font-size: 11px')
  })

  it('carries an adaptation\'s dark size onto a dark surface, past a surface rule that sets only light', () => {
    const theme = defineTheme({
      name: 'guard-surface-other-mode',
      components: { text: { 'type:body': { fontSize: '15px' }, 'size:sm': { fontSize: '9px' } } },
      onDark: { components: { text: { 'type:body': { fontSize: '16px' }, 'size:sm': { '@light': { fontSize: '10px' } } } } },
      adaptations: {
        rules: [{
          when: { width: { below: 'sm' } },
          value: { components: { text: { 'size:sm': { '@dark': { fontSize: '13px' } } } } },
        }],
      },
    })
    const css = theme.css ?? ''
    const onSurface = after(css, `@media ${QUERY}`)
    expect(lastRule(onSurface, '[data-astryx-media="dark"] .astryx-text[data-size="sm"]')).toContain('font-size: 13px')
  })
})
