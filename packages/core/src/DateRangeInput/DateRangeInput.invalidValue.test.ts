import { mount } from '@vue/test-utils'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { installMatchMedia } from '../composables/testing/fakeMatchMedia.js'
import DateRangeInput from './DateRangeInput.vue'
import { loadRangeCalendar, rangeSheetLoader } from './rangeCalendarLoader.js'

const BAD_DATES = ['2026-02-30', '2026-04-31', '2026-13-01', '2026-00-10', '0000-01-01', 'not a date']
const PRESENTATIONS = ['popover', 'bottom-sheet', 'adaptive-bottom-sheet'] as const

function ensureDialogModalApi(): void {
  const proto = HTMLDialogElement.prototype as unknown as Record<string, unknown>
  if (typeof proto.showModal === 'function')
    return
  Object.defineProperty(proto, 'open', {
    configurable: true,
    get(this: HTMLDialogElement) {
      return this.hasAttribute('open')
    },
    set(this: HTMLDialogElement, value: boolean) {
      if (value)
        this.setAttribute('open', '')
      else
        this.removeAttribute('open')
    },
  })
  proto.showModal = function (this: HTMLDialogElement) {
    this.setAttribute('open', '')
  }
  proto.close = function (this: HTMLDialogElement) {
    this.removeAttribute('open')
  }
}

beforeAll(async () => {
  ensureDialogModalApi()
  await Promise.all([loadRangeCalendar(), rangeSheetLoader.load()])
})

afterEach(() => {
  document.body.innerHTML = ''
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

function mountField(modelValue: { start: string, end: string } | null, presentation: typeof PRESENTATIONS[number], bounds: Record<string, string> = {}) {
  installMatchMedia(query => presentation === 'adaptive-bottom-sheet' && query.includes('pointer: coarse'))
  return mount(DateRangeInput, {
    attachTo: document.body,
    props: { label: 'Stay', modelValue, presentation, ...bounds },
  })
}

async function open(wrapper: ReturnType<typeof mountField>): Promise<void> {
  await wrapper.get('.astryx-date-range-trigger').trigger('click')
  await nextTick()
  await nextTick()
}

describe.each(PRESENTATIONS)('dateRangeInput 非法值（%s）', (presentation) => {
  it.each(BAD_DATES)('起点为 %s 时整个范围显示为空', async (bad) => {
    const wrapper = mountField({ start: bad, end: '2026-03-08' }, presentation)
    expect(wrapper.get('.astryx-date-range-value').text()).toBe('Select date range')
    expect(wrapper.find('button[class*="clear"]').exists()).toBe(false)
    await open(wrapper)
    wrapper.unmount()
  })

  it.each(BAD_DATES)('终点为 %s 时整个范围显示为空', async (bad) => {
    const wrapper = mountField({ start: '2026-03-01', end: bad }, presentation)
    expect(wrapper.get('.astryx-date-range-value').text()).toBe('Select date range')
    expect(wrapper.find('button[class*="clear"]').exists()).toBe(false)
    await open(wrapper)
    wrapper.unmount()
  })

  it.each(BAD_DATES)('非法 min/max %s 失效，合法范围仍可打开和选择', async (bad) => {
    const wrapper = mountField({ start: '2026-02-01', end: '2026-02-05' }, presentation, { min: bad, max: bad })
    await open(wrapper)
    expect(document.querySelector('.astryx-date-range-calendar, .astryx-date-range-sheet')).not.toBeNull()
    const disabledDays = [...document.querySelectorAll('.astryx-calendar-cell.is-disabled, button[data-date].is-disabled')]
    expect(disabledDays).toEqual([])
    wrapper.unmount()
  })
})
