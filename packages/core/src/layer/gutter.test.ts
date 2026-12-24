import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { LAYER_BASE_GUTTER, resetLayerSafeArea, resolveLayerGutter, UNFOLDED_DUO_MEDIA_QUERY } from './gutter.js'

describe('layer gutter unfolded iPhone Duo safe area', () => {
  afterEach(() => {
    resetLayerSafeArea()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('zeros out top safe area inset when unfolded Duo media query matches', () => {
    vi.stubGlobal('matchMedia', vi.fn((query: string) => ({
      matches: query === UNFOLDED_DUO_MEDIA_QUERY,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    })))
    const nativeGetComputedStyle = window.getComputedStyle.bind(window)
    vi.spyOn(window, 'getComputedStyle').mockImplementation((el) => {
      const style = nativeGetComputedStyle(el)
      return new Proxy(style, {
        get(target, prop) {
          if (prop === 'paddingTop')
            return '59px'
          if (prop === 'paddingBottom')
            return '34px'
          return Reflect.get(target, prop)
        },
      })
    })

    const gutter = resolveLayerGutter()
    expect(gutter.blockStart).toBe(LAYER_BASE_GUTTER)
    expect(gutter.blockEnd).toBe(34)
  })

  it('scales env(safe-area-inset-top) with --_is-unfolded-duo in app-shell.css', () => {
    const css = readFileSync(resolve(import.meta.dirname, '../../styles/app-shell.css'), 'utf8')
    expect(css).toContain('--_is-unfolded-duo: 1;')
    expect(css).toContain('env(safe-area-inset-top, 0px) * (1 - var(--_is-unfolded-duo, 0))')
  })
})
