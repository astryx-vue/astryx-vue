/**
 * @file TouchMonthGrid.test.ts
 * @input vitest (happy-dom)，TouchMonthGrid.vue
 * @output 已选日期从外面换了，这个月的 Tab 停靠点跟着落到新选的那天
 * @position 测试；手指下月历（MonthPager、TouchMonthScroller）的单月格子
 */

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import { calendarMonthOf } from '../utils/calendarSystem.js'
import TouchMonthGrid from './TouchMonthGrid.vue'

function tabStop(wrapper: ReturnType<typeof mount>): string | undefined {
  return wrapper.findAll('[data-date]').find(day => day.attributes('tabindex') === '0')?.attributes('data-date')
}

describe('touchMonthGrid 的 Tab 停靠点', () => {
  it('跟着已选日期走', async () => {
    const wrapper = mount(TouchMonthGrid, {
      props: {
        calendar: 'gregory',
        month: calendarMonthOf('gregory', { year: 2026, month: 3, day: 1 }),
        selected: new Date(2026, 2, 10),
        today: new Date(2026, 2, 1),
      },
    })
    expect(tabStop(wrapper)).toBe('2026-03-10')
    await wrapper.setProps({ selected: new Date(2026, 2, 24) })
    await nextTick()
    expect(tabStop(wrapper)).toBe('2026-03-24')
  })

  it('新选的日子不在这个月时，停靠点留在原处', async () => {
    const wrapper = mount(TouchMonthGrid, {
      props: {
        calendar: 'gregory',
        month: calendarMonthOf('gregory', { year: 2026, month: 3, day: 1 }),
        selected: new Date(2026, 2, 10),
        today: new Date(2026, 2, 1),
      },
    })
    await wrapper.setProps({ selected: new Date(2026, 3, 2) })
    await nextTick()
    expect(tabStop(wrapper)).toBe('2026-03-10')
  })
})
