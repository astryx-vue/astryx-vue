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

describe('bottom sheet small viewport budgets and drag suppression', () => {
  it('uses svh for named height budgets instead of dvh', () => {
    expect(ruleFor('.astryx-bottom-sheet[data-height=\'hug\']')).toContain('92svh')
    expect(ruleFor('.astryx-bottom-sheet[data-height=\'capped\'],')).toContain('62svh')
    expect(ruleFor('.astryx-bottom-sheet__positioner--inline .astryx-bottom-sheet[data-height=\'hug\']')).toContain('92svh')
    expect(ruleFor('.astryx-bottom-sheet__positioner--inline .astryx-bottom-sheet[data-height=\'capped\'],')).toContain('62svh')
    expect(css).not.toContain('62dvh')
    expect(css).not.toContain('92dvh')
  })

  it('defines a hidden 100svh small viewport probe', () => {
    const rule = ruleFor('.astryx-bottom-sheet__small-viewport-probe')
    expect(rule).toContain('block-size: 100svh')
    expect(rule).toContain('visibility: hidden')
    expect(rule).toContain('pointer-events: none')
  })

  it('suppresses only transition-property while dragging or reconciling', () => {
    const rule = ruleFor('.astryx-bottom-sheet[data-dragging],')
    expect(rule).toContain('transition-property: none')
    expect(rule).not.toMatch(/\btransition:\s*none/)
  })
})
