import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const css = readFileSync(join(process.cwd(), 'packages/themes/neutral/selected-text.css'), 'utf8')

describe('neutral selection font weights', () => {
  it('uses semibold on selected items, tree labels, and command palette items while excluding built-in choice rows', () => {
    expect(css).toContain(
      '.astryx-item[data-selected=\'true\']:where(:not(.astryx-checkbox-list-item, .astryx-radio-list-item))',
    )
    expect(css).toContain('.astryx-tree-list__content[data-selected=\'true\'] .astryx-tree-list__label')
    expect(css).toContain('.astryx-command-palette-item[data-selected=\'selected\']')
    expect(css).toContain('font-weight: var(--astryx-font-weight-semibold);')
    expect(css).not.toContain('!important')
  })

  it('uses semibold on the selected Pagination page item', () => {
    expect(css).toMatch(
      /\.astryx-pagination-item\[data-selected='selected'\][^{]*\{\s*font-weight: var\(--astryx-font-weight-semibold\);/,
    )
  })
})
