import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const css = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '../../styles/bottom-sheet.css'), 'utf8')

function ruleFor(selector: string): string {
  const start = css.indexOf(selector)
  expect(start, `bottom-sheet.css has ${selector}`).toBeGreaterThanOrEqual(0)
  return css.slice(start, css.indexOf('}', start))
}

describe('bottom sheet under a theme that reduces motion for everyone', () => {
  it('lands the sheet and the stack\'s recede at once, and the transition still ends', () => {
    const rule = ruleFor(':where([data-astryx-reduced-motion]) .astryx-bottom-sheet,')
    expect(rule).toContain('.astryx-bottom-sheet-stack-motion')
    expect(rule).toContain('transition-duration: 0.01s')
  })

  it('lands the scrim at once unless a drag\'s close paces it', () => {
    expect(ruleFor(':where([data-astryx-reduced-motion]) .astryx-bottom-sheet-dialog--scrim::backdrop'))
      .toContain('transition-duration: var(--_sheet-scrim-duration, 0.01s)')
  })
})
