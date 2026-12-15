// @vitest-environment node
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

// happy-dom 不算 :focus-visible 的样式，这里读样式源码。
const css = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '../../styles/tab-list.css'), 'utf8')
  .replace(/\/\*[\s\S]*?\*\//g, '')

function rule(selector: string): string {
  const at = css.indexOf(`${selector} {`)
  expect(at, selector).toBeGreaterThan(-1)
  return css.slice(at, css.indexOf('}', at))
}

describe('tab 焦点环', () => {
  it('每个标签（含 TabMenu 触发器）的焦点环画在标签里面，和选中下划线留 1px，不读主题的环偏移', () => {
    const ring = rule('.astryx-tab:focus-visible,\n  .astryx-tab-menu:focus-visible')
    expect(ring).toContain('outline: var(--astryx-focus-outline-width, 2px) var(--astryx-focus-outline-style, solid) var(--astryx-focus-outline-color,')
    expect(ring).toContain('outline-offset: calc(0px - var(--astryx-focus-outline-width, 2px) - 2px);')
    expect(ring).not.toContain('--astryx-focus-outline-offset')
  })

  it('滚动条只为条里非标签控件的焦点环留出血边', () => {
    expect(rule('.astryx-tab-list__strip--scroll:has(:focus-visible:not([data-tab-value], [data-tab-menu]))')).toContain('--_tab-strip-bleed: 4px;')
    expect(css).not.toContain('.astryx-tab-list__strip--scroll:has(:focus-visible) {')
  })
})
