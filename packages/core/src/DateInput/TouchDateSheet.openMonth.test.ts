import { mount } from '@vue/test-utils'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import DateTimeInput from '../DateTimeInput/DateTimeInput.vue'
import DateInput from './DateInput.vue'

beforeAll(() => {
  const proto = HTMLDialogElement.prototype as unknown as Record<string, unknown>
  if (typeof proto.showModal === 'function')
    return
  proto.showModal = function (this: HTMLDialogElement) {
    this.setAttribute('open', '')
  }
  proto.close = function (this: HTMLDialogElement) {
    this.removeAttribute('open')
  }
})

afterEach(() => {
  document.body.innerHTML = ''
})

function shownMonth(): string | undefined {
  return document.querySelector('.astryx-date-touch-title')?.textContent?.trim()
}

function selectedDay(): string | null {
  return document.querySelector('.astryx-date-touch-grid .is-selected')?.getAttribute('data-date') ?? null
}

/** 月份网格里唯一的 Tab 停靠点，落在网格真正挂在的那个月。 */
function tabStopDay(): string | null {
  return document.querySelector('.astryx-date-touch-grid [tabindex="0"]')?.getAttribute('data-date') ?? null
}

async function browseNext(): Promise<void> {
  document.querySelector<HTMLButtonElement>('.astryx-date-touch-arrow[aria-label="Next month"]')?.click()
  await nextTick()
}

async function saveSheet(): Promise<void> {
  const save = document.querySelector<HTMLButtonElement>('.astryx-date-touch-save')
  save?.click()
  await nextTick()
}

describe('dateInput 触屏面板每次打开的月份', () => {
  function mountField(props: Record<string, unknown> = {}) {
    return mount(DateInput, {
      attachTo: document.body,
      props: { label: 'Due', presentation: 'bottom-sheet', modelValue: null, ...props },
    })
  }

  async function open(wrapper: ReturnType<typeof mountField>): Promise<void> {
    await wrapper.get('input.astryx-date-input-field').trigger('click')
    await nextTick()
  }

  it('挂载后才设置的值：打开时显示值所在的月并选中那一天', async () => {
    const wrapper = mountField()
    await nextTick()
    await wrapper.setProps({ modelValue: new Date(2031, 5, 20) })
    await open(wrapper)
    expect(shownMonth()).toBe('June 2031')
    expect(selectedDay()).toBe('2031-06-20')
    expect(tabStopDay()).toBe('2031-06-20')
  })

  it('重新打开回到值所在的月，不停在上次翻到的月', async () => {
    const wrapper = mountField({ modelValue: new Date(2031, 5, 20) })
    await open(wrapper)
    await browseNext()
    await browseNext()
    expect(shownMonth()).toBe('August 2031')
    await saveSheet()
    await open(wrapper)
    expect(shownMonth()).toBe('June 2031')
    expect(tabStopDay()).toBe('2031-06-20')
  })

  it('同一个月里改了值，下次打开网格也挂在新的那一天', async () => {
    const wrapper = mountField({ modelValue: new Date(2031, 5, 3) })
    await open(wrapper)
    await saveSheet()
    await wrapper.setProps({ modelValue: new Date(2031, 5, 20) })
    await open(wrapper)
    expect(selectedDay()).toBe('2031-06-20')
    expect(tabStopDay()).toBe('2031-06-20')
  })

  it('值在 min～max 之外时打开最近的边界月，不选中任何一天', async () => {
    const wrapper = mountField({
      modelValue: new Date(2031, 0, 15),
      min: new Date(2031, 3, 10),
      max: new Date(2031, 8, 10),
    })
    await open(wrapper)
    expect(shownMonth()).toBe('April 2031')
    expect(selectedDay()).toBeNull()
  })

  it('打开着的面板不跟着值改变换月', async () => {
    const wrapper = mountField({ modelValue: new Date(2031, 5, 20) })
    await open(wrapper)
    await wrapper.setProps({ modelValue: new Date(2032, 1, 2) })
    expect(shownMonth()).toBe('June 2031')
  })

  it('每次打开都回到日历，不停在月份年份滚轮上', async () => {
    const wrapper = mountField({ modelValue: new Date(2031, 5, 20) })
    await open(wrapper)
    document.querySelector<HTMLButtonElement>('.astryx-date-touch-title')?.click()
    await nextTick()
    expect(document.querySelector('[role="listbox"][aria-label="Month"]')).not.toBeNull()
    wrapper.findComponent({ name: 'AstryxBottomSheet' }).vm.$emit('update:isOpen', false)
    await nextTick()
    await open(wrapper)
    expect(document.querySelector('[role="listbox"][aria-label="Month"]')).toBeNull()
    expect(shownMonth()).toBe('June 2031')
  })
})

describe('dateTimeInput 触屏面板每次打开的月份', () => {
  it('挂载后才设置的值、上次翻走的月，重新打开都回到值所在的月', async () => {
    const wrapper = mount(DateTimeInput, {
      attachTo: document.body,
      props: { label: 'Meeting', presentation: 'bottom-sheet', modelValue: null },
    })
    await nextTick()
    await wrapper.setProps({ modelValue: '2031-06-20T09:30' })
    const dateSegment = wrapper.get('.astryx-date-touch-segment')
    await dateSegment.trigger('click')
    await nextTick()
    expect(shownMonth()).toBe('June 2031')
    expect(selectedDay()).toBe('2031-06-20')
    await browseNext()
    expect(shownMonth()).toBe('July 2031')
    wrapper.findComponent({ name: 'AstryxBottomSheet' }).vm.$emit('update:isOpen', false)
    await nextTick()
    await dateSegment.trigger('click')
    await nextTick()
    expect(shownMonth()).toBe('June 2031')
    expect(tabStopDay()).toBe('2031-06-20')
  })
})
