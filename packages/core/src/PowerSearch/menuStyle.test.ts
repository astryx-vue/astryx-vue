import { describe, expect, it } from 'vitest'
import { menuStyleWithWidth } from './menuStyle.js'

describe('menuStyleWithWidth', () => {
  it('leaves the style alone without a menuWidth', () => {
    const base = { minWidth: '320px' }
    expect(menuStyleWithWidth(base, undefined)).toBe(base)
  })

  it('sets the width and keeps the anchor-width floor, so the menu is never narrower than the input', () => {
    const style = menuStyleWithWidth({ minWidth: '320px' }, 200) as Record<string, string>
    expect(style.width).toContain('200px')
    expect(style.minWidth).toBe('320px')
    expect(style.maxWidth).toBeUndefined()
  })
})
