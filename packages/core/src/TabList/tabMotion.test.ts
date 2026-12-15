// @vitest-environment node
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

// happy-dom 不跑过渡，也不认 prefers-reduced-motion，这里读样式源码。
function read(name: string): string {
  return readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), `../../styles/${name}`), 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
}

const tabList = read('tab-list.css')
const tabMenu = read('tab-menu.css')

function rule(css: string, selector: string, from = 0): string {
  const at = css.indexOf(`${selector} {`, from)
  expect(at, selector).toBeGreaterThan(-1)
  return css.slice(at, css.indexOf('}', at))
}

/** The rules inside the first `@media (prefers-reduced-motion: reduce)` block. */
function reducedBlock(css: string): string {
  const at = css.indexOf('@media (prefers-reduced-motion: reduce) {')
  expect(at).toBeGreaterThan(-1)
  return css.slice(at)
}

const REDUCED_FADE = 'transition-duration: min(var(--astryx-duration-fast, 130ms), var(--_astryx-reduced-motion-fade-duration, 200ms));'

describe('选中下划线交叉淡化', () => {
  it('没选中的下划线透明，选中的换上强调色，两者之间按主题的快速时长淡入淡出', () => {
    const line = rule(tabList, '.astryx-tab__indicator')
    expect(line).toContain('background-color: transparent;')
    expect(line).toContain('opacity: 0;')
    expect(line).toContain('transition-property: opacity, background-color;')
    expect(line).toContain('transition-duration: var(--astryx-duration-fast, 130ms);')
    expect(line).toContain('transition-timing-function: var(--astryx-ease-standard,')

    const selected = rule(tabList, '.astryx-tab__indicator[data-selected]')
    expect(selected).toContain('background-color: var(--astryx-color-accent, currentColor);')
    expect(selected).toContain('opacity: 1;')
  })
})

describe('tabMenu 减少动态效果', () => {
  it('触发器的文字色、悬停底色和选项的悬停底色立即切换', () => {
    expect(rule(tabMenu, '.astryx-tab-menu-item')).toContain('transition: background-color var(--astryx-duration-fast, 130ms)')
    const reduced = reducedBlock(tabMenu)
    expect(rule(reduced, '.astryx-tab-menu[data-tab-menu],\n    .astryx-tab-menu-item')).toContain('transition-duration: 0s;')
    expect(rule(tabMenu, ':where([data-astryx-reduced-motion]) .astryx-tab-menu[data-tab-menu],\n  :where([data-astryx-reduced-motion]) .astryx-tab-menu-item')).toContain('transition-duration: 0s;')
  })

  it('选中下划线仍然淡化，但不超过减弱动效的淡化时长', () => {
    expect(rule(reducedBlock(tabMenu), '.astryx-tab-menu .astryx-tab__indicator')).toContain(REDUCED_FADE)
    expect(rule(tabMenu, ':where([data-astryx-reduced-motion]) .astryx-tab-menu .astryx-tab__indicator')).toContain(REDUCED_FADE)
  })
})
