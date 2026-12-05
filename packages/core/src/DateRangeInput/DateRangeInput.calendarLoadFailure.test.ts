import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import DateRangeInput from './DateRangeInput.vue'
import { isRangeCalendarLoaded, loadRangeCalendar } from './rangeCalendarLoader.js'

vi.mock('./RangeCalendar.vue', () => {
  throw new Error('offline')
})

afterEach(() => {
  document.body.innerHTML = ''
})

describe('dateRangeInput 月历加载失败', () => {
  it('不打开弹层，警告一次，下一次意图重新请求', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const wrapper = mount(DateRangeInput, { attachTo: document.body, props: { label: 'Period', modelValue: null } })
    const trigger = wrapper.get('.astryx-date-range-trigger')
    await trigger.trigger('click')
    await expect(loadRangeCalendar()).resolves.toBe(false)
    await nextTick()
    expect(document.querySelector('.astryx-date-range-calendar')).toBeNull()
    expect(trigger.attributes('aria-expanded')).not.toBe('true')
    expect(isRangeCalendarLoaded()).toBe(false)
    await expect(loadRangeCalendar()).resolves.toBe(false)
    expect(warn.mock.calls.filter(call => String(call[0]).includes('calendar could not load'))).toHaveLength(1)
    warn.mockRestore()
  })
})
