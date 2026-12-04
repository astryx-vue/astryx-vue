import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const styles = resolve(dirname(fileURLToPath(import.meta.url)), '../../styles')

function ruleFor(file: string, selector: string): string {
  const css = readFileSync(resolve(styles, file), 'utf8')
  const start = css.indexOf(selector)
  expect(start, `${file} has ${selector}`).toBeGreaterThanOrEqual(0)
  return css.slice(start, css.indexOf('}', start))
}

describe('a theme that reduces motion for everyone', () => {
  it('shows a dialog at once', () => {
    expect(ruleFor('dialog.css', ':where([data-astryx-reduced-motion]) .astryx-dialog[open]')).toContain('animation: none')
  })

  it('lands a drawer\'s slide and its scrim at once, and the transition still ends', () => {
    const rule = ruleFor('drawer.css', ':where([data-astryx-reduced-motion]) .astryx-drawer,')
    expect(rule).toContain('.astryx-drawer--scrim::backdrop')
    expect(rule).toContain('transition-duration: 0.01s')
  })

  it('lands a toast\'s slide and its row at once', () => {
    const rule = ruleFor('toast.css', ':where([data-astryx-reduced-motion]) .astryx-toast-viewport__row,')
    expect(rule).toContain('.astryx-toast {')
    expect(rule).toContain('transition-duration: 0.01ms')
  })

  it('turns a collapsible\'s chevron at once', () => {
    expect(ruleFor('collapsible.css', ':where([data-astryx-reduced-motion]) .astryx-collapsible-chevron')).toContain('transition: none')
  })

  it('shows, colors and moves a resize grip at once', () => {
    expect(ruleFor('resize-handle.css', ':where([data-astryx-reduced-motion]) .astryx-resize-handle-pill')).toContain('transition-duration: 0s')
  })

  it('collapses the shared keyframes\' distance, scale and opacity, and their duration', () => {
    expect(ruleFor('motion.css', '  [data-astryx-reduced-motion] {')).toContain('--astryx-motion-offset: 0px')
    expect(ruleFor('motion.css', ':where([data-astryx-reduced-motion]) :is(')).toContain('animation-duration: 0.01ms')
  })
})
