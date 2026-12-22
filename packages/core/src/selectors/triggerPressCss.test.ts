// @vitest-environment node
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const press = readFileSync('packages/core/styles/selector-press.css', 'utf8')

function ruleFor(css: string, selector: string): string {
  const start = css.indexOf(selector)
  expect(start, selector).toBeGreaterThanOrEqual(0)
  return css.slice(start, css.indexOf('}', start))
}

describe('选择器控件框的按压样式', () => {
  it('鼠标按下（非粗指针的 :active）时画按压色并缩到 0.98', () => {
    const media = press.slice(press.indexOf('@media not all and (pointer: coarse)'))
    const rule = ruleFor(media, '.astryx-selector-press[data-trigger-press=\'rest\']:active {')
    expect(rule).toContain('--astryx-color-overlay-pressed')
    expect(rule).toContain('transform: scale(var(--_astryx-press-scale, 0.98))')
  })

  it('手指按下由按压模型画：on 时缩放，按住和淡出都画按压色', () => {
    expect(ruleFor(press, '.astryx-selector-press[data-trigger-press=\'rest\'][data-astryx-press=\'on\'] {')).toContain('transform: scale(var(--_astryx-press-scale, 0.98))')
    expect(ruleFor(press, '.astryx-selector-press[data-trigger-press=\'rest\'][data-astryx-press] {')).toContain('background-image: var(--_press-paint-image)')
  })

  it('缩放按主题的 fast 时长和标准缓动过渡，列表开着时缩放不过渡', () => {
    const rule = ruleFor(press, '.astryx-selector-press[data-trigger-press] {')
    expect(rule).toContain('--_astryx-press-scale: initial')
    expect(rule).toMatch(/transition-property:[^;]*transform/)
    expect(rule).toContain('transition-duration: var(--astryx-duration-fast, 125ms)')
    expect(rule).toContain('transition-timing-function: var(--astryx-ease-standard')
    expect(ruleFor(press, '.astryx-selector-press[data-trigger-press=\'open\'] {')).not.toMatch(/transition-property:[^;]*transform/)
  })

  it('缩放只挂在能按的状态上，列表开着、禁用、只读都不缩', () => {
    const scaled = [...press.matchAll(/([^{}]+)\{[^{}]*transform: scale\(/g)].map(match => match[1].trim())
    expect(scaled.length).toBeGreaterThan(0)
    for (const selector of scaled)
      expect(selector).toContain('[data-trigger-press=\'rest\']')
  })

  it('减少动态效果时缩放直接到位且按下不缩放，保留按压背景色', () => {
    const start = press.indexOf('@media (prefers-reduced-motion: reduce)')
    const media = press.slice(start, press.indexOf(':where([data-astryx-reduced-motion])', start))
    expect(ruleFor(media, '.astryx-selector-press[data-trigger-press] {')).toContain('transition-duration: 0s')
    const pressed = ruleFor(media, '.astryx-selector-press[data-trigger-press=\'rest\']:is(:active, [data-astryx-press=\'on\']) {')
    expect(pressed).toContain('transform: none')
    expect(pressed).not.toContain('background')
  })

  it.each([
    ['selector.css', '.astryx-selector-field.is-ghost:hover:not(.is-disabled, .is-readonly, :active, [data-astryx-press]) {'],
    ['selector.css', '.astryx-selector-field[data-variant=\'secondary\']:hover:not(.is-disabled, .is-readonly, :active, [data-astryx-press]):not(:focus-within) {'],
    ['multi-selector.css', '.astryx-multi-selector-control.is-ghost:hover:not(.is-disabled, .is-readonly, :active, [data-astryx-press]) {'],
    ['multi-selector.css', '.astryx-multi-selector-control[data-variant=\'secondary\']:hover:not(.is-disabled, .is-readonly, :active, [data-astryx-press]):not(:focus-within) {'],
    ['complex-selector.css', '.astryx-complex-selector[data-variant=\'ghost\']:not(:disabled, [aria-disabled=\'true\'], :active, [data-astryx-press]):hover {'],
    ['complex-selector.css', '.astryx-complex-selector[data-variant=\'secondary\']:not(:disabled, [aria-disabled=\'true\'], :active, [data-astryx-press]):hover {'],
  ])('%s 按下时让出悬停色，按压色顶上：%s', (file, selector) => {
    expect(ruleFor(readFileSync(`packages/core/styles/${file}`, 'utf8'), selector)).toMatch(/background/)
  })
})
