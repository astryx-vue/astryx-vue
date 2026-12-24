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

  it('cross-fades a toast in place and collapses its row after the fade', () => {
    const row = ruleFor('toast.css', ':where([data-astryx-reduced-motion]) .astryx-toast-viewport__row {')
    expect(row).toContain('transition-duration: 0.01ms')
    const rowExit = ruleFor('toast.css', ':where([data-astryx-reduced-motion]) .astryx-toast-viewport__row--exiting {')
    expect(rowExit).toContain('transition-delay: var(--_astryx-reduced-motion-fade-duration, 200ms)')
    const toast = ruleFor('toast.css', ':where([data-astryx-reduced-motion]) .astryx-toast {')
    expect(toast).toContain('transition-property: opacity;')
    expect(toast).toContain('transition-duration: var(--_astryx-reduced-motion-fade-duration, 200ms);')
  })

  it('turns a collapsible\'s chevron at once', () => {
    expect(ruleFor('collapsible.css', ':where([data-astryx-reduced-motion]) .astryx-collapsible-chevron')).toContain('transition: none')
  })

  it('turns a banner\'s chevron at once', () => {
    expect(ruleFor('banner.css', ':where([data-astryx-reduced-motion]) .astryx-banner-chevron')).toContain('transition: none')
  })

  it('lands a progress bar\'s fill at once and pulses an indeterminate bar in place', () => {
    expect(ruleFor('progress-bar.css', ':where([data-astryx-reduced-motion]) .astryx-progress-bar-fill {')).toContain('transition: none')
    const pulse = ruleFor('progress-bar.css', ':where([data-astryx-reduced-motion]) .astryx-progress-bar[data-indeterminate=\'true\'] .astryx-progress-bar-fill,')
    expect(pulse).toContain('animation-name: astryx-progress-bar-pulse')
    expect(pulse).toContain('transform: none')
  })

  it('fills a stepper\'s connectors at once', () => {
    const rule = ruleFor('stepper.css', ':where([data-astryx-reduced-motion]) button.astryx-step-control,')
    expect(rule).toContain('.astryx-step-connector::before')
    expect(rule).toContain('transition-duration: 0s')
    expect(rule).toContain('transition-delay: 0s')
  })

  it('shows, colors and moves a resize grip at once', () => {
    expect(ruleFor('resize-handle.css', ':where([data-astryx-reduced-motion]) .astryx-resize-handle-pill')).toContain('transition-duration: 0s')
  })

  it('does not scale a pressed button, by mouse or by touch', () => {
    const rule = ruleFor('button.css', ':where([data-astryx-reduced-motion]) .astryx-button:not(:disabled):not([aria-disabled=\'true\']):is(:active, [data-astryx-press=\'on\'])')
    expect(rule).toContain('transform: none')
  })

  it('does not scale a pressed selector trigger, by mouse or by touch', () => {
    const rule = ruleFor('selector-press.css', ':where([data-astryx-reduced-motion]) .astryx-selector-press[data-trigger-press=\'rest\']:is(:active, [data-astryx-press=\'on\'])')
    expect(rule).toContain('transform: none')
  })

  it('fades a mega menu panel in and out without its rise', () => {
    for (const end of ['enter-from', 'leave-to'])
      expect(ruleFor('top-nav.css', `:where([data-astryx-reduced-motion]) .astryx-top-nav-mega-${end}`)).toContain('transform: none')
    expect(ruleFor('top-nav.css', ':where([data-astryx-reduced-motion]) .astryx-top-nav-mega-enter-active')).toContain('transition-property: opacity;')
  })

  it('collapses the shared keyframes\' distance, scale and opacity, and their duration', () => {
    expect(ruleFor('motion.css', '  [data-astryx-reduced-motion] {')).toContain('--astryx-motion-offset: 0px')
    expect(ruleFor('motion.css', ':where([data-astryx-reduced-motion]) :is(')).toContain('animation-duration: 0.01ms')
  })
})
