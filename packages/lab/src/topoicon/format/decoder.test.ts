// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file decoder.test.ts
 * @input The Lucide model fixture
 * @output Tests the loop decode and the compact path writer round trip
 * @position Internal to Lab; colocated test for decoder.ts
 *
 * The compact path data must describe the same 0.01u points as the
 * decoded master.
 */

import type { DecodedIcon } from './decoder.js'

import type { Master } from './types.js'
import { describe, expect, it } from 'vitest'
import { fixtureBytes } from '../fixtures.testing.js'
import { loopArea, renderIcon } from '../generate/renderer.js'
import * as V3 from './decoder.js'

type Pt = [number, number]

/** Parses "M x y l dx dy dx dy ... z" into absolute integer-hundredth loops. */
function parseCompact(d: string): Pt[][] {
  const loops: Pt[][] = []
  for (const sub of d.split('z').filter(Boolean)) {
    const [mPart, lPart] = sub.slice(1).split('l')
    const nums = (t: string): number[] =>
      (t.match(/-?(?:\d+\.?\d*|\.\d+)/g) || []).map(v =>
        Math.round(Number.parseFloat(v) * 100),
      )
    const [x0, y0] = nums(mPart)
    const pts: Pt[] = [[x0, y0]]
    const rel = nums(lPart || '')
    for (let k = 0; k < rel.length; k += 2) {
      const p = pts[pts.length - 1]
      pts.push([p[0] + rel[k], p[1] + rel[k + 1]])
    }
    loops.push(pts)
  }
  return loops
}

function firstD(svg: string): string {
  const m = svg.match(/ d="([^"]+)"/)
  if (!m) {
    throw new Error(`no path data in ${svg}`)
  }
  return m[1]
}

describe('decoder', () => {
  it('decodes every loop to its stored node count; lazy and eager decode agree', () => {
    const bytes = fixtureBytes('lucide-tests.bin')
    const parsed = V3.parse(bytes)
    const model = V3.decodeModel(parsed)
    for (const [ref, record] of parsed.loops.entries()) {
      const loop = parsed._decodedLoops[ref]
      if (loop) {
        expect(loop.length).toBe(record.n)
      }
    }
    expect(JSON.stringify(V3.decodeModel(V3.parse(bytes), { lazy: true }))).toBe(
      JSON.stringify(model),
    )
    expect(V3.decode(bytes)).toEqual(model)
  })

  it('compact path data has the same 0.01u points as the master, in order', () => {
    const model = V3.decodeModel(
      V3.parse(fixtureBytes('lucide-tests.bin')),
    )
    let points = 0
    for (const icon of Object.values(model.icons)) {
      const master = icon.variants.outline as Master
      const got = parseCompact(
        firstD(renderIcon({ variant: 'outline', icon }).svg),
      )
      const want: Pt[][] = []
      for (const s of master.surfaces) {
        for (const loop of [s.outer, ...s.holes]) {
          if (loopArea(loop) < 1e-6) {
            continue
          }
          want.push(
            loop.map((p): Pt => [
              Math.round(p[0] * 100),
              Math.round(p[1] * 100),
            ]),
          )
        }
      }
      expect(got.length, 'loop count').toBe(want.length)
      got.forEach((poly, i) => {
        const dedup = want[i].filter(
          (p, j, arr) =>
            j === 0 || p[0] !== arr[j - 1][0] || p[1] !== arr[j - 1][1],
        )
        if (
          dedup.length > 1
          && dedup[0].join() === dedup[dedup.length - 1].join()
        ) {
          dedup.pop()
        }
        expect(poly, 'same 0.01u points in the same order').toEqual(dedup)
        points += poly.length
      })
    }
    // The Lucide fixture holds thousands of outline points.
    expect(points, `checked ${points} points`).toBeGreaterThan(5000)
  })

  it('compact numbers round-trip: sign, leading dot and zero cases', () => {
    const icon: DecodedIcon = {
      variants: {
        outline: {
          critical: null,
          surfaces: [
            {
              outer: [
                [0, 0],
                [10.5, 0],
                [21, 0],
                [20.95, 10],
                [21, 20.1],
                [0.5, 20.1],
              ],
              holes: [],
            },
          ],
        },
      },
    }
    const d = firstD(renderIcon({ variant: 'outline', icon }).svg)
    expect(d).toBe('M0 0l10.5 0 10.5 0-.05 10 .05 10.1-20.5 0z')
    expect(parseCompact(d)).toEqual([
      [
        [0, 0],
        [1050, 0],
        [2100, 0],
        [2095, 1000],
        [2100, 2010],
        [50, 2010],
      ],
    ])
  })
})
