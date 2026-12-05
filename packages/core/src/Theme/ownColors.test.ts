/**
 * @file ownColors.test.ts
 * @input defineTheme with and without Core color tokens, Theme nested under a
 *   theme with a syntax palette, and useSyntaxTheme
 * @output Checks that a theme that sets Core color tokens (at its root or in
 *   an adaptation rule) declares Core's own color values on its wrapper in the
 *   lowest layer, that one that sets none keeps the colors around it, and that
 *   an outer syntax palette stops at a color-setting nested theme
 * @position Companion to ownColors.ts and themeCss.ts
 */

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'
import { githubDark } from '../Code/syntaxTheme.js'
import { useSyntaxTheme } from '../Code/useSyntaxTheme.js'
import { defineTheme } from './defineTheme.js'
import Theme from './Theme.vue'

const RESET = '@layer astryx.reset'

/** The reset layer's block, or '' when the sheet has none. */
function resetBlock(css: string | undefined): string {
  const sheet = css ?? ''
  const start = sheet.indexOf(RESET)
  return start === -1 ? '' : sheet.slice(start, sheet.indexOf('@layer astryx.overrides'))
}

describe('a theme that sets Core color tokens', () => {
  it('declares Core\'s own color values on its wrapper, under its own tokens', () => {
    const theme = defineTheme({ name: 'own-colors-accent', tokens: { '--color-accent': '#aa0000' } })
    const reset = resetBlock(theme.css)
    expect(reset).toContain('@scope ([data-astryx-theme="own-colors-accent"])')
    expect(reset).toContain(':scope.astryx-theme {')
    expect(reset).toMatch(/--astryx-color-text-primary: light-dark\(/)
    expect(reset).toContain('--astryx-color-icon-info: var(--astryx-color-text-info)')
    // The theme's own value stays in the later layer.
    expect(theme.css?.indexOf('--astryx-color-accent: #aa0000')).toBeGreaterThan(theme.css?.indexOf(RESET) ?? Infinity)
  })

  it('counts a color an adaptation rule writes', () => {
    const theme = defineTheme({
      name: 'own-colors-adapted',
      adaptations: { rules: [{ when: { width: { below: 'sm' } }, value: { tokens: { '--color-accent': '#aa0000' } } }] },
    })
    expect(resetBlock(theme.css)).toMatch(/--astryx-color-accent: light-dark\(/)
  })

  it('lets code fall back to Core\'s syntax colors without a palette of its own', () => {
    const plain = defineTheme({ name: 'own-colors-plain-code', tokens: { '--color-accent': '#aa0000' } })
    expect(resetBlock(plain.css)).toContain('--astryx-code-syntax-keyword: initial')
    const coded = defineTheme({ name: 'own-colors-coded', tokens: { '--color-accent': '#aa0000' }, syntax: githubDark })
    expect(resetBlock(coded.css)).not.toContain('--astryx-code-syntax-keyword')
  })

  it('declares nothing for a theme that sets no color token', () => {
    const theme = defineTheme({ name: 'own-colors-none', components: { button: { base: { padding: '2px' } } } })
    expect(theme.css).not.toContain(RESET)
  })
})

describe('an outer syntax palette under a nested Theme', () => {
  const outer = defineTheme({ name: 'own-colors-outer', syntax: githubDark })
  const Reader = defineComponent({
    setup() {
      const syntax = useSyntaxTheme()
      return () => h('span', { 'data-syntax': syntax?.name.value ?? 'none' })
    },
  })

  function syntaxUnder(inner: ReturnType<typeof defineTheme>): string | undefined {
    const wrapper = mount({ render: () => h(Theme, { theme: outer }, () => h(Theme, { theme: inner }, () => h(Reader))) })
    const name = wrapper.find('span').attributes('data-syntax')
    wrapper.unmount()
    return name
  }

  it('stops at a theme that sets Core color tokens', () => {
    expect(syntaxUnder(defineTheme({ name: 'own-colors-inner', tokens: { '--color-accent': '#aa0000' } }))).not.toBe(githubDark.name)
  })

  it('reaches a theme that sets no color token', () => {
    expect(syntaxUnder(defineTheme({ name: 'own-colors-inner-plain', components: { button: { base: { padding: '2px' } } } }))).toBe(githubDark.name)
  })
})
