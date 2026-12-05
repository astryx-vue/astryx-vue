/**
 * A form control's edge (a field shell, a checkbox or radio box) is often the
 * only cue to where the control is, so every theme's
 * `--astryx-color-border-control` reaches 3:1 (WCAG 1.4.11) against its
 * surface, page body and card, in each mode the theme draws, and the theme's
 * fields and checkboxes draw it.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { contrastRatio, parseColor } from '../core/src/Theme/contrast.js'

const THEMES = ['neutral', 'butter', 'chocolate', 'gothic', 'matcha', 'stone', 'y2k'] as const
const PAGES = ['--astryx-color-background-surface', '--astryx-color-background-body', '--astryx-color-background-card'] as const

function read(theme: string, file: string): string {
  return readFileSync(join(process.cwd(), 'packages/themes', theme, file), 'utf8')
}

/** The light and dark stops of a token in a theme's base; a single value draws in both. */
function stops(css: string, token: string): [string, string] {
  const match = new RegExp(`${token}:\\s*([^;]+);`).exec(css)
  if (match === null)
    throw new Error(`${token} is not declared`)
  const value = match[1]!.trim()
  if (!value.startsWith('light-dark(') || !value.endsWith(')'))
    return [value, value]
  const [light = '', dark = ''] = value.slice('light-dark('.length, -1).split(',')
  return [light.trim(), dark.trim()]
}

describe('the form-control edge', () => {
  for (const theme of THEMES) {
    const base = read(theme, 'base.css')
    for (const [index, mode] of (['light', 'dark'] as const).entries()) {
      for (const page of PAGES) {
        it(`${theme} reaches 3:1 in ${mode} against ${page}`, () => {
          const edge = parseColor(stops(base, '--astryx-color-border-control')[index]!)
          const behind = parseColor(stops(base, page)[index]!)
          if (edge === null || behind === null)
            throw new Error(`${theme} colors must parse`)
          expect(contrastRatio(edge, behind)).toBeGreaterThanOrEqual(3)
        })
      }
    }

    it(`${theme} draws it on fields and checkboxes`, () => {
      expect(read(theme, 'input.css')).toContain('--astryx-input-border: var(--astryx-color-border-control)')
      expect(read(theme, 'checkbox.css')).toContain('--astryx-checkbox-border: var(--astryx-color-border-control)')
    })
  }
})
