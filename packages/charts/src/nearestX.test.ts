import type { ResolvedPoint } from './types.js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import { mountChart } from '../test-support/chart.js'
import { useChart } from './context.js'
import { line } from './marks/line.js'
import { buildNearestX, INDEX_MIN_POINTS, needsIndex, scanNearestX } from './nearestX.js'

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

function point(px: number, dataIndex: number): ResolvedPoint {
  return { px, py: 0, py0: 0, dataIndex }
}

describe('nearestX index', () => {
  it('agrees with scanNearestX across normal, duplicate, unsorted, and tie positions', () => {
    const resolved = new Map<string, ResolvedPoint[]>([
      ['s1', [point(10, 0), point(30, 1), point(30, 2), point(20, 3), point(Number.NaN, 4)]],
      ['s2', [point(10, 0), point(50, 1), point(40, 2)]],
    ])
    const lookup = buildNearestX(resolved)
    for (const x of [-10, 0, 10, 15, 20, 25, 30, 35, 40, 45, 50, 100, Number.NaN, Number.POSITIVE_INFINITY])
      expect(lookup(x)).toEqual(scanNearestX(resolved, x))
  })

  it('returns null when layout has no finite points', () => {
    const resolved = new Map<string, ResolvedPoint[]>([
      ['empty', []],
      ['nan', [point(Number.NaN, 0), point(Number.POSITIVE_INFINITY, 1)]],
    ])
    const lookup = buildNearestX(resolved)
    expect(lookup(10)).toBeNull()
    expect(scanNearestX(resolved, 10)).toBeNull()
  })

  it('breaks rounding ties by lowest scan rank', () => {
    const x1 = 0
    const x2 = 100
    const resolved = new Map<string, ResolvedPoint[]>([
      ['first', [point(x2, 0)]],
      ['second', [point(x1, 1)]],
    ])
    const lookup = buildNearestX(resolved)
    expect(lookup(50)).toEqual(scanNearestX(resolved, 50))
    expect(lookup(50)?.seriesKey).toBe('first')
  })

  it('gates index building at INDEX_MIN_POINTS', () => {
    const below = new Map([['a', Array.from({ length: INDEX_MIN_POINTS - 1 }, (_, i) => point(i, i))]])
    const at = new Map([['a', Array.from({ length: INDEX_MIN_POINTS }, (_, i) => point(i, i))]])
    expect(needsIndex(below)).toBe(false)
    expect(needsIndex(at)).toBe(true)
  })

  it('schedules idle index build for >= 1000 points and skips work without subscribers', async () => {
    const callbacks: (() => void)[] = []
    const cancelSpy = vi.fn()
    const requestSpy = vi.fn((cb: () => void) => {
      callbacks.push(cb)
      return callbacks.length
    })
    vi.stubGlobal('requestIdleCallback', requestSpy)
    vi.stubGlobal('cancelIdleCallback', cancelSpy)

    const bigData = Array.from({ length: INDEX_MIN_POINTS }, (_, i) => ({ x: i, y: i }))

    // Without subscribers: idle callback runs but skips build cleanly.
    const noSub = mountChart({ data: bigData, xKey: 'x', series: [line('y')] })
    await nextTick()
    expect(requestSpy).toHaveBeenCalledTimes(1)
    callbacks.pop()!()
    noSub.wrapper.unmount()
    expect(cancelSpy).toHaveBeenCalledTimes(1)

    // With subscriber: pointermove uses nearest point matching scanNearestX.
    const received: unknown[] = []
    const Subscriber = {
      name: 'PointerProbe',
      setup() {
        const chart = useChart()
        chart.onPointer(event => received.push(event.nearest))
        return () => null
      },
    }
    const withSub = mountChart(
      { data: bigData, xKey: 'x', series: [line('y')] },
      { interactions: () => [h(Subscriber)] },
    )
    await nextTick()
    expect(requestSpy).toHaveBeenCalledTimes(2)
    callbacks.pop()!()

    const rect = withSub.container.querySelector('rect[fill="transparent"]') as SVGRectElement
    const svg = withSub.container.querySelector('svg') as SVGSVGElement
    Object.defineProperty(svg, 'createSVGPoint', {
      value: () => ({
        x: 0,
        y: 0,
        matrixTransform() {
          return { x: this.x, y: this.y }
        },
      }),
    })
    Object.defineProperty(rect, 'getScreenCTM', {
      value: () => ({ inverse: () => ({}) }),
    })
    const move = Object.assign(new Event('pointermove', { bubbles: true }), {
      clientX: 50,
      clientY: 10,
      buttons: 0,
    })
    rect.dispatchEvent(move)
    expect(received.length).toBe(1)
    expect(received[0]).not.toBeNull()
    withSub.wrapper.unmount()
  })
})
