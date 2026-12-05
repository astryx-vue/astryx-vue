import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import DateRangeInput from './DateRangeInput.vue'
import { isRangeCalendarLoaded, loadRangeCalendar, rangeCalendar } from './rangeCalendarLoader.js'

/** 弹层里的月历等字段第一次有打开的意图才加载；加载前要求的打开等加载好再打开。 */

beforeEach(() => {
  rangeCalendar.value = null
})

afterEach(() => {
  document.body.innerHTML = ''
})

function mountField(props: Record<string, unknown> = {}) {
  return mount(DateRangeInput, { attachTo: document.body, props: { label: 'Period', modelValue: null, ...props } })
}

function calendar(): Element | null {
  return document.querySelector('.astryx-date-range-calendar')
}

function pointerEvent(type: string, pointerType: string): Event {
  const event = new Event(type, { bubbles: true })
  Object.defineProperty(event, 'pointerType', { value: pointerType })
  return event
}

describe('dateRangeInput 按需加载月历', () => {
  it('只放着字段不加载月历', async () => {
    mountField()
    await nextTick()
    expect(isRangeCalendarLoaded()).toBe(false)
  })

  // 放在第一次加载月历模块的位置：模块还没进缓存，加载要等一会儿。
  it('加载前按下打开，按钮仍是关着的，加载好才连着月历一起打开', async () => {
    const wrapper = mountField()
    const trigger = wrapper.get('.astryx-date-range-trigger')
    await trigger.trigger('click')
    expect(calendar()).toBeNull()
    expect(trigger.attributes('aria-expanded')).not.toBe('true')
    await vi.waitFor(() => expect(calendar()).not.toBeNull())
  })

  it('鼠标移进字段就开始加载，手指移进来不算', async () => {
    const wrapper = mountField()
    const field = wrapper.get('.astryx-date-range-input').element
    field.dispatchEvent(pointerEvent('pointerenter', 'touch'))
    await new Promise(resolve => setTimeout(resolve, 20))
    expect(isRangeCalendarLoaded()).toBe(false)
    field.dispatchEvent(pointerEvent('pointerenter', 'mouse'))
    await vi.waitFor(() => expect(isRangeCalendarLoaded()).toBe(true))
  })

  it('聚焦按钮就开始加载', async () => {
    const wrapper = mountField()
    ;(wrapper.get('.astryx-date-range-trigger').element as HTMLButtonElement).focus()
    await vi.waitFor(() => expect(isRangeCalendarLoaded()).toBe(true))
  })

  it('加载期间在字段外按下就放弃打开', async () => {
    const wrapper = mountField()
    await wrapper.get('.astryx-date-range-trigger').trigger('click')
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    await loadRangeCalendar()
    await nextTick()
    await nextTick()
    expect(calendar()).toBeNull()
  })

  it('加载期间按 Escape 就放弃打开', async () => {
    const wrapper = mountField()
    const trigger = wrapper.get('.astryx-date-range-trigger')
    await trigger.trigger('click')
    await trigger.trigger('keydown', { key: 'Escape' })
    await loadRangeCalendar()
    await nextTick()
    await nextTick()
    expect(calendar()).toBeNull()
  })

  it('加载期间卸载的字段什么都不打开', async () => {
    const wrapper = mountField()
    await wrapper.get('.astryx-date-range-trigger').trigger('click')
    wrapper.unmount()
    await loadRangeCalendar()
    await nextTick()
    expect(calendar()).toBeNull()
  })
})
