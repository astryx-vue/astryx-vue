// 媒体表面重新声明配色 token 的生成规则（scripts/sync-exports/render-media-scheme.mjs）。
import { describe, expect, it } from 'vitest'
import { collectTheme } from '../scripts/sync-exports/media-scheme/collect.mjs'
import { planSurfaceTokens } from '../scripts/sync-exports/media-scheme/plan.mjs'
import { references, replaceReferences, switchesWithScheme } from '../scripts/sync-exports/media-scheme/values.mjs'
import { renderThemeMediaScheme, surfaceSelectors } from '../scripts/sync-exports/render-media-scheme.mjs'

const SURFACE = {
  file: 'media-theme.css',
  css: `@layer astryx.components {
  [data-astryx-media='dark'] { color-scheme: dark; --astryx-color-accent: #fff; --astryx-color-text-primary: #fff; }
}`,
}

function plan(themeCss: string, { surface = SURFACE.css, shared = '' } = {}) {
  const collected = collectTheme({
    name: 'demo',
    sources: [
      { file: 'data.css', css: shared, own: false },
      { file: 'demo/base.css', css: themeCss, own: true },
    ],
    surfaceSources: [{ file: SURFACE.file, css: surface }],
  })
  return { collected, ...planSurfaceTokens(collected) }
}

const tokens = (body: string, layer = 'astryx.tokens') => `@layer ${layer} {\n  [data-astryx-theme='demo'] {\n${body}\n  }\n}`

describe('values', () => {
  it('counts light-dark() only when its two stops differ', () => {
    expect(switchesWithScheme('light-dark(#fff, #000)')).toBe(true)
    expect(switchesWithScheme('LIGHT-DARK(#fff,#000)')).toBe(true)
    expect(switchesWithScheme('light-dark(#0171E3, #0171e3)')).toBe(false)
    expect(switchesWithScheme('color-mix(in srgb, light-dark(#fff, #000) 50%, red)')).toBe(true)
    expect(switchesWithScheme('#fff')).toBe(false)
  })

  it('reads references in fallbacks and replaces whole calls', () => {
    expect([...references('var(--a, var(--b, light-dark(#fff, #000)))')]).toEqual(['--a', '--b'])
    const replaced = replaceReferences('0 0 var(--a) var(--b, var(--a))', name => (name === '--a' ? '#123' : undefined))
    expect(replaced).toBe('0 0 #123 var(--b, #123)')
  })
})

describe('planSurfaceTokens', () => {
  it('re-declares tokens that depend on the scheme directly or through another theme token', () => {
    const { redeclared } = plan(tokens(`
    --astryx-color-border: light-dark(#ddd, #333);
    --astryx-card-border: var(--astryx-color-border);
    --astryx-color-on-dark: #fff;
    --astryx-badge-foreground: var(--astryx-color-on-dark);
    --astryx-color-data-blue: light-dark(#0171E3, #0171E3);`))
    expect([...redeclared]).toEqual([
      ['--astryx-color-border', 'light-dark(#ddd, #333)'],
      ['--astryx-card-border', 'var(--astryx-color-border)'],
    ])
  })

  it('skips the tokens the surface declares itself and writes their theme value where another token refers to them', () => {
    const { redeclared } = plan(tokens(`
    --astryx-color-accent: light-dark(#1b1b1b, #f1f1f1);
    --astryx-link-foreground: var(--astryx-color-accent);
    --astryx-button-shadow: 0 0 0 1px var(--astryx-color-accent, red);`))
    expect([...redeclared]).toEqual([
      ['--astryx-link-foreground', 'light-dark(#1b1b1b, #f1f1f1)'],
      ['--astryx-button-shadow', '0 0 0 1px light-dark(#1b1b1b, #f1f1f1)'],
    ])
  })

  it('does not count scheme dependence that only comes from a token the theme leaves to core', () => {
    const { redeclared } = plan(tokens('    --astryx-dialog-background: var(--astryx-color-background-popover);'))
    expect(redeclared.size).toBe(0)
  })

  it('leaves a token alone when it refers to a surface token the theme does not declare', () => {
    const { redeclared, skipped } = plan(tokens(`
    --astryx-color-border: light-dark(#ddd, #333);
    --astryx-heading-rule: var(--astryx-color-text-primary) var(--astryx-color-border);`))
    expect([...redeclared.keys()]).toEqual(['--astryx-color-border'])
    expect([...skipped]).toEqual([['--astryx-heading-rule', '--astryx-color-text-primary']])
  })

  it('takes the value from the highest layer, then the last declaration', () => {
    const { redeclared } = plan(`${tokens('    --astryx-color-border: light-dark(#ddd, #333);', 'astryx.overrides')}
${tokens('    --astryx-color-border: light-dark(#eee, #222);')}
${tokens('    --astryx-color-border: light-dark(#ccc, #444);', 'astryx.overrides')}`)
    expect(redeclared.get('--astryx-color-border')).toBe('light-dark(#ccc, #444)')
  })

  it('reads shared :root tokens and surface tokens a theme file declares', () => {
    const { redeclared, collected } = plan(`${tokens('    --astryx-color-text-accent: light-dark(#111, #eee);')}
@layer astryx.overrides {
  [data-astryx-theme='demo'] [data-astryx-media='dark'] { --astryx-color-text-accent: var(--astryx-color-accent); }
}`, { shared: '@layer astryx.tokens { :root { --astryx-color-data-gray: light-dark(#ccc, #333); } }' })
    expect([...redeclared.keys()]).toEqual(['--astryx-color-data-gray'])
    expect(collected.anchors).toEqual(['[data-astryx-theme=\'demo\']'])
  })

  it('refuses a token that a conditional rule changes, since the surface could not follow it', () => {
    const conditional = `${tokens('    --astryx-color-border: light-dark(#ddd, #333);')}
@layer astryx.tokens {
  @media (pointer: coarse) {
    [data-astryx-theme='demo'] { --astryx-color-border: light-dark(#ccc, #444); }
  }
}`
    expect(() => plan(conditional)).toThrow(/--astryx-color-border 在条件块里被改写/)
  })
})

describe('rendered stylesheet', () => {
  it('scopes each anchor to surfaces with no other theme in between', () => {
    expect(surfaceSelectors('neutral', [':root', '[data-astryx-theme=\'neutral\']'])).toEqual([
      ':where(:root) [data-astryx-media=\'dark\']:not(:where([data-astryx-theme]:not([data-astryx-theme=\'neutral\']) *))',
      ':where(:root) [data-astryx-media=\'light\']:not(:where([data-astryx-theme]:not([data-astryx-theme=\'neutral\']) *))',
      '[data-astryx-theme=\'neutral\'] [data-astryx-media=\'dark\']:not(:where([data-astryx-theme=\'neutral\'] [data-astryx-theme]:not([data-astryx-theme=\'neutral\']) *))',
      '[data-astryx-theme=\'neutral\'] [data-astryx-media=\'light\']:not(:where([data-astryx-theme=\'neutral\'] [data-astryx-theme]:not([data-astryx-theme=\'neutral\']) *))',
    ])
  })

  it('writes one rule in the tokens layer', () => {
    const css = renderThemeMediaScheme({
      name: 'demo',
      sources: [{ file: 'demo/base.css', css: tokens('    --astryx-color-border: light-dark(#ddd, #333);'), own: true }],
      surfaceSources: [SURFACE],
    })
    expect(css).toContain('@layer astryx.tokens {\n  [data-astryx-theme=\'demo\'] [data-astryx-media=\'dark\']')
    expect(css).toContain('    --astryx-color-border: light-dark(#ddd, #333);\n  }\n}\n')
  })
})
