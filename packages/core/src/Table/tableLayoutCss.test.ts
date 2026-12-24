// @vitest-environment node
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { DERIVED_VARS } from '../Theme/derivedVars.js'

const css = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '../../styles/table.css'), 'utf8')

function rule(selector: string): string {
  const start = css.indexOf(`${selector} {`)
  expect(start, selector).toBeGreaterThanOrEqual(0)
  return css.slice(start, css.indexOf('}', start))
}

/** `@media <query> {` 后面整块的内容，按花括号配对截取。 */
function mediaBlock(query: string): string {
  const head = `@media ${query} {`
  const start = css.indexOf(head)
  expect(start, query).toBeGreaterThanOrEqual(0)
  let depth = 1
  let index = start + head.length
  while (depth > 0 && index < css.length) {
    if (css[index] === '{')
      depth += 1
    else if (css[index] === '}')
      depth -= 1
    index += 1
  }
  return css.slice(start + head.length, index - 1)
}

/** 一段 CSS 里写着 `transition: none` 的那些规则的选择器。 */
function instantSelectors(block: string): string[] {
  return [...block.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{\s*transition:\s*none;\s*\}/g)]
    .flatMap(match => (match[1] ?? '').split(',').map(selector => selector.trim()))
}

describe('table stylesheet', () => {
  it('lets a data-driven heading wrap under wrap, and keeps it on one line under truncate', () => {
    expect(rule('.astryx-table th')).not.toMatch(/white-space:\s*nowrap/)
    expect(rule('.astryx-table[data-layout=\'fixed\'][data-overflow=\'wrap\'] th')).toMatch(/white-space:\s*normal/)
    expect(rule('.astryx-table[data-overflow=\'truncate\'] th')).toMatch(/white-space:\s*nowrap/)
  })

  it('sizes a children-mode table from its content instead of breaking words letter by letter', () => {
    expect(css).not.toMatch(/\.astryx-table\[data-overflow='wrap'\] td \{/)
    const children = rule('.astryx-table:not([data-layout=\'fixed\'])[data-overflow=\'wrap\'] td')
    expect(children).not.toMatch(/max-width/)
    expect(children).not.toMatch(/word-break/)
    expect(rule('.astryx-table:not([data-layout=\'fixed\']) th')).toMatch(/white-space:\s*nowrap/)
  })

  it('truncates the header label before the sort indicator', () => {
    expect(rule('.astryx-table__header-label')).toMatch(/min-width:\s*0[\s\S]*text-overflow:\s*ellipsis/)
  })

  it('draws a pinned cell\'s own row divider at the cell\'s divider width', () => {
    const pinned = rule('.astryx-table__sticky::before')
    expect(pinned).toMatch(/border-bottom-width:\s*var\(--_table-row-divider-width/)
    expect(pinned).toMatch(/border-bottom-color:\s*inherit/)
    expect(pinned).toMatch(/margin-bottom:\s*calc\(-1 \* var\(--_table-row-divider-width/)
    expect(css).toMatch(/tr:not\(:last-child\) > td \{\s*--_table-row-divider-width:/)
  })

  it('paints a muted panel on its cell, not on its row', () => {
    expect(css).not.toMatch(/\.astryx-table__panel-row\[data-variant='muted'\] \{/)
    expect(rule('.astryx-table__panel-row[data-variant=\'muted\'] > .astryx-table__panel')).toMatch(/background/)
  })

  it('draws the shared focus ring on the scroll region and the tree toggles', () => {
    expect(rule('.astryx-table-scroll:focus-visible')).toMatch(/outline:\s*var\(--astryx-focus-outline-width/)
    expect(css).toMatch(/\.astryx-table__expander:not\(\.astryx-table__expander--column\):focus-visible \{\s*outline:/)
  })

  it('fades a hidden edge on every device except under focus or forced colors', () => {
    expect(css).toMatch(/\.astryx-table-scroll\[data-scrollable-inline='true'\]:not\(:focus-visible\) \{\s*mask-image:/)
    expect(css).not.toMatch(/@media \(pointer: coarse\) \{\s*\.astryx-table-scroll\[data-scrollable-inline='true'\]/)
    expect(css).toMatch(/@media \(forced-colors: active\) \{\s*\.astryx-table-scroll \{\s*mask-image: none;/)
  })

  it('lets a theme\'s table-row background reach a pinned column', () => {
    expect(DERIVED_VARS['table-row']).toEqual([{ property: 'backgroundColor', vars: ['--table-row-overlay'] }])
  })

  it('gives a collapsed expansion chevron no positioned or transformed box at rest', () => {
    const box = rule('.astryx-table__chevron-icon--slot')
    expect(box).not.toMatch(/position:/)
    expect(box).toMatch(/display:\s*inline-block/)
    const glyph = rule('.astryx-table__chevron-glyph')
    expect(glyph).not.toMatch(/position:/)
    expect(glyph).toMatch(/float:\s*inline-start/)
    expect(css).not.toMatch(/\.astryx-table__chevron-icon--slot > \.astryx-icon/)
    expect(rule('.astryx-table__chevron-icon')).not.toMatch(/transform:/)
  })

  it('makes the pagination row the size container so the controls fit their content on one line', () => {
    // 分页自己是尺寸容器时，在按内容定宽的父元素里宽度会塌成 0，控件一个一行地竖着排。
    expect(rule('.astryx-table__pagination')).toMatch(/container:\s*astryx-pagination \/ inline-size/)
    const pagination = rule('.astryx-table__pagination .astryx-pagination')
    expect(pagination).toMatch(/container:\s*none/)
    expect(pagination).toMatch(/width:\s*auto/)
  })

  it('cuts a plain-text heading in its own box and keeps the page alignment beside its own direction', () => {
    expect(rule('.astryx-table__cut-heading')).toMatch(/overflow:\s*hidden/)
    expect(rule('.astryx-table__cut-heading[dir]')).toMatch(/text-align:\s*match-parent/)
  })

  describe('under reduced motion', () => {
    const instantParts = [
      '.astryx-table[data-hover=\'true\'] tbody tr',
      '.astryx-table__expander--column',
      '.astryx-table__chevron-icon',
      '.astryx-table__sticky::before',
    ]
    const edgeShadows = ['.astryx-table__sticky--start::after', '.astryx-table__sticky--end::after']

    it('changes the row hover fill, a pinned cell\'s copy of it and the expansion toggle at once', () => {
      expect(rule('.astryx-table[data-hover=\'true\'] tbody tr')).toMatch(/transition:\s*background-color/)
      expect(css).toMatch(/\.astryx-table__expander \{[^}]*transition:\s*color/)
      expect(instantSelectors(mediaBlock('(prefers-reduced-motion: reduce)'))).toEqual(instantParts)
      expect(instantSelectors(css)).toEqual(expect.arrayContaining(
        instantParts.map(selector => `:where([data-astryx-reduced-motion]) ${selector}`),
      ))
    })

    it('changes the pinned edge shadow at once with a fine pointer and keeps its short fade on touch', () => {
      expect(rule('.astryx-table__sticky--start::after,\n  .astryx-table__sticky--end::after')).toMatch(/transition:\s*opacity 150ms ease/)
      expect(instantSelectors(mediaBlock('(prefers-reduced-motion: reduce)'))).not.toEqual(expect.arrayContaining([edgeShadows[0]]))
      expect(instantSelectors(mediaBlock('(prefers-reduced-motion: reduce) and (not (pointer: coarse))'))).toEqual(edgeShadows)
      expect(instantSelectors(mediaBlock('not (pointer: coarse)'))).toEqual(
        edgeShadows.map(selector => `:where([data-astryx-reduced-motion]) ${selector}`),
      )
    })
  })
})
