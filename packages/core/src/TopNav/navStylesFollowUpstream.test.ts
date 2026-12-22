// @vitest-environment node
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const STYLES = resolve(dirname(fileURLToPath(import.meta.url)), '../../styles')
const read = (name: string) => readFileSync(resolve(STYLES, name), 'utf8')

/** 选择器（原样出现、紧挨着 `{` 或下一个并列选择器）所在规则的声明块。 */
function ruleWith(css: string, selector: string): string {
  const start = css.indexOf(selector)
  expect(start, selector).toBeGreaterThanOrEqual(0)
  return css.slice(start, css.indexOf('}', start))
}

describe('导航里的箭头和抽屉在主题减少动效时直接落位', () => {
  it.each([
    ['side-nav.css', ':where([data-astryx-reduced-motion]) .astryx-side-nav-item__chevron', 'transition-duration: 0.01ms'],
    ['side-nav.css', ':where([data-astryx-reduced-motion]) .astryx-side-nav-collapse__chevron', 'transition-duration: 0.01ms'],
    ['tab-menu.css', ':where([data-astryx-reduced-motion]) .astryx-tab-menu-chevron', 'transition: none'],
    ['top-nav.css', ':where([data-astryx-reduced-motion]) .astryx-top-nav-menu__chevron', 'transition-duration: 0s'],
    ['mobile-nav.css', ':where([data-astryx-reduced-motion]) .astryx-mobile-nav__drawer', 'animation-duration: 0.01ms'],
  ])('%s: %s', (file, selector, declaration) => {
    expect(ruleWith(read(file), selector)).toContain(declaration)
  })

  it('top-nav 菜单箭头在系统减少动效时也不转', () => {
    const css = read('top-nav.css')
    const media = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'))
    expect(ruleWith(media, '.astryx-top-nav-menu__chevron')).toContain('transition-duration: 0s')
  })
})

describe('标题菜单项的键盘焦点', () => {
  it('画共用的焦点环，往里收一个环宽', () => {
    const rule = ruleWith(read('nav-menu.css'), '.astryx-nav-heading-menu-item:focus-visible')
    expect(rule).toContain('outline: var(--astryx-focus-outline-width, 2px)')
    expect(rule).toContain('outline-offset: calc(-1 * var(--astryx-focus-outline-width, 2px))')
  })
})

describe('navIcon 的形状', () => {
  it('在任何主题下都是圆的，不读圆角令牌', () => {
    const rule = ruleWith(read('nav-item.css'), '.astryx-nav-icon {')
    expect(rule).toContain('border-radius: 50%')
    expect(rule).not.toContain('--astryx-radius')
  })
})

describe('导航与分段控件字重对齐上游', () => {
  it('选中导航项用 semibold (600)', () => {
    expect(ruleWith(read('nav-item.css'), '.astryx-nav-item--selected {')).toContain('font-weight: var(--astryx-font-weight-semibold, 600)')
  })

  it('top-nav 未选中栏链接和菜单触发器用 regular (400)，选中态保持 600', () => {
    const css = read('top-nav.css')
    expect(ruleWith(css, '.astryx-top-nav-item:not(.astryx-top-nav-item--drawer) {')).toContain('font-weight: var(--astryx-font-weight-regular, 400)')
    expect(ruleWith(css, '.astryx-top-nav-menu__trigger {')).toContain('font-weight: var(--astryx-font-weight-regular, 400)')
    expect(ruleWith(css, '.astryx-top-nav-item.astryx-nav-item--selected {')).toContain('font-weight: var(--astryx-font-weight-semibold, 600)')
  })

  it('segmentedControl 未选中项用 regular (400)，选中态保持 600', () => {
    const css = read('segmented-control.css')
    expect(ruleWith(css, '.astryx-segmented-control-item {')).toContain('font-weight: var(--astryx-font-weight-regular, 400)')
    expect(ruleWith(css, '\n  .astryx-segmented-control-item[data-selected=\'true\'] {')).toContain('font-weight: var(--astryx-font-weight-semibold, 600)')
  })
})
