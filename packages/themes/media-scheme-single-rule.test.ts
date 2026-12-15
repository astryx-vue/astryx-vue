/**
 * A media surface re-declares the scheme-dependent tokens once, for both sides.
 *
 * Each value is a `light-dark()` pair, so the dark and the light surface read
 * the same declaration and nothing is written per side. The generated
 * `<theme>/media-scheme.css` therefore holds one declaration block whose
 * selector list names every side, and no token appears twice in it.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import postcss from 'postcss'
import { describe, expect, it } from 'vitest'

const THEMES_DIR = join(process.cwd(), 'packages/themes')

const THEMES = readdirSync(THEMES_DIR)
  .filter(name => statSync(join(THEMES_DIR, name)).isDirectory() && name !== 'node_modules')
  .filter(name => readdirSync(join(THEMES_DIR, name)).includes('media-scheme.css'))
  .sort()

describe('media-scheme.css', () => {
  it('covers every published theme', () => {
    expect(THEMES).toEqual(['butter', 'chocolate', 'gothic', 'matcha', 'neutral', 'stone', 'y2k'])
  })

  it.each(THEMES)('%s writes one declaration block for both sides, each token once', (name) => {
    const rules: postcss.Rule[] = []
    postcss.parse(readFileSync(join(THEMES_DIR, name, 'media-scheme.css'), 'utf8')).walkRules(rule => rules.push(rule))
    const withDeclarations = rules.filter(rule => rule.nodes.some(node => node.type === 'decl'))
    expect(withDeclarations).toHaveLength(1)
    const [rule] = withDeclarations
    expect(rule!.selector).toContain(`[data-astryx-media='dark']`)
    expect(rule!.selector).toContain(`[data-astryx-media='light']`)
    const tokens = rule!.nodes.flatMap(node => node.type === 'decl' ? [node.prop] : [])
    expect(new Set(tokens).size).toBe(tokens.length)
  })
})
