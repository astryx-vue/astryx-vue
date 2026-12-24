import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const calendarCss = readFileSync(resolve(__dirname, 'neutral/calendar.css'), 'utf8')

describe('neutral calendar and date-range preset cues', () => {
  it('uses secondary text for enabled out-of-range unselected calendar days', () => {
    expect(calendarCss).toContain('.astryx-calendar-cell:not(.is-disabled, [aria-disabled=\'true\'], :disabled, .is-in-range, .is-selected)')
    expect(calendarCss).toContain('color: var(--astryx-color-text-secondary);')
  })

  it('guards hover emphasis with @media (hover: hover) and keeps disabled dates excluded', () => {
    expect(calendarCss).toContain('@media (hover: hover)')
    const outsideHover = calendarCss.replace(/@media \(hover: hover\) \{[\s\S]*?\n {2}\}/g, '')
    expect(outsideHover).not.toContain(':hover')
    expect(calendarCss).toContain('.astryx-calendar-cell:hover:not(.is-disabled, [aria-disabled=\'true\'], :disabled, .is-selected)')
    expect(calendarCss).toContain('color: var(--astryx-color-text-primary);')
    expect(calendarCss).toContain('font-weight: var(--astryx-font-weight-semibold);')
  })

  it('uses text-shadow emphasis on date-range presets without changing layout width', () => {
    expect(calendarCss).toContain('.astryx-date-range-preset')
    expect(calendarCss).toContain('font-weight: var(--astryx-font-weight-normal);')
    expect(calendarCss).toContain('text-shadow: -0.017em 0 currentColor, 0.017em 0 currentColor;')
    expect(calendarCss).toContain('.astryx-date-range-preset[aria-current=\'true\']:not(:disabled, [aria-disabled=\'true\'])')
  })

  it('does not use !important', () => {
    expect(calendarCss).not.toContain('!important')
  })
})
