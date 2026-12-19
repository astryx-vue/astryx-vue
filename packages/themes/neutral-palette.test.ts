/**
 * Neutral theme palette parity with upstream v0.7.29.
 *
 * Expected values come from upstream `packages/themes/neutral/src/neutralTheme.ts`
 * and the palette stops in `neutralPaletteRefs.generated.ts`, not from our own
 * stylesheets. Component values are read after following the `var()` chain, so a
 * component that points at a semantic token is compared by its final color.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { parseCustomProperties } from '../../apps/docs/components/theme-tokens/parseTokens'
import { compositeOver, contrastRatio, parseColor } from '../core/src/Theme/contrast.js'

const root = process.cwd()

function read(themeFile: string): string {
  return readFileSync(join(root, 'packages/themes/neutral', themeFile), 'utf8')
}

/** Root declarations only: `@layer astryx.overrides` blocks scope per element. */
function rootDeclarations(): Map<string, string> {
  const files = [
    'base.css',
    'local-tokens.css',
    'badge.css',
    'banner.css',
    'button.css',
    'card.css',
    'code.css',
    'data.css',
    'heading.css',
    'progress-bar.css',
    'segmented-control.css',
    'section.css',
    'status-dot.css',
    'switch.css',
    'text.css',
  ]
  const declared = new Map<string, string>()
  for (const file of files) {
    const css = read(file).replace(/@layer astryx\.overrides \{[\s\S]*?\n\}\n/g, '')
    for (const property of parseCustomProperties(css))
      declared.set(property.name, property.value)
  }
  return declared
}

const declared = rootDeclarations()

function resolve(value: string): string {
  let current = value
  for (let round = 0; round < 10; round += 1) {
    const match = /var\(\s*(--astryx-[a-z0-9-]+)\s*\)/.exec(current)
    if (!match)
      return current
    const target = declared.get(match[1] ?? '')
    if (target === undefined)
      return current
    current = current.replace(match[0], target)
  }
  return current
}

/** Both stops of a token, with the var() chain followed and light-dark() split. */
function stops(name: string): [string, string] {
  const value = resolve(declared.get(name) ?? '')
  const open = 'light-dark('.length
  if (!value.startsWith('light-dark(') || !value.endsWith(')'))
    return [value, value]
  const body = value.slice(open, -1)
  // Split on the top-level comma; stops never nest light-dark().
  const comma = body.indexOf(',')
  if (comma < 0)
    return [value, value]
  return [body.slice(0, comma).trim(), body.slice(comma + 1).trim()]
}

function lightDark(light: string, dark: string): [string, string] {
  return [light, dark]
}

describe('neutral palette', () => {
  it('maps semantic colors to the reviewed palette stops', () => {
    const expected: Record<string, [string, string]> = {
      '--astryx-color-accent': lightDark('#1b1b1b', '#f1f1f1'),
      '--astryx-color-text-primary': lightDark('#000000', '#ffffff'),
      '--astryx-color-text-secondary': lightDark('#474747', '#a8a8a8'),
      '--astryx-color-text-accent': lightDark('#1b1b1b', '#f1f1f1'),
      '--astryx-color-icon-secondary': lightDark('#6a6a6a', '#9e9e9e'),
      '--astryx-color-border': lightDark('#00000014', '#ffffff1a'),
      '--astryx-color-success': lightDark('#198100', '#64af4c'),
      '--astryx-color-error': lightDark('#c9303a', '#ff705d'),
      '--astryx-color-warning': lightDark('#ffce2f', '#ffce2f'),
      '--astryx-color-background-gray': lightDark('#e2e2e2', '#303030'),
      '--astryx-color-text-blue': lightDark('#003978', '#a1caff'),
      '--astryx-color-accent-muted': lightDark('#0000000e', '#ffffff0c'),
      '--astryx-color-border-control': lightDark('#d4d4d4', '#525252'),
      '--astryx-color-background-inverted': lightDark('#1b1b1b', '#ffffff'),
      '--astryx-color-background-error-inverted': lightDark('#af1320', '#be4e49'),
      '--astryx-color-track': lightDark('#c6c6c6', '#5e5e5e'),
    }
    for (const [name, want] of Object.entries(expected))
      expect(stops(name), name).toEqual(want)
  })

  it('keeps radius and shadow tokens on the upstream values', () => {
    expect(declared.get('--astryx-radius-none')).toBe('0px')
    expect(declared.get('--astryx-shadow-inset-selected')).toBe('inset 0px 0px 0px 2px #0074e280')
    expect(declared.get('--astryx-shadow-inset-error')).toBe('inset 0px 0px 0px 2px #de47454d')
  })
})

describe('neutral selected fill', () => {
  it('composites the translucent accent-muted fill over each page mode', () => {
    const cases = [
      { fill: '#0000000e', backdrop: '#ffffff', foreground: '#000000', rgb: 241 },
      { fill: '#ffffff0c', backdrop: '#1b1b1b', foreground: '#ffffff', rgb: 38 },
    ]
    for (const { fill, backdrop, foreground, rgb } of cases) {
      const flattened = compositeOver(parseColor(fill)!, parseColor(backdrop)!)
      expect(flattened.r).toBeCloseTo(rgb, 0)
      expect(flattened.g).toBeCloseTo(rgb, 0)
      expect(flattened.b).toBeCloseTo(rgb, 0)
      expect(flattened.a).toBe(1)
      expect(contrastRatio(parseColor(foreground)!, flattened)).toBeGreaterThan(4.5)
    }
  })
})

describe('neutral theme-local status tokens', () => {
  it('keeps only the deprecated status-fill-accent local token, as upstream does', () => {
    expect(stops('--astryx-theme-neutral-color-status-fill-accent')).toEqual(lightDark('#0074e2', '#6d9cfe'))
    for (const name of ['success', 'warning', 'error'])
      expect(declared.has(`--astryx-theme-neutral-color-status-fill-${name}`), name).toBe(false)
  })

  it('resolves the badge status fills through the portable status roles', () => {
    expect(stops('--astryx-badge-info-background')).toEqual(lightDark('#0074e2', '#6d9cfe'))
    expect(stops('--astryx-badge-success-background')).toEqual(lightDark('#198100', '#64af4c'))
    expect(stops('--astryx-badge-warning-background')).toEqual(lightDark('#ffce2f', '#ffce2f'))
    expect(stops('--astryx-badge-error-background')).toEqual(lightDark('#c9303a', '#ff705d'))
    expect(stops('--astryx-badge-error-foreground')).toEqual(lightDark('#ffffff', '#111111'))
    expect(stops('--astryx-badge-warning-foreground')).toEqual(lightDark('#111111', '#111111'))
  })
})

describe('neutral syntax palette', () => {
  it('keeps punctuation and comment on the upstream neutral stop', () => {
    const code = read('code.css')
    expect(code).toContain('--astryx-code-syntax-punctuation: light-dark(#525252, #b9b9b9);')
    expect(code).toContain('--astryx-code-syntax-comment: light-dark(#525252, #b9b9b9);')
    expect(code).toContain('--astryx-code-syntax-keyword: light-dark(#6b187c, #efa8ff);')
    expect(code).toContain('--astryx-code-block-background: light-dark(#ffffff, #111111);')
  })
})

describe('neutral touch type pin', () => {
  it('floors body to 16px below the lg breakpoint and keeps display-1 sized', () => {
    const css = read('mobile-type.css')
    expect(css).toContain('@media (width < 1024px) and (pointer: coarse)')
    expect(css).toContain('calc(1rem * var(--_dynamic-type-body, 1))')
    expect(css).toContain('calc(1.1875rem * var(--_dynamic-type-title3, 1))')
    expect(css).not.toContain('--astryx-font-size-5xl')
    expect(declared.get('--astryx-font-size-5xl')).toBe('2.625rem')
  })

  it('stays out of the root declarations so desktop sizes are untouched', () => {
    expect(declared.get('--astryx-font-size-base')).toBe('0.875rem')
    expect(declared.get('--astryx-text-heading-3-weight')).toBe('var(--astryx-font-weight-bold)')
  })
})
