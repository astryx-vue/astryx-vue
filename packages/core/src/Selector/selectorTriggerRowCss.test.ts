// @vitest-environment node
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const multi = readFileSync('packages/core/styles/multi-selector.css', 'utf8')
const single = readFileSync('packages/core/styles/selector.css', 'utf8')
const complex = readFileSync('packages/core/styles/complex-selector.css', 'utf8')

function rule(css: string, selector: string): string {
  const start = css.indexOf(`${selector} {`)
  expect(start, selector).toBeGreaterThanOrEqual(0)
  return css.slice(start, css.indexOf('}', start))
}

describe('MultiSelector 触发器行', () => {
  it('高度是尺寸 token，一行文字加边框更高时随之长高，行高与 Selector 同样封顶', () => {
    const control = rule(multi, '  .astryx-multi-selector-control')
    expect(control).toContain('--_multi-selector-size: var(--astryx-size-element-md, 32px);')
    expect(control).toContain('--_multi-selector-line: max(min(var(--astryx-spacing-5, 20px), max(var(--_multi-selector-size) - 2 * var(--astryx-border-width, 1px), 1.5em)), 20px, 1rem);')
    expect(control).toContain('height: max(var(--_multi-selector-size), var(--_multi-selector-line) + 2 * var(--astryx-border-width, 1px));')
    expect(control).toContain('line-height: var(--_multi-selector-line);')
    expect(control).not.toMatch(/height: var\(--astryx-input-height/)
    expect(rule(multi, '  .astryx-multi-selector.size-sm .astryx-multi-selector-control')).toContain('--astryx-size-element-sm')
    expect(rule(multi, '  .astryx-multi-selector.size-lg .astryx-multi-selector-control')).toContain('--astryx-size-element-lg')
  })

  it('ghost、secondary 和 InputGroup 里行高不封顶，组里不加上下内边距', () => {
    expect(rule(multi, '  .astryx-multi-selector-control:is(.is-ghost, [data-variant=\'secondary\'])')).toContain('line-height: max(var(--astryx-spacing-5, 20px), 20px, 1rem);')
    const grouped = rule(multi, '  .astryx-input-group .astryx-multi-selector-control')
    expect(grouped).toContain('padding-block: 0;')
    expect(grouped).toContain('line-height: max(var(--astryx-spacing-5, 20px), 20px, 1rem);')
    expect(rule(single, '  .astryx-selector-field:is(.is-ghost, [data-variant=\'secondary\'])')).toContain('line-height: max(var(--astryx-spacing-5, 20px), 20px, 1rem);')
  })
})

describe('主题减少动效时选择器箭头直接落位', () => {
  it('三种选择器的箭头在主题标记下没有过渡', () => {
    expect(rule(single, '  :where([data-astryx-reduced-motion]) .astryx-selector-icon')).toContain('transition: none;')
    expect(rule(multi, '  :where([data-astryx-reduced-motion]) .astryx-multi-selector-chevron')).toContain('transition: none;')
    expect(rule(complex, '  :where([data-astryx-reduced-motion]) .astryx-complex-selector-chevron')).toContain('transition: none;')
  })
})
