// @vitest-environment node
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const css = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '../../styles/switch.css'), 'utf8')

describe('switch under a theme that reduces motion for everyone', () => {
  it('lands the thumb and the track colour at once, as the system setting does', () => {
    const start = css.indexOf(':where([data-astryx-reduced-motion]) .astryx-switch-track,')
    expect(start).toBeGreaterThanOrEqual(0)
    const rule = css.slice(start, css.indexOf('}', start))
    expect(rule).toContain(':where([data-astryx-reduced-motion]) .astryx-switch-thumb')
    expect(rule).toContain('transition: none')
  })

  it('stops the busy spinner', () => {
    const start = css.indexOf(':where([data-astryx-reduced-motion]) .astryx-switch-spinner')
    expect(css.slice(start, css.indexOf('}', start))).toContain('animation: none')
  })
})
