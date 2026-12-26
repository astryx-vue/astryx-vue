import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const css = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '../../styles/button.css'), 'utf8')

describe('button.css coarse pointer rules', () => {
  it('uses will-change: opacity instead of transform during coarse press', () => {
    expect(css).toContain('will-change: opacity;')
    expect(css).not.toContain('will-change: transform;')
  })

  it('disables text selection on non-link buttons under coarse-only pointers', () => {
    expect(css).toContain('@media (pointer: coarse) and (not (any-pointer: fine))')
    expect(css).toContain('.astryx-button:not(a)')
    expect(css).toContain('user-select: none;')
    expect(css).toContain('-webkit-user-select: none;')
  })
})
