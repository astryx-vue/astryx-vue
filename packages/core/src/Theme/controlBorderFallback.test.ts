import { describe, expect, it } from 'vitest'
import { defineTheme } from './defineTheme.js'

const DERIVED = '--astryx-color-border-control: var(--astryx-color-border);'
const SELF_BORDER = 'color-mix(in srgb, var(--color-border-control) 50%, transparent)'

describe('the control edge follows the theme border', () => {
  it('derives the control edge from a border the theme sets', () => {
    const theme = defineTheme({
      name: 'border-only',
      tokens: { '--color-border': ['#D0D4D9', '#3A3D42'] },
    })
    expect(theme.tokens['--astryx-color-border-control']).toBe('var(--astryx-color-border)')
    expect(theme.derivedTokens).toContain('--astryx-color-border-control')
    expect(theme.css).toContain(DERIVED)
  })

  it('keeps a control edge the theme sets, with or without a border', () => {
    const controlOnly = defineTheme({
      name: 'control-only',
      tokens: { '--color-border-control': '#111111' },
    })
    expect(controlOnly.tokens['--astryx-color-border-control']).toBe('#111111')
    expect(controlOnly.css).not.toContain(DERIVED)
    expect(controlOnly.css).toContain('--astryx-color-border-control: #111111;')

    const both = defineTheme({
      name: 'both-borders',
      tokens: {
        '--color-border': '#D0D4D9',
        '--color-border-control': '#111111',
      },
    })
    expect(both.tokens['--astryx-color-border-control']).toBe('#111111')
    expect(both.css).not.toContain(DERIVED)
  })

  it('leaves Core control edge alone when the theme sets neither', () => {
    const theme = defineTheme({ name: 'neither-border' })
    expect(theme.tokens['--astryx-color-border-control']).toBeUndefined()
    expect(theme.css ?? '').not.toContain('--astryx-color-border-control')
  })

  it('keeps a control edge inherited through extends', () => {
    const base = defineTheme({
      name: 'control-base',
      tokens: { '--color-border-control': '#222222' },
    })
    const child = defineTheme({
      name: 'control-child',
      extends: base,
      tokens: { '--color-border': '#D0D4D9' },
    })
    expect(child.tokens['--astryx-color-border-control']).toBe('#222222')
    expect(child.css).not.toContain(DERIVED)
  })

  it('lets an authored border replace a color seed control edge', () => {
    const seeded = defineTheme({
      name: 'seed-border',
      color: { accent: '#0064E0' },
      tokens: { '--color-border': '#D0D4D9' },
    })
    expect(seeded.generatedControlEdge).toBeUndefined()
    expect(seeded.tokens['--astryx-color-border-control']).toBe('var(--astryx-color-border)')
    expect(seeded.css).toContain(DERIVED)

    const seedOnly = defineTheme({
      name: 'seed-only',
      color: { accent: '#0064E0' },
    })
    expect(seedOnly.generatedControlEdge).toBe(true)
    expect(seedOnly.tokens['--astryx-color-border-control']).toMatch(/^light-dark\(/)
    expect(seedOnly.css).not.toContain(DERIVED)
  })

  it('lets a child extending a seed theme replace the seed control edge with its border', () => {
    const seed = defineTheme({
      name: 'seed-parent',
      color: { accent: '#0064E0' },
    })
    const child = defineTheme({
      name: 'seed-child',
      extends: seed,
      tokens: { '--color-border': '#888888' },
    })
    expect(child.tokens['--astryx-color-border-control']).toBe('var(--astryx-color-border)')
    expect(child.generatedControlEdge).toBeUndefined()
    expect(child.css).toContain(DERIVED)
  })

  it('keeps an explicit base edge when a child adds a color seed and a border', () => {
    const base = defineTheme({
      name: 'authored-edge-base',
      tokens: { '--color-border-control': '#222222' },
    })
    const child = defineTheme({
      name: 'authored-edge-child',
      extends: base,
      color: { accent: '#0064E0' },
      tokens: { '--color-border': '#D0D4D9' },
    })
    expect(child.tokens['--astryx-color-border-control']).toBe('#222222')
    expect(child.css).not.toContain(DERIVED)
  })

  it('skips derivation when --color-border directly or transitively reaches --color-border-control', () => {
    const direct = defineTheme({
      name: 'cycle-direct',
      tokens: { '--color-border': SELF_BORDER },
    })
    expect(direct.tokens['--astryx-color-border-control']).toBeUndefined()
    expect(direct.css ?? '').not.toContain(DERIVED)

    const seededCycle = defineTheme({
      name: 'cycle-seeded',
      color: { accent: '#0064E0' },
      tokens: { '--color-border': SELF_BORDER },
    })
    expect(seededCycle.generatedControlEdge).toBe(true)
    expect(seededCycle.tokens['--astryx-color-border-control']).toMatch(/^light-dark\(/)
    expect(seededCycle.css).not.toContain(DERIVED)

    const transitive = defineTheme({
      name: 'cycle-transitive',
      localTokens: { '--brand-edge': 'var(--color-border-control)' },
      tokens: { '--color-border': 'var(--brand-edge)' },
    })
    expect(transitive.tokens['--astryx-color-border-control']).toBeUndefined()
    expect(transitive.css ?? '').not.toContain(DERIVED)
  })

  it('derives inside an adaptation rule that sets --color-border or a token it reads', () => {
    const ruleOnly = defineTheme({
      name: 'border-rule-only',
      adaptations: {
        rules: [
          {
            when: { contrast: 'more' },
            value: { tokens: { '--color-border': '#6A6F75' } },
          },
        ],
      },
    })
    const [beforeRule, rule = ''] = (ruleOnly.css ?? '').split('@media (prefers-contrast: more)')
    expect(beforeRule).not.toContain(DERIVED)
    expect(rule).toContain(DERIVED)

    const viaLocal = defineTheme({
      name: 'border-rule-local',
      localTokens: { '--my-line': '#cccccc' },
      tokens: { '--color-border': 'var(--my-line)' },
      adaptations: {
        rules: [
          {
            when: { contrast: 'more' },
            value: { localTokens: { '--my-line': '#444444' } },
          },
        ],
      },
    })
    const [, localRule = ''] = (viaLocal.css ?? '').split('@media (prefers-contrast: more)')
    expect(localRule).toContain(DERIVED)
  })

  it('writes the resolved root border or inherit when an adaptation rule would create a cycle', () => {
    const withRoot = defineTheme({
      name: 'rule-cycle-root',
      localTokens: { '--line': '#666666' },
      tokens: { '--color-border': 'var(--line)' },
      adaptations: {
        rules: [
          {
            when: { contrast: 'more' },
            value: { tokens: { '--color-border': SELF_BORDER } },
          },
        ],
      },
    })
    const [, rule = ''] = (withRoot.css ?? '').split('@media (prefers-contrast: more)')
    expect(rule).toContain('--astryx-color-border-control: #666666;')
    expect(rule).not.toContain(DERIVED)

    const noRoot = defineTheme({
      name: 'rule-cycle-no-root',
      adaptations: {
        rules: [
          {
            when: { contrast: 'more' },
            value: { tokens: { '--color-border': SELF_BORDER } },
          },
        ],
      },
    })
    const [, noRootRule = ''] = (noRoot.css ?? '').split('@media (prefers-contrast: more)')
    expect(noRootRule).toContain('--astryx-color-border-control: inherit;')
    expect(noRootRule).not.toContain(DERIVED)
  })

  it('derives inside onDark/onLight surfaces when the root does not pin an authored control edge', () => {
    const media = defineTheme({
      name: 'border-on-dark',
      onDark: { tokens: { '--color-border': '#55595F' } },
    })
    expect(media.onDark['--astryx-color-border-control']).toBe('var(--astryx-color-border)')
    expect(media.onLight['--astryx-color-border-control']).toBeUndefined()
    expect(media.css ?? '').not.toContain(DERIVED)

    const onSeed = defineTheme({
      name: 'border-on-dark-seed',
      color: { accent: '#0064E0' },
      onDark: { tokens: { '--color-border': '#55595F' } },
    })
    expect(onSeed.onDark['--astryx-color-border-control']).toBe('var(--astryx-color-border)')

    const pinned = defineTheme({
      name: 'border-on-dark-pinned',
      tokens: { '--color-border-control': '#111111' },
      onDark: { tokens: { '--color-border': '#55595F' } },
    })
    expect(pinned.onDark['--astryx-color-border-control']).toBeUndefined()

    const rootDerived = defineTheme({
      name: 'border-on-dark-derived',
      tokens: { '--color-border': '#d0d4d9' },
      onDark: { tokens: { '--color-border': '#55595F' } },
    })
    expect(rootDerived.onDark['--astryx-color-border-control']).toBe('var(--astryx-color-border)')
  })

  it('supports :where(...) nested selector keys in componentStyles', () => {
    const theme = defineTheme({
      name: 'where-key',
      components: {
        item: {
          selected: {
            ':where(:not(.astryx-checkbox-list-item, .astryx-radio-list-item))': {
              fontWeight: 'var(--font-weight-semibold)',
            },
          },
        },
      },
    })
    expect(theme.css).toContain(
      '.astryx-item[data-selected="selected"]:where(:not(.astryx-checkbox-list-item, .astryx-radio-list-item))',
    )
    expect(theme.css).toContain('font-weight: var(--astryx-font-weight-semibold);')
  })
})
