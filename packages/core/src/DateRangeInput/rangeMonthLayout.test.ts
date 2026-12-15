import { describe, expect, it } from 'vitest'
import { calendarMonthOf } from '../utils/calendarSystem.js'
import { monthAtOffset, monthOffsets, monthWeekCount, mountedMonths, sheetMonths } from './rangeMonthLayout.js'

const TODAY = new Date(2026, 5, 15)

function openMonth(options: Parameters<typeof sheetMonths>[0]): string {
  const { rows, openRow } = sheetMonths(options)
  const month = rows.monthAt(openRow).start
  return `${month.year}-${month.month}`
}

describe('sheetMonths', () => {
  it('打开在范围起点所在的月，没有值时是今天所在的月', () => {
    expect(openMonth({ calendar: 'gregory', value: { start: '2026-03-02', end: '2026-04-09' }, columns: 1, today: TODAY })).toBe('2026-3')
    expect(openMonth({ calendar: 'gregory', value: null, columns: 1, today: TODAY })).toBe('2026-6')
  })

  it('今天在 min 之前时打开在 min 所在的月', () => {
    expect(openMonth({ calendar: 'gregory', value: null, min: '2027-02-10', columns: 1, today: TODAY })).toBe('2027-2')
  })

  it('并排两个月时往前挪一个月，第二列不会整个落在 max 之后', () => {
    expect(openMonth({ calendar: 'gregory', value: null, max: '2026-06-30', columns: 2, today: TODAY })).toBe('2026-5')
    expect(openMonth({ calendar: 'gregory', value: null, max: '2026-06-30', columns: 1, today: TODAY })).toBe('2026-6')
  })

  it('月份从 min 所在的月排到 max 所在的月；值在界限外时延伸到它', () => {
    const bounded = sheetMonths({ calendar: 'gregory', value: null, min: '2026-01-05', max: '2026-12-20', columns: 1, today: TODAY })
    expect(bounded.rows.count).toBe(12)
    const outside = sheetMonths({ calendar: 'gregory', value: { start: '2025-11-01', end: '2025-11-03' }, min: '2026-01-05', max: '2026-12-20', columns: 1, today: TODAY })
    expect(outside.rows.monthAt(0).start).toMatchObject({ year: 2025, month: 11 })
    expect(outside.openRow).toBe(0)
  })

  it('没有界限的一头从打开的月份起排五十年', () => {
    const { rows, openRow } = sheetMonths({ calendar: 'gregory', value: null, columns: 1, today: TODAY })
    expect(openRow).toBe(600)
    expect(rows.count).toBe(1201)
  })

  it('并排时最后一个月不进第一列', () => {
    const { rows, openRow } = sheetMonths({ calendar: 'gregory', value: { start: '2026-12-01', end: '2026-12-03' }, max: '2026-12-31', min: '2026-01-01', columns: 2, today: TODAY })
    expect(openRow).toBe(rows.count - 2)
  })

  it('按字段的历法排月份', () => {
    const { rows, openRow } = sheetMonths({ calendar: 'persian', value: { start: '2026-03-25', end: '2026-03-30' }, columns: 1, today: TODAY })
    expect(rows.monthAt(openRow)).toEqual(calendarMonthOf('persian', { year: 2026, month: 3, day: 25 }))
  })
})

describe('monthWeekCount', () => {
  it('只算这个月需要的周数', () => {
    // 2026 年 2 月从周日开始，28 天，周日起排正好四周；周一起排要五周。
    const february = calendarMonthOf('gregory', { year: 2026, month: 2, day: 1 })
    expect(monthWeekCount(february, 0)).toBe(4)
    expect(monthWeekCount(february, 1)).toBe(5)
    // 2026 年 8 月从周六开始，31 天，周日起排要六周。
    expect(monthWeekCount(calendarMonthOf('gregory', { year: 2026, month: 8, day: 1 }), 0)).toBe(6)
  })
})

describe('竖排月份的位置', () => {
  it('每个月是标题加上它的周数', () => {
    expect(monthOffsets([4, 5, 6], 40, 50)).toEqual([0, 240, 530, 870])
  })

  it('按偏移找到月份，超出两头时取首尾', () => {
    const offsets = monthOffsets([4, 5, 6], 40, 50)
    expect(monthAtOffset(offsets, -10)).toBe(0)
    expect(monthAtOffset(offsets, 239)).toBe(0)
    expect(monthAtOffset(offsets, 240)).toBe(1)
    expect(monthAtOffset(offsets, 869)).toBe(2)
    expect(monthAtOffset(offsets, 5000)).toBe(2)
  })

  it('看得见的月份两边多挂几个，焦点所在的月份滚远了也留着', () => {
    expect(mountedMonths(5, 6, 100, 1, null)).toEqual([4, 5, 6, 7])
    expect(mountedMonths(0, 1, 3, 2, null)).toEqual([0, 1, 2])
    expect(mountedMonths(5, 6, 100, 1, 40)).toEqual([4, 5, 6, 7, 40])
  })
})
