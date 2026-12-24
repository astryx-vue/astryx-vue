/**
 * @file reducedMotionMark.test.ts
 * @input vitest (jsdom), reducedMotionMark.ts, reducedMotion.ts
 * @output Checks that `themeReducesMotion` reads the reduced-motion mark on an
 *   element, an ancestor, or `<html>`, and that `reducedMotionFade` counts the
 *   mark as the person's Reduce Motion setting
 * @position Testing; validates the owner module's reader and its use in
 *   reducedMotion.ts
 */

import { afterEach, describe, expect, it, vi } from 'vitest'
import { PRESS_FADE_REDUCED_MAX_MS, pressFadeMs } from '../composables/internal/pressFade'
import { reducedMotionFade } from './reducedMotion'
import { reducesMotion, themeReducesMotion } from './reducedMotionMark'
import { timing } from './uikit/timing'

const MARK = 'data-astryx-reduced-motion'

/** The person's settings: Reduce Motion off. */
function settings(coarse: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('pointer: coarse') ? coarse : false,
    media: query,
  }))
}

function inTheme(marked: boolean) {
  const theme = document.createElement('div')
  if (marked) {
    theme.setAttribute(MARK, '')
  }
  const element = document.createElement('span')
  theme.append(element)
  document.body.append(theme)
  return element
}

afterEach(() => {
  document.body.replaceChildren()
  document.documentElement.removeAttribute(MARK)
  vi.unstubAllGlobals()
})

describe('themeReducesMotion', () => {
  it('reads the mark on an ancestor', () => {
    expect(themeReducesMotion(inTheme(true))).toBe(true)
    expect(themeReducesMotion(inTheme(false))).toBe(false)
  })

  it('reads the mark on <html>, for a layer portaled outside the theme', () => {
    const layer = document.createElement('div')
    document.body.append(layer)
    expect(themeReducesMotion(layer)).toBe(false)
    document.documentElement.setAttribute(MARK, '')
    expect(themeReducesMotion(layer)).toBe(true)
  })

  it('is false without an element', () => {
    expect(themeReducesMotion(null)).toBe(false)
    expect(themeReducesMotion(undefined)).toBe(false)
  })
})

describe('reducedMotionFade under the mark', () => {
  it('counts the mark as the setting', () => {
    settings(true)
    expect(reducedMotionFade(inTheme(false))).toBeNull()
    expect(reducedMotionFade(inTheme(true))?.duration).toBe(
      timing.reducedMotionCrossFadeMs,
    )
  })

  it('fades on a fine pointer too', () => {
    settings(false)
    expect(reducedMotionFade(inTheme(true))).toEqual({
      duration: timing.reducedMotionCrossFadeMs,
      easing: 'cubic-bezier(0.42, 0, 0.58, 1)',
    })
  })
})

describe('reducesMotion', () => {
  it('is false with the setting off and no mark', () => {
    settings(false)
    expect(reducesMotion(inTheme(false))).toBe(false)
    expect(reducesMotion()).toBe(false)
  })

  it('counts the mark as the setting', () => {
    settings(false)
    expect(reducesMotion(inTheme(true))).toBe(true)
  })

  it('reads the setting without a mark or an element', () => {
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: query === '(prefers-reduced-motion: reduce)', media: query }))
    expect(reducesMotion(inTheme(false))).toBe(true)
    expect(reducesMotion()).toBe(true)
  })
})

describe('script readers under the mark', () => {
  it('caps a press release fade at 200 ms', () => {
    settings(false)
    const loose = inTheme(false)
    loose.style.setProperty('--astryx-duration-exit', '500ms')
    expect(pressFadeMs(loose)).toBe(500)
    const marked = inTheme(true)
    marked.style.setProperty('--astryx-duration-exit', '500ms')
    expect(pressFadeMs(marked)).toBe(PRESS_FADE_REDUCED_MAX_MS)
  })
})
