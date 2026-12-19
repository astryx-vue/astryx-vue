import type { AxisLabelReport } from './labelRoom.js'
import { scaleBand } from 'd3-scale'
import { describe, expect, it, vi } from 'vitest'
import {
  applyLabelRooms,
  createLabelRoomStore,
  getNoRooms,
  getNoTargets,
  labelRoomCaps,
  SIDE_PLAN_MARGIN,
  sideAxisPlotHeight,
  sideBandCenters,
} from './labelRoom.js'

const BASE = { top: 24, right: 24, bottom: 32, left: 48 }

function report(
  edge: AxisLabelReport['edge'],
  room: number,
  text = 'x',
): AxisLabelReport {
  return {
    edge,
    room,
    targets: [
      { key: `${edge}-${text}`, box: { x: 0, y: 0, width: 1, height: 1 }, text },
    ],
  }
}

describe('createLabelRoomStore', () => {
  it('返回稳定的空快照引用', () => {
    const store = createLabelRoomStore()
    expect(store.getRooms()).toBe(getNoRooms())
    expect(store.getTargets()).toBe(getNoTargets())
  })

  it('每条边保留所有轴上报的最大空间', () => {
    const store = createLabelRoomStore()
    store.set('a', report('bottom', 40))
    store.set('b', report('bottom', 60))
    store.set('c', report('left', 70))
    store.set('d', report('top', 28))
    store.set('e', report('right', 52))
    expect(store.getRooms()).toEqual({ bottom: 60, left: 70, top: 28, right: 52 })
  })

  it('内容不变时保持快照对象引用不变', () => {
    const store = createLabelRoomStore()
    store.set('a', report('bottom', 40))
    const rooms = store.getRooms()
    const targets = store.getTargets()
    store.set('a', report('bottom', 40))
    expect(store.getRooms()).toBe(rooms)
    expect(store.getTargets()).toBe(targets)
    store.set('a', report('bottom', 41))
    expect(store.getRooms()).not.toBe(rooms)
  })

  it('旋转信息变化时更新 targets 快照', () => {
    const store = createLabelRoomStore()
    store.set('a', report('bottom', 40, 'Alpha'))
    const first = store.getTargets()
    store.set('a', {
      edge: 'bottom',
      room: 40,
      targets: [
        {
          key: 'bottom-Alpha',
          box: { x: 0, y: 0, width: 1, height: 1 },
          rotation: { angle: -45, originX: 1, originY: 0.5 },
          text: 'Alpha',
        },
      ],
    })
    expect(store.getTargets()).not.toBe(first)
  })

  it('同一任务内先移除再重新上报时不会闪掉占位', async () => {
    const store = createLabelRoomStore()
    const listener = vi.fn()
    store.set('a', report('bottom', 40))
    store.subscribe(listener)
    const rooms = store.getRooms()
    store.remove('a')
    store.set('a', report('bottom', 40))
    await Promise.resolve()
    expect(store.getRooms()).toBe(rooms)
    expect(listener).toHaveBeenCalledTimes(1)
  })

  it('轴卸载后在微任务结束移除其空间与目标', async () => {
    const store = createLabelRoomStore()
    store.set('a', report('bottom', 40))
    store.set('b', report('bottom', 60))
    store.remove('b')
    await Promise.resolve()
    expect(store.getRooms()).toEqual({ bottom: 40 })
    expect(store.getTargets().map(target => target.text)).toEqual(['x'])
    store.remove('a')
    await Promise.resolve()
    expect(store.getRooms()).toEqual({})
    expect(store.getTargets()).toEqual([])
  })

  it('取消订阅后不再收到通知', () => {
    const store = createLabelRoomStore()
    const listener = vi.fn()
    const unsubscribe = store.subscribe(listener)
    unsubscribe()
    store.set('a', report('top', 30))
    expect(listener).not.toHaveBeenCalled()
  })
})

describe('labelRoomCaps 与 applyLabelRooms', () => {
  it('每条边上限取基础 margin 与比例上限的较大值', () => {
    expect(labelRoomCaps(BASE, 300, 600)).toEqual({
      top: 75,
      bottom: 75,
      left: 180,
      right: 180,
    })
    expect(labelRoomCaps({ ...BASE, bottom: 120 }, 300, 100).bottom).toBe(120)
    expect(labelRoomCaps(BASE, 100, 100)).toEqual({
      top: 25,
      bottom: 32,
      left: 48,
      right: 30,
    })
  })

  it('没有分类轴上报时原样返回 base', () => {
    const caps = labelRoomCaps(BASE, 300, 600)
    expect(applyLabelRooms(BASE, {}, caps)).toBe(BASE)
  })

  it('各边空间夹在 base 与 cap 之间', () => {
    const caps = labelRoomCaps(BASE, 300, 600)
    expect(applyLabelRooms(BASE, { bottom: 50 }, caps)).toEqual({
      ...BASE,
      bottom: 50,
    })
    expect(applyLabelRooms(BASE, { bottom: 10, left: 400 }, caps)).toEqual({
      ...BASE,
      bottom: 32,
      left: 180,
    })
  })
})

describe('sideAxisPlotHeight', () => {
  const caps = labelRoomCaps(BASE, 300, 600)
  const allowance = { top: 0, bottom: 0 }

  it('顶/底边无分类轴时保留 base 占位', () => {
    expect(
      sideAxisPlotHeight({ height: 300, base: BASE, caps, rooms: {}, allowance }),
    ).toBe(300 - 24 - 32 - SIDE_PLAN_MARGIN)
  })

  it('顶/底边存在分类轴时无论上报多大都按上限扣除', () => {
    for (const room of [0, 40, 75]) {
      expect(
        sideAxisPlotHeight({
          height: 300,
          base: BASE,
          caps,
          rooms: { bottom: room, left: 90 },
          allowance,
        }),
      ).toBe(300 - 24 - 75 - SIDE_PLAN_MARGIN)
    }
  })

  it('上报空间等于上限时规划高度略低于实际绘图区高度', () => {
    const planned = sideAxisPlotHeight({
      height: 300,
      base: BASE,
      caps,
      rooms: { top: caps.top, bottom: caps.bottom },
      allowance,
    })
    expect(planned).toBeLessThan(300 - caps.top - caps.bottom)
  })

  it('扣除标题空间且不小于 0', () => {
    expect(
      sideAxisPlotHeight({
        height: 300,
        base: BASE,
        caps,
        rooms: { top: 10, bottom: 10 },
        allowance: { top: 0, bottom: 24 },
      }),
    ).toBe(300 - 75 - 75 - 24 - SIDE_PLAN_MARGIN)
    expect(
      sideAxisPlotHeight({
        height: 40,
        base: BASE,
        caps,
        rooms: { bottom: 10 },
        allowance,
      }),
    ).toBe(0)
  })
})

describe('sideBandCenters', () => {
  const ROWS = ['a', 'b', 'c', 'd', 'e', 'f']

  it('相同规划高度下不受实际绘制高度亚像素抖动影响', () => {
    const planHeight = 83.9999988
    const first = scaleBand<string>().domain(ROWS).range([0, 83.9999988])
    const second = scaleBand<string>().domain(ROWS).range([0, 84.0839987988])
    expect(sideBandCenters(first, planHeight)).toEqual(
      sideBandCenters(second, planHeight),
    )
  })

  it('按规划高度上的 band 布局计算每个中心点', () => {
    const scale = scaleBand<string>().domain(ROWS).range([0, 300]).padding(0.2)
    const oracle = scaleBand<string>()
      .domain(ROWS)
      .range([0, 120])
      .padding(0.2)
    expect(sideBandCenters(scale, 120)).toEqual(
      ROWS.map(row => (oracle(row) ?? 0) + oracle.bandwidth() / 2),
    )
  })

  it('保留反向 band 顺序', () => {
    const scale = scaleBand<string>().domain(ROWS).range([300, 0])
    const centers = sideBandCenters(scale, 60)
    expect(centers[0]).toBe(55)
    expect(centers.at(-1)).toBe(5)
  })
})
