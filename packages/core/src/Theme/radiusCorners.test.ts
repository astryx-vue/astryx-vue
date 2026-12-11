import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { defineTheme } from './defineTheme.js'
import { radiusCorners } from './radiusCorners.js'

const styles = resolve(dirname(fileURLToPath(import.meta.url)), '../../styles')
const read = (file: string): string => readFileSync(resolve(styles, file), 'utf8')

function themeCss(target: string, base: Record<string, string>): string {
  return defineTheme({ name: 'corners', components: { [target]: { base } } }).css ?? ''
}

describe('radiusCorners', () => {
  it('spreads one to four radii over the corners, top-left first and clockwise', () => {
    expect(radiusCorners('8px')).toEqual(['8px', '8px', '8px', '8px'])
    expect(radiusCorners('8px 16px')).toEqual(['8px', '16px', '8px', '16px'])
    expect(radiusCorners('1px 2px 3px')).toEqual(['1px', '2px', '3px', '2px'])
    expect(radiusCorners('1px 2px 3px 4px')).toEqual(['1px', '2px', '3px', '4px'])
  })

  it('keeps both radii of an elliptical corner and one length inside parentheses', () => {
    expect(radiusCorners('8px / 4px')).toEqual(['8px 4px', '8px 4px', '8px 4px', '8px 4px'])
    expect(radiusCorners('calc(1rem / 2)')).toEqual(['calc(1rem / 2)', 'calc(1rem / 2)', 'calc(1rem / 2)', 'calc(1rem / 2)'])
    expect(radiusCorners('1px 2px 3px 4px 5px')).toBeNull()
  })
})

describe('themed container corners', () => {
  it('writes each corner of a Card or Dialog radius to the container corner variables', () => {
    for (const target of ['card', 'dialog']) {
      const css = themeCss(target, { borderRadius: '4px 24px 8px 2px' })
      expect(css).toContain('--_container-radius-top-left: 4px;')
      expect(css).toContain('--_container-radius-top-right: 24px;')
      expect(css).toContain('--_container-radius-bottom-right: 8px;')
      expect(css).toContain('--_container-radius-bottom-left: 2px;')
      // The shorthand clears the logical corners, so the physical ones are read.
      expect(css).toContain('--_container-radius-start-start: initial;')
    }
  })

  it('writes a corner longhand to its own corner variable', () => {
    const css = themeCss('card', { borderRadius: '12px', borderStartEndRadius: '30px' })
    expect(css).toContain('--_container-radius-top-right: 12px;')
    expect(css).toContain('--_container-radius-start-end: 30px;')
    expect(css).not.toContain('--_container-radius-start-end: initial;')
  })

  it('leaves menus outside the container corner geometry', () => {
    for (const target of ['dropdown-menu', 'context-menu'])
      expect(themeCss(target, { borderRadius: '4px 24px' })).not.toContain('--_container-radius')
  })

  it('has each host clear the inherited corner variables and hand each corner out in both directions', () => {
    for (const [file, host, reader] of [
      ['card.css', '.astryx-card', '.astryx-card'],
      ['dialog.css', '.astryx-dialog', '.astryx-dialog__inner'],
    ] as const) {
      const css = read(file)
      const escape = (selector: string): string => selector.replace(/\./g, '\\.')
      expect(css).toMatch(new RegExp(`${escape(host)} \\{[^}]*--_container-radius-top-left: initial;[^}]*--_container-radius-end-end: initial;`))
      expect(css).toMatch(new RegExp(`${escape(reader)} \\{[^}]*--_container-corner-start-end: var\\(--_container-radius-start-end, var\\(--_container-radius-top-right, var\\(--_container-radius\\)\\)\\);`))
      expect(css).toMatch(new RegExp(`${escape(reader)}:dir\\(rtl\\) \\{[^}]*--_container-corner-start-end: var\\(--_container-radius-start-end, var\\(--_container-radius-top-left, var\\(--_container-radius\\)\\)\\);`))
    }
  })
})

describe('pointer menu row radius', () => {
  // One length gives the menu's radius less its padding. More than one value
  // makes the subtraction invalid, so the row draws square. A corner longhand
  // on its own writes no menu radius, so the rows keep the default.
  it.each([
    ['dropdown-menu.css', '.astryx-dropdown-menu .astryx-item.astryx-dropdown-menu-item', '--_dropdown-menu'],
    ['context-menu.css', '.astryx-context-menu-item', '--_context-menu'],
  ])('%s insets each row from one menu radius', (file, selector, prefix) => {
    const css = read(file)
    const start = css.indexOf(`${selector} {`)
    expect(start).toBeGreaterThan(-1)
    const body = css.slice(start, css.indexOf('}', start))
    expect(body).toContain(`border-radius: max(0px, calc(var(${prefix}-radius, 0.75rem) - var(${prefix}-padding, 4px)));`)
  })

  it('writes a themed menu radius only to the menu variable, and a lone corner longhand to none', () => {
    expect(themeCss('dropdown-menu', { borderRadius: '16px' })).toContain('--_dropdown-menu-radius: 16px;')
    expect(themeCss('context-menu', { borderRadius: '16px' })).toContain('--_context-menu-radius: 16px;')
    expect(themeCss('dropdown-menu', { borderStartStartRadius: '16px' })).not.toContain('--_dropdown-menu-radius')
  })
})
