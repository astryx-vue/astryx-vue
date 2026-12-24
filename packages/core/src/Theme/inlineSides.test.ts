import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { compileComponentRules } from './componentStyles.js'
import { INLINE_SIDE_VARS, inlinePaddingSides, setsPhysicalInlineSide } from './inlineSides.js'

const tabListCss = readFileSync(join(process.cwd(), 'packages/core/styles/tab-list.css'), 'utf8')

function compiled(components: Parameters<typeof compileComponentRules>[0], surface?: 'dark' | 'light'): string {
  return compileComponentRules(components, surface ? `on${surface}.` : '', surface).join('\n')
}

describe('inlinePaddingSides', () => {
  it('reads one or two inline values, and each logical longhand on its own side', () => {
    expect(inlinePaddingSides('paddingInline', '16px')).toEqual({ start: '16px', end: '16px' })
    expect(inlinePaddingSides('paddingInline', '8px 16px')).toEqual({ start: '8px', end: '16px' })
    expect(inlinePaddingSides('paddingInline', 'calc(4px + 1em) 0')).toEqual({ start: 'calc(4px + 1em)', end: '0px' })
    expect(inlinePaddingSides('paddingInlineStart', '4px')).toEqual({ start: '4px' })
    expect(inlinePaddingSides('paddingInlineEnd', '0')).toEqual({ end: '0px' })
  })

  it('reads a padding shorthand whose left and right match as both sides', () => {
    expect(inlinePaddingSides('padding', '16px')).toEqual({ start: '16px', end: '16px' })
    expect(inlinePaddingSides('padding', '4px 20px')).toEqual({ start: '20px', end: '20px' })
    expect(inlinePaddingSides('padding', '4px 0 8px')).toEqual({ start: '0px', end: '0px' })
    expect(inlinePaddingSides('padding', '4px 12px 8px 12px')).toEqual({ start: '12px', end: '12px' })
  })

  it('gives nothing for a shorthand whose left and right differ, a physical side or too many values', () => {
    expect(inlinePaddingSides('padding', '4px 12px 8px 16px')).toBeNull()
    expect(inlinePaddingSides('padding', '1px 2px 3px 4px 5px')).toBeNull()
    expect(inlinePaddingSides('paddingLeft', '8px')).toBeNull()
    expect(inlinePaddingSides('paddingInline', '1px 2px 3px')).toBeNull()
  })
})

describe('setsPhysicalInlineSide', () => {
  it('is a physical side, or a shorthand whose left and right differ', () => {
    expect(setsPhysicalInlineSide('paddingLeft', '8px')).toBe(true)
    expect(setsPhysicalInlineSide('paddingRight', '8px')).toBe(true)
    expect(setsPhysicalInlineSide('padding', '4px 12px 8px 16px')).toBe(true)
    expect(setsPhysicalInlineSide('padding', '4px 16px')).toBe(false)
    expect(setsPhysicalInlineSide('paddingInline', '8px 16px')).toBe(false)
    expect(setsPhysicalInlineSide('paddingTop', '8px')).toBe(false)
  })
})

describe('主题给 tab 设行内内边距', () => {
  it('标签每一边的内缩跟着写，选中下划线因此和文字同宽', () => {
    const css = compiled({ tab: { base: { paddingInline: '16px 4px' } } })
    expect(css).toContain('padding-inline: 16px 4px;')
    expect(css).toContain('--_tab-inset-inline-start: 16px;')
    expect(css).toContain('--_tab-inset-inline-end: 4px;')
  })

  it('基础块的内边距也写到 TabList 根上，edge 按它挪边上的标签', () => {
    const css = compiled({ tab: { base: { paddingInlineStart: '20px' } } })
    expect(css).toMatch(/^\.astryx-tab-list \{\n {2}--_tab-list-inset-start: 20px;\n\}/m)
    expect(css).not.toContain('--_tab-list-inset-end')
  })

  it('媒体表面上的基础块写到那个表面里的 TabList', () => {
    expect(compiled({ tab: { base: { paddingInline: '16px' } } }, 'dark')).toContain('[data-astryx-media="dark"] .astryx-tab-list {')
  })

  it('状态、尺寸、伪类和 TabMenu 只改标签自己，不改 TabList 挪多远', () => {
    const css = compiled({
      'tab': {
        'base': { ':hover': { paddingInline: '18px' } },
        'size:sm': { paddingInline: '8px' },
      },
      'tab-menu': { base: { paddingInline: '24px' } },
    })
    expect(css).toContain('@media (hover: hover) {')
    expect(css).toContain('--_tab-inset-inline-start: 18px;')
    expect(css).toContain('--_tab-inset-inline-start: 8px;')
    expect(css).toContain('--_tab-inset-inline-start: 24px;')
    expect(css).not.toContain('.astryx-tab-list')
  })

  it('基础块的配色块也写到 TabList 根上，条件和标签自己的配色规则一样', () => {
    const css = compiled({ tab: { base: { '@dark': { paddingInline: '20px' } } } })
    const own = [...css.matchAll(/^(.*)\.astryx-tab\)(.*) \{\n {2}padding-inline: 20px;/gm)].map(match => match[2])
    const root = [...css.matchAll(/^(.*)\.astryx-tab-list\)(.*) \{\n {2}--_tab-list-inset-start: 20px;\n {2}--_tab-list-inset-end: 20px;/gm)].map(match => match[2])
    expect(own.length).toBeGreaterThan(0)
    expect(root).toEqual(own)
    expect(css).toContain('@media (prefers-color-scheme: dark) {\n:is(.astryx-tab-list)')
  })

  it('媒体表面只写自己那种配色块', () => {
    const blocks = { tab: { base: { '@dark': { paddingInline: '20px' }, '@light': { paddingInline: '8px' } } } }
    const dark = compiled(blocks, 'dark')
    expect(dark).toMatch(/^\[data-astryx-media="dark"\] \.astryx-tab-list \{\n {2}--_tab-list-inset-start: 20px;/m)
    expect(dark).not.toContain('--_tab-list-inset-start: 8px;')
  })

  it('左右相同的 padding 简写也带动下划线和 TabList 的边缘内缩', () => {
    const css = compiled({ tab: { base: { padding: '4px 16px' } } })
    expect(css).toContain('padding: 4px 16px;')
    expect(css).toContain('--_tab-inset-inline-start: 16px;')
    expect(css).toContain('--_tab-inset-inline-end: 16px;')
    expect(css).toMatch(/^\.astryx-tab-list \{\n {2}--_tab-list-inset-start: 16px;\n {2}--_tab-list-inset-end: 16px;\n\}/m)
  })

  it('左右不同的简写和物理边只挪文字，还清掉同一块里前面给出的内缩', () => {
    expect(compiled({ tab: { base: { padding: '4px 12px 4px 16px' } } })).not.toContain('--_tab-')
    const css = compiled({ tab: { base: { paddingInline: '20px', paddingLeft: '4px' } } })
    expect(css).toContain('padding-left: 4px;')
    expect(css).not.toContain('--_tab-')
    const later = compiled({ tab: { base: { paddingRight: '4px', paddingInlineStart: '20px' } } })
    expect(later).toContain('--_tab-inset-inline-start: 20px;')
    expect(later).toContain('--_tab-list-inset-start: 20px;')
    expect(later).not.toContain('-end: ')
  })

  it('只写样式表真的读的变量', () => {
    for (const entry of Object.values(INLINE_SIDE_VARS)) {
      for (const name of [...entry.vars, ...(entry.root?.vars ?? [])])
        expect(tabListCss, name).toContain(`var(${name})`)
    }
  })
})
