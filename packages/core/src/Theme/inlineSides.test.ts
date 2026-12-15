import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { compileComponentRules } from './componentStyles.js'
import { INLINE_SIDE_VARS, inlinePaddingSides } from './inlineSides.js'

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

  it('gives nothing for the padding shorthand, a physical side or more than two values', () => {
    expect(inlinePaddingSides('padding', '8px 16px')).toBeNull()
    expect(inlinePaddingSides('paddingLeft', '8px')).toBeNull()
    expect(inlinePaddingSides('paddingInline', '1px 2px 3px')).toBeNull()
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

  it('配色块、状态、尺寸和伪类只改标签自己，不改 TabList 挪多远', () => {
    const css = compiled({
      'tab': {
        'base': { '@dark': { paddingInline: '20px' }, ':hover': { paddingInline: '18px' } },
        'size:sm': { paddingInline: '8px' },
      },
      'tab-menu': { base: { paddingInline: '24px' } },
    })
    expect(css).toContain('--_tab-inset-inline-start: 20px;')
    expect(css).toContain('--_tab-inset-inline-start: 18px;')
    expect(css).toContain('--_tab-inset-inline-start: 8px;')
    expect(css).toContain('--_tab-inset-inline-start: 24px;')
    expect(css).not.toContain('.astryx-tab-list')
  })

  it('padding 简写只挪文字，下划线和边缘修正保持默认内缩', () => {
    const css = compiled({ tab: { base: { padding: '4px 16px' } } })
    expect(css).toContain('padding: 4px 16px;')
    expect(css).not.toContain('--_tab-')
  })

  it('只写样式表真的读的变量', () => {
    for (const entry of Object.values(INLINE_SIDE_VARS)) {
      for (const name of [...entry.vars, ...(entry.root?.vars ?? [])])
        expect(tabListCss, name).toContain(`var(${name})`)
    }
  })
})
