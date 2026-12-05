/**
 * Neutral pins each SegmentedControl item's height below Core's to make room
 * for its roomier track inset. At a large reader text size one label line is
 * taller than that, so the pinned height grows to hold the line.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const css = readFileSync(join(process.cwd(), 'packages/themes/neutral/segmented-control.css'), 'utf8')

describe('neutral SegmentedControl item height', () => {
  for (const size of ['sm', 'md', 'lg']) {
    it(`grows past the ${size} height with its label line`, () => {
      const rule = css.slice(css.indexOf(`.astryx-segmented-control-item[data-size='${size}'] {`))
      expect(rule.slice(0, rule.indexOf('}'))).toContain(`height: max(calc(var(--astryx-size-element-${size}) - 8px), 1lh);`)
    })
  }
})
