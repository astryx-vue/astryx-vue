/**
 * Neutral's chart and inverted colors, from upstream v0.7.29
 * neutralTheme.ts and neutralPaletteRefs.generated.ts.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { parseCustomProperties } from '../../apps/docs/components/theme-tokens/parseTokens'
import { contrastRatio, parseColor, relativeLuminance } from '../core/src/Theme/contrast.js'

type Stops = [light: string, dark: string]

const CATEGORICAL: Record<string, Stops> = {
  blue: ['#1e81f0', '#5aa0f8'],
  orange: ['#d97000', '#eb9352'],
  purple: ['#9f3cb5', '#b870c9'],
  green: ['#4a984c', '#85bb85'],
  pink: ['#e25796', '#fd92bd'],
  cyan: ['#00859d', '#35a0b7'],
  red: ['#ed5753', '#ee736c'],
  teal: ['#009986', '#4fb1a0'],
  brown: ['#9e5500', '#c67e35'],
  indigo: ['#7b80fa', '#a8b2ff'],
}

/** Each row is one sequential family, from step 1 (lightest) to 5 (darkest). */
const RAMPS: Record<string, Stops[]> = {
  blue: [
    ['#d0e5ff', '#d0e5ff'],
    ['#88bcff', '#88bcff'],
    ['#348ffd', '#4a92eb'],
    ['#0067ce', '#346bb1'],
    ['#00458c', '#2b486c'],
  ],
  shamrock: [
    ['#cbeeca', '#ceecce'],
    ['#90ca90', '#97c897'],
    ['#59a55b', '#65a266'],
    ['#2f7d33', '#497849'],
    ['#0b5615', '#344e34'],
  ],
  orange: [
    ['#ffdac2', '#ffdac2'],
    ['#ff9e55', '#f7a266'],
    ['#d97000', '#d1762b'],
    ['#a54f00', '#9b5627'],
    ['#733100', '#603d2a'],
  ],
  pink: [
    ['#ffd5e4', '#ffd5e4'],
    ['#ff90bd', '#fd92bd'],
    ['#e25796', '#d76395'],
    ['#b52970', '#a1476e'],
    ['#83004b', '#663449'],
  ],
  purple: [
    ['#f7d5ff', '#f7d5ff'],
    ['#e496f6', '#de9ced'],
    ['#bb5fd1', '#b870c9'],
    ['#9130a7', '#895196'],
    ['#6b187c', '#58395f'],
  ],
  red: [
    ['#ffd8d4', '#ffd8d4'],
    ['#ff9890', '#ff9890'],
    ['#ed5753', '#e1645e'],
    ['#c0262c', '#a84743'],
    ['#8a0011', '#6b3431'],
  ],
  teal: [
    ['#c1eee4', '#c6ece3'],
    ['#74ccbb', '#81c9bb'],
    ['#01a894', '#39a593'],
    ['#007c6d', '#2d796c'],
    ['#005348', '#2f4e48'],
  ],
  yellow: [
    ['#ffe193', '#fae19e'],
    ['#e2b623', '#d7b554'],
    ['#b18c00', '#b18c00'],
    ['#836700', '#80681f'],
    ['#584400', '#524521'],
  ],
  gray: [
    ['#e2e2e2', '#e2e2e2'],
    ['#b9b9b9', '#b9b9b9'],
    ['#919191', '#919191'],
    ['#6a6a6a', '#6a6a6a'],
    ['#474747', '#474747'],
  ],
}

const EXPECTED = new Map<string, Stops>([
  ...Object.entries(CATEGORICAL).map(([name, stops]) => [`--astryx-color-data-categorical-${name}`, stops]),
  ['--astryx-color-data-neutral', ['#848484', '#9e9e9e']],
  ...Object.entries(RAMPS).flatMap(([family, steps]) =>
    steps.map((stops, index) => [`--astryx-color-data-${family}-${index + 1}`, stops])),
])

function declarations(file: string): Map<string, string> {
  const css = readFileSync(join(process.cwd(), 'packages/themes/neutral', file), 'utf8')
  return new Map(parseCustomProperties(css).map(property => [property.name, property.value]))
}

function stops(base: Map<string, string>, name: string): Stops {
  const value = base.get(name) ?? ''
  const match = /^light-dark\(([^,]+), ([^)]+)\)$/.exec(value)
  return match ? [match[1]!, match[2]!] : [value, value]
}

function color(value: string) {
  const parsed = parseColor(value)
  if (parsed === null)
    throw new Error(`not a color: ${value}`)
  return parsed
}

describe('neutral chart colors', () => {
  it('declares exactly the 56 upstream tokens in the Neutral scope', () => {
    const source = readFileSync(join(process.cwd(), 'packages/themes/neutral/data.css'), 'utf8')
    const actual = declarations('data.css')
    expect(source).toContain('[data-astryx-theme=\'neutral\']')
    expect(actual.size).toBe(56)
    expect([...actual.keys()].sort()).toEqual([...EXPECTED.keys()].sort())
    for (const [name, [light, dark]] of EXPECTED)
      expect(actual.get(name), name).toBe(`light-dark(${light}, ${dark})`)
  })

  it('re-declares every scheme-dependent chart token for media surfaces', () => {
    const generated = declarations('media-scheme.css')
    for (const [name, [light, dark]] of EXPECTED) {
      if (light !== dark)
        expect(generated.get(name), name).toBe(`light-dark(${light}, ${dark})`)
    }
  })

  it.each(['light', 'dark'] as const)('keeps categorical colors distinct and readable in %s mode', (mode) => {
    const index = mode === 'light' ? 0 : 1
    const base = declarations('base.css')
    const card = color(base.get('--astryx-color-background-card')!.match(/light-dark\(([^,]+), ([^)]+)\)/)![index + 1]!)
    const categorical = Object.values(CATEGORICAL).map(stops => stops[index])
    expect(new Set(categorical).size).toBe(categorical.length)
    for (const value of categorical)
      expect(contrastRatio(color(value), card), value).toBeGreaterThanOrEqual(3)
  })

  it.each(['light', 'dark'] as const)('keeps every %s sequential ramp in light-to-dark order', (mode) => {
    const index = mode === 'light' ? 0 : 1
    for (const [family, steps] of Object.entries(RAMPS)) {
      const luminance = steps.map(stops => relativeLuminance(color(stops[index])))
      for (let step = 1; step < luminance.length; step += 1)
        expect(luminance[step], `${family}-${step + 1}`).toBeLessThan(luminance[step - 1]!)
    }
  })
})

describe('neutral inverted backgrounds', () => {
  it.each(['light', 'dark'] as const)('keeps inverted foregrounds readable in %s mode', (mode) => {
    const index = mode === 'light' ? 0 : 1
    const base = declarations('base.css')
    const inverse = stops(base, '--astryx-color-background-inverted')[index]
    const foreground = stops(base, mode === 'light' ? '--astryx-color-on-dark' : '--astryx-color-on-light')[index]
    expect(inverse).toBe(mode === 'light' ? '#1b1b1b' : '#ffffff')
    expect(contrastRatio(color(foreground), color(inverse))).toBeGreaterThanOrEqual(4.5)

    const error = stops(base, '--astryx-color-background-error-inverted')[index]
    expect(error).toBe(mode === 'light' ? '#af1320' : '#be4e49')
    expect(contrastRatio(color('#ffffff'), color(error))).toBeGreaterThanOrEqual(4.5)
  })
})
