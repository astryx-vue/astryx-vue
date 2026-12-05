// @vitest-environment node
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const css = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '../../styles/pagination.css'), 'utf8')

describe('pagination dots 焦点与禁用外观', () => {
  it('aria-disabled 保留禁用外观，键盘焦点使用统一焦点环', () => {
    expect(css).toContain('.astryx-pagination-dot[aria-disabled=\'true\']')
    const focusRule = /\.astryx-pagination-dot:focus-visible\s*\{([^}]*)\}/.exec(css)?.[1] ?? ''
    expect(focusRule).toContain('--astryx-focus-outline-width')
    expect(focusRule).toContain('outline-offset')
  })
})

describe('pagination dots 换页渐变', () => {
  it('圆点的底色渐变，减少动效时（系统设置或主题）不渐变', () => {
    const dot = /\.astryx-pagination-dot \{([^}]*)\}/.exec(css)?.[1] ?? ''
    expect(dot).toContain('position: relative')
    expect(dot).toContain('transition: background-color var(--astryx-duration-fast')
    const media = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'))
    expect(/\.astryx-pagination-dot \{([^}]*)\}/.exec(media)?.[1]).toContain('transition-duration: 0s')
    expect(/:where\(\[data-astryx-reduced-motion\]\) \.astryx-pagination-dot \{([^}]*)\}/.exec(css)?.[1]).toContain('transition-duration: 0s')
  })
})
