import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { installMatchMedia } from '../composables/testing/fakeMatchMedia.js'
import DateTimeInput from './DateTimeInput.vue'

const BAD_DATES = ['2026-02-30', '2026-04-31', '2026-13-01', '2026-00-10', '0000-01-01', 'not a date']
const PRESENTATIONS = ['popover', 'bottom-sheet', 'adaptive-bottom-sheet'] as const

function ensureDialogModalApi(): void {
  const proto = HTMLDialogElement.prototype as unknown as Record<string, unknown>
  if (typeof proto.showModal === 'function')
    return
  proto.showModal = function (this: HTMLDialogElement) {
    this.setAttribute('open', '')
  }
  proto.close = function (this: HTMLDialogElement) {
    this.removeAttribute('open')
  }
}

function mountField(modelValue: string | null, presentation: typeof PRESENTATIONS[number] = 'popover', bounds: Record<string, string> = {}) {
  installMatchMedia(query => presentation === 'adaptive-bottom-sheet' && query.includes('pointer: coarse'))
  return mount(DateTimeInput, {
    attachTo: document.body,
    props: { label: 'Meeting', modelValue, presentation, hasClear: true, ...bounds },
  })
}

function inputValues(wrapper: ReturnType<typeof mountField>): string[] {
  return wrapper.findAll('input').map(input => (input.element as HTMLInputElement).value)
}

async function openPickers(wrapper: ReturnType<typeof mountField>, presentation: typeof PRESENTATIONS[number]): Promise<void> {
  if (presentation === 'bottom-sheet' || presentation === 'adaptive-bottom-sheet') {
    for (const segment of wrapper.findAll('.astryx-date-touch-segment')) {
      await segment.trigger('click')
      await nextTick()
      await wrapper.findAll('[role="tab"]')[0]?.trigger('click')
      await nextTick()
    }
    return
  }
  await wrapper.findAll('input')[0]?.trigger('click')
  await nextTick()
}

afterEach(() => {
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

describe.each(PRESENTATIONS)('dateTimeInput 非法值（%s）', (presentation) => {
  const usesSheet = presentation === 'bottom-sheet' || presentation === 'adaptive-bottom-sheet'

  it.each(BAD_DATES)('把 %s 显示为空，打开选择器也不抛错', async (value) => {
    ensureDialogModalApi()
    const wrapper = mountField(`${value}T14:30`, presentation)
    if (usesSheet) {
      expect(wrapper.findAll('.astryx-date-touch-segment')[0]?.text()).toContain('Select a date')
      expect(wrapper.findAll('.astryx-date-touch-segment')[1]?.text()).toContain('Select a time')
    }
    else {
      expect(inputValues(wrapper)).toEqual(['', ''])
    }
    expect(wrapper.find('button[class*="clear"]').exists()).toBe(false)
    await openPickers(wrapper, presentation)
    wrapper.unmount()
  })

  it.each(['2026-01-01T25:00', '2026-01-01T10:61', '2026-01-05T10:00:00+02:00'])('保留 %s 的合法日期，清空坏时间', async (value) => {
    ensureDialogModalApi()
    const wrapper = mountField(value, presentation)
    if (usesSheet) {
      expect(wrapper.findAll('.astryx-date-touch-segment')[0]?.find('span').attributes('data-placeholder')).toBeUndefined()
      expect(wrapper.findAll('.astryx-date-touch-segment')[0]?.text()).not.toContain('Select a date')
      expect(wrapper.findAll('.astryx-date-touch-segment')[1]?.text()).toContain('Select a time')
    }
    else {
      expect(inputValues(wrapper)[0]).not.toBe('')
      expect(inputValues(wrapper)[1]).toBe('')
    }
    await openPickers(wrapper, presentation)
    wrapper.unmount()
  })

  it('非法 min/max 不再禁用日期或时间边界', async () => {
    ensureDialogModalApi()
    const wrapper = mountField('2026-02-01T10:00', presentation, {
      min: '2026-02-30T09:00',
      max: '2026-13-01T17:00',
    })
    await openPickers(wrapper, presentation)
    const disabledDays = [...document.querySelectorAll('.astryx-calendar-cell.is-disabled:not(.is-other-month), button[data-date].is-disabled:not(.is-other-month)')]
    expect(disabledDays).toEqual([])
    const timeInput = wrapper.find('input[type="time"]')
    if (timeInput.exists()) {
      expect(timeInput.attributes('min')).toBeUndefined()
      expect(timeInput.attributes('max')).toBeUndefined()
    }
    wrapper.unmount()
  })
})

describe('dateTimeInput 真实日期校验', () => {
  it.each([
    ['2024-02-29T09:00', true],
    ['2025-02-29T09:00', false],
    ['2026-02-28T09:00', true],
  ])('%s 是否保留：%s', (value, valid) => {
    const wrapper = mountField(value)
    expect((wrapper.findAll('input')[0]?.element as HTMLInputElement).value !== '').toBe(valid)
    wrapper.unmount()
  })
})
