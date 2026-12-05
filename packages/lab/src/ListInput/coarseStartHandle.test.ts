import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const here = dirname(fileURLToPath(import.meta.url))
const listInputCss = readFileSync(join(here, '../../styles/list-input.css'), 'utf8')
const coreReorderCss = readFileSync(join(here, '../../../core/styles/list-reorder.css'), 'utf8')

/** `@media (pointer: coarse)` 块里的全部文字。 */
function coarseBlocks(css: string): string {
  const parts: string[] = []
  let from = 0
  for (;;) {
    const start = css.indexOf('@media (pointer: coarse) {', from)
    if (start < 0)
      return parts.join('\n')
    let depth = 0
    let end = start
    for (let i = css.indexOf('{', start); i < css.length; i += 1) {
      if (css[i] === '{') {
        depth += 1
      }
      else if (css[i] === '}' && --depth === 0) {
        end = i
        break
      }
    }
    parts.push(css.slice(start, end))
    from = end
  }
}

/** 一条规则里某个声明的值。 */
function declaration(css: string, selector: string, property: string): string | undefined {
  const start = css.indexOf(`${selector} {`)
  if (start < 0)
    return undefined
  const body = css.slice(start, css.indexOf('}', start))
  return new RegExp(`${property.replace(/[-[\]]/g, '\\$&')}:\\s*([^;]+);`).exec(body)?.[1]?.trim()
}

/** 只认 px、rem（16px）、四则运算和这里用到的变量。 */
function px(expression: string, vars: Record<string, string>): number {
  const resolved = expression.replace(/var\((--[\w-]+)(?:,[^)]*)?\)/g, (_, name: string) => `(${vars[name] ?? '0px'})`)
  const js = resolved.replace(/calc\(/g, '(').replace(/(\d+(?:\.\d+)?)rem/g, '($1*16)').replace(/(\d+(?:\.\d+)?)px/g, '$1')
  // eslint-disable-next-line no-new-func
  return new Function(`return (${js})`)() as number
}

describe('listInput start handle under a coarse pointer', () => {
  const coarse = coarseBlocks(listInputCss)
  const vars = {
    '--_list-input-handle-room': declaration(coarse, '.astryx-list-input[data-reorderable]', '--_list-input-handle-room')!,
    '--_list-input-touch-centre': declaration(coarse, '.astryx-list-input[data-reorderable]', '--_list-input-touch-centre')!,
  }

  it('sits centred in its track', () => {
    const inset = declaration(coarse, '.astryx-list-input[data-handle-placement=\'start\'] .astryx-list-reorder-handle[data-placement=\'start\']', '--astryx-item-inset-inline')
    expect(inset).toBeDefined()
    const guard = declaration(coarseBlocks(coreReorderCss), '.astryx-list-reorder-handle', '--_reorder-edge-guard')!
      .replace(/^max\(0px,\s*/, '')
      .replace(/\)$/, '')
    const before = px(guard, { '--astryx-item-inset-inline': `${px(inset!, vars)}px` })
    const track = px(vars['--_list-input-handle-room'], vars)
    const after = track - 16 - before
    expect(before).toBeGreaterThan(0)
    expect(before).toBeCloseTo(after, 5)
  })

  it('keeps room for the finger target before the record, borrowed from the container padding', () => {
    const group = '.astryx-list-input[data-handle-placement=\'start\']:is([data-handle-reveal=\'adaptive\'], [data-handle-reveal=\'always\'])'
    expect(declaration(coarse, group, 'padding-inline-start')).toBe('var(--_list-input-touch-centre)')
    expect(declaration(coarse, group, 'margin-inline-start')).toBe('calc(-1 * var(--_list-input-touch-start-reach))')
    expect(declaration(coarse, '.astryx-list-input[data-reorderable]', '--_list-input-touch-start-reach'))
      .toBe('min(var(--_list-input-touch-centre), var(--container-padding-inline-start, 0px))')
  })
})
