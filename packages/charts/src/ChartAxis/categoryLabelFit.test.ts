import type {
  AxisEdge,
  CategoryLabelInput,
  CategoryLabelOptions,
} from './categoryLabelFit.js'
import { describe, expect, it } from 'vitest'
import {
  categoryLabelDirection,
  categoryLabelTargets,
  categoryLabelTextAnchor,
  DEFAULT_LABEL_METRICS,
  estimatedLineBox,
  linesInRoom,
  planCategoryLabels,
  resolveMaxLabelLines,
  rotationFor,
  thinTicks,
  thinToSpacing,
} from './categoryLabelFit.js'

const METRICS = DEFAULT_LABEL_METRICS
const LINE_BOX = estimatedLineBox(METRICS.fontSize)
const SINGLE_LINE_ROOM = METRICS.gap + LINE_BOX

function inputs(names: readonly string[], step: number): CategoryLabelInput[] {
  return names.map((name, i) => ({
    fullText: name,
    text: name,
    truncated: false,
    offset: step * (i + 0.5),
  }))
}

function plan(
  names: readonly string[],
  step: number,
  overrides: Partial<CategoryLabelOptions> = {},
) {
  const labels = overrides.labels ?? inputs(names, step)
  return planCategoryLabels({
    edge: 'bottom' as AxisEdge,
    labels,
    length: step * labels.length,
    insetStart: 48,
    insetEnd: 24,
    roomCap: 75,
    maxLines: 2,
    maxTicks: undefined,
    locale: 'en',
    metrics: METRICS,
    ...overrides,
  })
}

const PRODUCTS = [
  'Enterprise Analytics Suite',
  'Cloud Storage Plus',
  'Mobile Device Management',
  'Customer Support Portal',
  'Data Warehouse Pro',
  'Security Operations Center',
  'Marketing Automation',
  'Developer Tools Bundle',
]

const DAYS = Array.from({ length: 20 }, (_, i) => `Day ${i + 1}`)

describe('resolveMaxLabelLines', () => {
  it.each([1, 40])('保留正整数 %s', (value) => {
    expect(resolveMaxLabelLines(value)).toBe(value)
  })

  it.each([undefined, 0, -1, 2.5, Number.NaN, Number.POSITIVE_INFINITY])(
    '非法值 %s 回退默认值 2',
    (value) => {
      expect(resolveMaxLabelLines(value)).toBe(2)
    },
  )
})

describe('linesInRoom', () => {
  it.each([
    [0, 0],
    [23, 0],
    [24, 1],
    [44, 2],
    [84, 4],
  ])('%spx 空间容纳 %s 行', (room, lines) => {
    expect(linesInRoom(room, METRICS)).toBe(lines)
  })
})

describe('thinTicks', () => {
  it('按步长抽稀并保留最后一个刻度；上限为 1 时只保留首个', () => {
    const ticks = Array.from({ length: 14 }, (_, i) => i)
    expect(thinTicks(ticks, 7)).toEqual([0, 2, 4, 6, 8, 10, 13])
    expect(thinTicks(ticks, 1)).toEqual([0])
    expect(thinTicks(ticks, 20)).toEqual(ticks)
  })
})

describe('thinToSpacing', () => {
  function oracle(labels: readonly CategoryLabelInput[], spacing: number) {
    const all = labels.map((_, i) => i)
    for (let cap = all.length - 1; cap >= 1; cap--) {
      const kept = thinTicks(all, cap)
      let gap = Number.POSITIVE_INFINITY
      for (let k = 1; k < kept.length; k++)
        gap = Math.min(gap, labels[kept[k]!]!.offset - labels[kept[k - 1]!]!.offset)
      if (gap >= spacing)
        return kept
    }
    return all.slice(0, 1)
  }

  it('在均匀与非均匀刻度上与逐一枚举上限结果完全一致', () => {
    for (let count = 1; count <= 160; count++) {
      for (const step of [0.4, 1, 3.7, 9, 13.9, 14, 20]) {
        const uniform: CategoryLabelInput[] = Array.from(
          { length: count },
          (_, index) => ({
            fullText: 'x',
            text: 'x',
            truncated: false,
            offset: step * (index + 0.5),
          }),
        )
        expect(thinToSpacing(uniform, 14)).toEqual(oracle(uniform, 14))
        const uneven = uniform.map((label, i) => ({
          ...label,
          offset: label.offset + ((i * 7) % 5) * step * 0.3,
        }))
        expect(thinToSpacing(uneven, 14)).toEqual(oracle(uneven, 14))
      }
    }
  })

  it('数万分类时读取偏移次数保持近线性', () => {
    let reads = 0
    const count = 20000
    const labels = Array.from({ length: count }, (_, i) => ({
      fullText: 'x',
      text: 'x',
      truncated: false,
      get offset() {
        reads++
        return 0.0143 * (i + 0.5)
      },
    }))
    const kept = thinToSpacing(labels, 14)
    expect(kept[0]).toBe(0)
    expect(kept.at(-1)).toBe(count - 1)
    expect(kept.length).toBeLessThanOrEqual(22)
    expect(reads).toBeLessThan(20 * count)
  })
})

describe('顶边与底边布局顺序', () => {
  it('短标签单行绘制并占一行空间', () => {
    const result = plan(['Jan', 'Feb', 'Mar'], 176)
    expect(result.angle).toBe(0)
    expect(result.labels.map(label => label.lines)).toEqual([
      ['Jan'],
      ['Feb'],
      ['Mar'],
    ])
    expect(result.labels.every(label => !label.shortened)).toBe(true)
    expect(result.room).toBe(SINGLE_LINE_ROOM)
  })

  it('单行放不下时按词折行', () => {
    const result = plan(['North America', 'South America'], 80)
    expect(result.angle).toBe(0)
    expect(result.labels.map(label => label.lines)).toEqual([
      ['North', 'America'],
      ['South', 'America'],
    ])
    expect(result.labels.every(label => !label.shortened)).toBe(true)
    expect(result.room).toBe(SINGLE_LINE_ROOM + METRICS.lineHeight)
  })

  it('cjk 与泰文按词折行且不丢字', () => {
    const cjk = plan(['製品カテゴリー管理', '製品'], 48, { locale: 'ja' })
    expect(cjk.angle).toBe(0)
    expect(cjk.labels[0]!.lines.length).toBeGreaterThanOrEqual(1)
    expect(cjk.labels[0]!.lines.join('')).toContain('製品')

    const thai = plan(['สวัสดีครับ', 'ดี'], 56, { locale: 'th' })
    expect(thai.angle).toBe(0)
    expect(thai.labels[0]!.lines.join('')).toContain('สวัสดี')
  })

  it('连字符长词不从连字符拆开而是整体截断', () => {
    const result = plan(['Year-over-year', 'Jan'], 80)
    expect(result.angle).toBe(0)
    expect(result.labels[0]!.lines).toEqual(['Year-ove\u2026'])
    expect(result.labels[0]!.shortened).toBe(true)
  })

  it('超过 maxLabelLines 时在最后一行截断', () => {
    const result = plan(['North America West', 'Jan'], 80, { maxLines: 1 })
    expect(result.labels[0]!.lines).toHaveLength(1)
    expect(result.labels[0]!.lines[0]!.endsWith('\u2026')).toBe(true)
    expect(result.room).toBe(SINGLE_LINE_ROOM)
  })

  it('截断保留字符不足最小值时旋转 45 度', () => {
    const result = plan(PRODUCTS, 30)
    expect(result.angle).toBe(45)
    expect(result.labels).toHaveLength(PRODUCTS.length)
    expect(result.labels.every(label => label.lines.length === 1)).toBe(true)
  })

  it('截断后仍保留足够字符时保持水平', () => {
    const result = plan(PRODUCTS.slice(0, 2), 80)
    expect(result.angle).toBe(0)
    expect(result.labels[0]!.lines[0]).toBe('Enterprise')
    expect(result.labels[0]!.shortened).toBe(true)
  })

  it('间距收紧时增大旋转角直到相邻标签保持一行间距', () => {
    const result = plan(PRODUCTS, 16)
    expect(result.angle).toBe(90)
    expect(result.labels.length).toBeLessThanOrEqual(PRODUCTS.length)
    expect(rotationFor(20, LINE_BOX)).toBeCloseTo(53.13, 1)
    expect(rotationFor(30, LINE_BOX)).toBe(45)
    expect(rotationFor(13, LINE_BOX)).toBe(90)
  })

  it('垂直标签间距仍不足一行时才抽稀，且保留首尾标签', () => {
    const result = plan(DAYS, 10)
    expect(result.angle).toBe(90)
    const kept = result.labels.map(label => label.index)
    expect(kept[0]).toBe(0)
    expect(kept.at(-1)).toBe(19)
    for (let k = 1; k < kept.length; k++)
      expect((kept[k]! - kept[k - 1]!) * 10).toBeGreaterThanOrEqual(LINE_BOX)
    expect(kept.length).toBeLessThan(DAYS.length)
  })

  it('只能保留一个标签时保留首个', () => {
    const result = plan(['Alpha', 'Beta'], 10)
    expect(result.labels.map(label => label.index)).toEqual([0])
  })

  it('旋转标签始终留在空间上限与 SVG 左边界内', () => {
    const result = plan(PRODUCTS, 30)
    const sin = Math.sin(Math.PI / 4)
    const cos = Math.cos(Math.PI / 4)
    for (const label of result.labels) {
      expect(label.width).toBeLessThanOrEqual(74.28 + 10)
      const offset = 30 * (label.index + 0.5)
      expect(offset + 48 - (LINE_BOX / 2) * sin - label.width * cos).toBeGreaterThanOrEqual(1.99)
    }
    expect(result.room).toBeLessThanOrEqual(75.01)
  })

  it('起点 inset 很窄时优先缩短首个旋转标签', () => {
    const result = plan(PRODUCTS, 30, { insetStart: 4 })
    const cos = Math.cos(Math.PI / 4)
    const sin = Math.sin(Math.PI / 4)
    const first = result.labels[0]!
    expect(15 + 4 - first.width * cos - (LINE_BOX / 2) * sin).toBeGreaterThanOrEqual(1.99)
    expect(first.width).toBeLessThan(result.labels[3]!.width)
  })

  it('旋转预算连一个字加省略号都放不下时不画字形', () => {
    const result = plan(PRODUCTS, 30, { roomCap: 20 })
    expect(result.angle).toBe(45)
    for (const label of result.labels) {
      expect(label.lines).toEqual([])
      expect(label.shortened).toBe(true)
    }
  })

  it('省略号前不留空格', () => {
    for (const step of [16, 30, 80]) {
      for (const label of plan(PRODUCTS, step).labels) {
        for (const line of label.lines)
          expect(line).not.toMatch(/\s\u2026$/u)
      }
    }
  })

  it('空间上限连一行都放不下时不画字形也不占空间', () => {
    const result = plan(['Jan', 'Feb'], 176, { roomCap: 20 })
    for (const label of result.labels) {
      expect(label.lines).toEqual([])
      expect(label.shortened).toBe(true)
    }
    expect(result.room).toBe(0)
  })

  it('空间上限刚好放得下一行时单行平放', () => {
    const result = plan(['Jan', 'Feb'], 176, { roomCap: 24 })
    expect(result.angle).toBe(0)
    expect(result.labels.map(label => label.lines)).toEqual([['Jan'], ['Feb']])
    expect(result.room).toBeLessThanOrEqual(24)
  })

  it('所有规划结果所需的空间都不超过 roomCap', () => {
    for (const roomCap of [0, 12, 24, 30, 40, 75, 200]) {
      for (const step of [8, 16, 30, 80, 200]) {
        for (const edge of ['bottom', 'left'] as const) {
          const result = plan(PRODUCTS, step, { roomCap, edge })
          expect(result.room).toBeLessThanOrEqual(roomCap + 1e-9)
        }
      }
    }
  })

  it('顶轴与底轴使用相同的规划结果', () => {
    expect(plan(PRODUCTS, 30, { edge: 'top' })).toEqual(plan(PRODUCTS, 30))
  })
})

describe('显式 maxTicks', () => {
  it('保留 maxTicks 指定数量并直接转为垂直而不额外抽稀', () => {
    const result = plan(DAYS, 10, { maxTicks: 20 })
    expect(result.labels).toHaveLength(20)
    expect(result.angle).toBe(90)
  })

  it.each([
    [0, 20],
    [Number.NaN, 20],
    [1, 1],
    [-1, 0],
  ])('保持 legacy maxTicks %s 的行为', (maxTicks, count) => {
    expect(plan(DAYS, 40, { maxTicks }).labels).toHaveLength(count)
  })

  it('水平能放下时不再超过 maxTicks 额外抽稀', () => {
    const result = plan(DAYS, 60, { maxTicks: 7 })
    expect(result.labels.map(label => label.index)).toEqual([0, 3, 6, 9, 12, 15, 19])
    expect(result.angle).toBe(0)
  })
})

describe('legacy truncate 与空标签', () => {
  it('最少保留字符数按 truncate 后的有效字符计算', () => {
    const labels: CategoryLabelInput[] = [
      { fullText: 'Enterprise', text: 'Ent\u2026', truncated: true, offset: 40 },
      { fullText: 'Jan', text: 'Jan', truncated: false, offset: 120 },
    ]
    const result = plan([], 80, { labels })
    expect(result.angle).toBe(0)
    expect(result.labels[0]!.lines).toEqual(['Ent\u2026'])
    expect(result.labels[0]!.shortened).toBe(true)
    expect(result.labels[1]!.shortened).toBe(false)
  })

  it('进一步缩短已截断文字时不产生双省略号', () => {
    const labels = inputs(PRODUCTS, 30).map(label => ({
      ...label,
      text: `${label.text.slice(0, 12)}\u2026`,
      truncated: true,
    }))
    const result = plan([], 30, { labels })
    for (const label of result.labels)
      expect(label.lines.join('')).not.toMatch(/\u2026.*\u2026/u)
  })

  it('空标签不绘制字形也不标记为已缩短', () => {
    const result = plan(['', 'Feb', ''], 100)
    expect(result.labels[0]!.lines).toEqual([])
    expect(result.labels[0]!.shortened).toBe(false)
    expect(result.labels[1]!.lines).toEqual(['Feb'])
  })

  it('空输入返回空规划', () => {
    expect(plan([], 40)).toEqual({ labels: [], angle: 0, room: 0 })
  })
})

describe('左轴与右轴', () => {
  it('在带宽与空间内折行并截断，绝不旋转', () => {
    const result = plan(['North America', 'Jan'], 40, {
      edge: 'left',
      roomCap: 58,
    })
    expect(result.angle).toBe(0)
    expect(result.labels[0]!.lines).toEqual(['North', 'Amer\u2026'])
    expect(result.room).toBeCloseTo(METRICS.gap + 46.2 + 2, 5)
  })

  it('带宽不足一行时抽稀且保留最后一个标签', () => {
    const result = plan(DAYS, 10, { edge: 'right', roomCap: 120 })
    expect(result.angle).toBe(0)
    const kept = result.labels.map(label => label.index)
    expect(kept.at(-1)).toBe(19)
    expect(kept.length).toBeLessThan(DAYS.length)
  })

  it('单个标签带宽不足一行时不画字形', () => {
    const result = plan(['Jan'], 4, {
      edge: 'left',
      insetStart: 0,
      insetEnd: 0,
      roomCap: 60,
    })
    expect(result.labels[0]!.lines).toEqual([])
    expect(result.room).toBe(0)
  })

  it('侧边空间窄于 LABEL_OFFSET 时不画字形', () => {
    const result = plan(['Jan', 'Feb'], 30, { edge: 'left', roomCap: 6 })
    for (const label of result.labels)
      expect(label.lines).toEqual([])
    expect(result.room).toBe(0)
  })

  it('每个带宽刚好容纳一行时不抽稀', () => {
    const result = plan(DAYS, 17, { edge: 'left', roomCap: 120 })
    expect(result.labels).toHaveLength(DAYS.length)
  })
})

describe('rtl 与 bidi 方向辅助', () => {
  it('单向文字取自身方向，混排返回 undefined 以沿用页面方向', () => {
    expect(categoryLabelDirection('North America')).toBe('ltr')
    expect(categoryLabelDirection('المبيعات')).toBe('rtl')
    expect(categoryLabelDirection('מכירות')).toBe('rtl')
    expect(categoryLabelDirection('Sales المبيعات')).toBeUndefined()
  })

  it('按物理端与文字方向映射 SVG text-anchor', () => {
    expect(categoryLabelTextAnchor('right', 'ltr')).toBe('end')
    expect(categoryLabelTextAnchor('right', 'rtl')).toBe('start')
    expect(categoryLabelTextAnchor('left', 'ltr')).toBe('start')
    expect(categoryLabelTextAnchor('left', 'rtl')).toBe('end')
    expect(categoryLabelTextAnchor('right', undefined)).toBeUndefined()
    expect(categoryLabelTextAnchor('left', undefined)).toBeUndefined()
  })
})

describe('categoryLabelTargets 命中区域几何', () => {
  it('底边旋转标签以末端为旋转原点逆时针旋转', () => {
    const labels = inputs(PRODUCTS, 30)
    const result = plan([], 30, { edge: 'bottom', labels })
    const targets = categoryLabelTargets(result, labels, 'bottom', 'x-axis', METRICS)
    expect(targets.length).toBeGreaterThan(0)
    const first = targets[0]!
    expect(first.key).toBe('x-axis-0')
    expect(first.text).toBe(PRODUCTS[0])
    expect(first.box.height).toBe(LINE_BOX)
    expect(first.box.y).toBe(METRICS.gap - LINE_BOX / 2)
    expect(first.box.x).toBeCloseTo(labels[0]!.offset - first.box.width, 5)
    expect(first.rotation).toEqual({
      angle: -result.angle,
      originX: first.box.width,
      originY: LINE_BOX / 2,
    })
  })

  it('顶边旋转标签使用正角度顺时针旋转', () => {
    const labels = inputs(PRODUCTS, 30)
    const result = plan([], 30, { edge: 'top', labels })
    const targets = categoryLabelTargets(result, labels, 'top', 'top-axis', METRICS)
    const first = targets[0]!
    expect(first.box.y).toBe(-METRICS.gap - LINE_BOX / 2)
    expect(first.rotation?.angle).toBe(result.angle)
  })

  it('水平缩短标签和侧轴缩短标签不带旋转信息', () => {
    const bottomLabels = inputs(['Year-over-year', 'Jan'], 80)
    const bottomPlan = plan([], 80, { edge: 'bottom', labels: bottomLabels })
    const bottomTargets = categoryLabelTargets(bottomPlan, bottomLabels, 'bottom', 'b', METRICS)
    expect(bottomTargets).toHaveLength(1)
    expect(bottomTargets[0]!.rotation).toBeUndefined()
    expect(bottomTargets[0]!.box.y).toBe(METRICS.gap)

    const topTargets = categoryLabelTargets(bottomPlan, bottomLabels, 'top', 't', METRICS)
    expect(topTargets[0]!.box.y).toBe(-METRICS.gap - LINE_BOX)

    const leftLabels = inputs(['North America', 'Jan'], 40)
    const leftPlan = plan([], 40, { edge: 'left', roomCap: 58, labels: leftLabels })
    const leftTargets = categoryLabelTargets(leftPlan, leftLabels, 'left', 'l', METRICS)
    expect(leftTargets).toHaveLength(1)
    expect(leftTargets[0]!.box.x).toBeCloseTo(-METRICS.gap - leftTargets[0]!.box.width, 5)
    expect(leftTargets[0]!.box.height).toBe(METRICS.lineHeight + LINE_BOX)

    const rightTargets = categoryLabelTargets(leftPlan, leftLabels, 'right', 'r', METRICS)
    expect(rightTargets[0]!.box.x).toBe(METRICS.gap)
  })

  it('忽略未缩短或没有绘制字形的标签', () => {
    const labels = inputs(['Jan', 'Feb'], 30)
    const emptyPlan = plan([], 30, { roomCap: 20, labels })
    expect(categoryLabelTargets(emptyPlan, labels, 'bottom', 'empty', METRICS)).toEqual([])
  })
})
