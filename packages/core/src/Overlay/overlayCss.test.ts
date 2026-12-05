import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const css = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '../../styles/overlay.css'), 'utf8')

function ruleFor(selector: string): string {
  const start = css.indexOf(selector)
  expect(start, `overlay.css has ${selector}`).toBeGreaterThanOrEqual(0)
  return css.slice(start, css.indexOf('}', start))
}

describe('overlay scrim reveal', () => {
  it('hides a hover or focus overlay with opacity and a clip, so Tab still reaches its actions', () => {
    const rest = ruleFor(`.astryx-overlay-scrim[data-visibility='hover'],\n  .astryx-overlay-scrim[data-visibility='focus'] {`)
    expect(rest).toContain('opacity: 0')
    expect(rest).toContain('clip-path: inset(50%)')
    expect(rest).not.toContain('visibility: hidden')
    // On hide the clip waits for the fade.
    expect(rest).toContain('transition-delay: 0s, 0s, 0s, var(--astryx-duration-fast-max, 165ms)')
  })

  it('lifts the clip at once on focus within, and one frame into a hover reveal', () => {
    const focus = ruleFor(`.astryx-overlay-scope:focus-within .astryx-overlay-scrim[data-visibility='focus'] {`)
    expect(focus).toContain('clip-path: none')
    expect(focus).toContain('transition-delay: 0s;')
    expect(focus).not.toContain('visibility: visible')
    const hover = ruleFor(`.astryx-overlay-scope:hover .astryx-overlay-scrim[data-visibility='hover'] {`)
    expect(hover).toContain('clip-path: none')
    expect(hover).toContain('transition-delay: 0s, 0s, 0s, 1ms')
  })

  it('shows and hides at once under a theme that reduces motion for everyone', () => {
    const rule = ruleFor(':where([data-astryx-reduced-motion]) .astryx-overlay-scrim,')
    expect(rule).toContain('transition-duration: 0s')
    expect(rule).toContain('transition-delay: 0s')
  })
})
