// @vitest-environment node
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const css = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '../../styles/tree-list.css'), 'utf8')

describe('tree list 全宽嵌套行', () => {
  it('把缩进放在行内，并让 guide 保持可读但不拦截指针', () => {
    expect(css).toContain('.astryx-tree-list__indented')
    expect(css).toContain('padding-inline-start: var(--_tree-indent, 0px)')
    expect(css).not.toContain('margin-inline-start: var(--_tree-indent')
    const guide = /\.astryx-tree-list__guide\s*\{([^}]+)\}/.exec(css)?.[1] ?? ''
    expect(guide).toContain('z-index: 1')
    expect(guide).toContain('pointer-events: none')
  })
})

describe('tree list 内部焦点', () => {
  it('内部按钮或链接聚焦时，整行画出焦点环', () => {
    const focusRule = /\.astryx-tree-list__item:has\(> \.astryx-tree-list__row :focus-visible\) > \.astryx-tree-list__row > \.astryx-tree-list__content\s*\{([^}]*)\}/.exec(css)?.[1] ?? ''
    expect(focusRule).toContain('--astryx-focus-outline-width')
    expect(focusRule).toContain('outline-offset')
  })

  it('行自己（没有动作的普通行也算）拿到键盘焦点时画环，子级行的焦点不连带上级行', () => {
    const ringRule = /\.astryx-tree-list__item:focus-visible > \.astryx-tree-list__row > \.astryx-tree-list__content,[^{]*\{([^}]*)\}/.exec(css)?.[1] ?? ''
    expect(ringRule).toContain('--astryx-focus-outline-width')
    expect(css).not.toMatch(/\.astryx-tree-list__item:has\(:focus-visible\)/)
  })
})

describe('tree list 减少动效', () => {
  it('系统减少动效和主题的减少动效标记下，展开箭头的旋转直接落定', () => {
    const media = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce) {\n    .astryx-tree-list__chevron .astryx-icon'))
    expect(media).toMatch(/^@media \(prefers-reduced-motion: reduce\) \{\s*\.astryx-tree-list__chevron \.astryx-icon \{\s*transition-duration: 0s;/)
    expect(css).toMatch(/:where\(\[data-astryx-reduced-motion\]\) \.astryx-tree-list__chevron \.astryx-icon \{\s*transition-duration: 0s;/)
  })
})
