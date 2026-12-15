import type { VueWrapper } from '@vue/test-utils'
import { renderToString } from '@vue/server-renderer'
import { mount } from '@vue/test-utils'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { createSSRApp, h, nextTick } from 'vue'
import { resetLiveRegionsForTest } from '../composables/internal/announce.js'
import { installMatchMedia } from '../composables/testing/fakeMatchMedia.js'
import DateRangeInput from './DateRangeInput.vue'
import { loadRangeCalendar, rangeSheetLoader } from './rangeCalendarLoader.js'

/** jsdom 的 dialog 没有模态接口时补一个最小的。 */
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

/** 主指针粗细，以及视口是否紧凑。 */
function usePointer(pointer: 'coarse' | 'fine', compact = true): void {
  installMatchMedia(query => (pointer === 'coarse' && query.includes('pointer: coarse')) || (compact && query.startsWith('(width <')))
}

beforeAll(async () => {
  ensureDialogModalApi()
  await Promise.all([loadRangeCalendar(), rangeSheetLoader.load()])
})

afterEach(() => {
  resetLiveRegionsForTest()
  document.body.innerHTML = ''
  vi.unstubAllGlobals()
})

const MARCH = { start: '2026-03-02', end: '2026-03-09' }

function mountField(props: Record<string, unknown> = {}): VueWrapper {
  return mount(DateRangeInput, { attachTo: document.body, props: { label: 'Stay', modelValue: MARCH, ...props } })
}

async function open(wrapper: VueWrapper): Promise<void> {
  await wrapper.get('.astryx-date-range-trigger').trigger('click')
  await nextTick()
  await nextTick()
}

function sheet(): HTMLDialogElement | null {
  return document.querySelector<HTMLDialogElement>('dialog[open]')
}

function day(iso: string): HTMLButtonElement {
  const button = sheet()?.querySelector<HTMLButtonElement>(`button[data-date="${iso}"]`)
  if (button == null)
    throw new Error(`${iso} is not mounted`)
  return button
}

function apply(): HTMLButtonElement {
  const button = [...(sheet()?.querySelectorAll<HTMLButtonElement>('button') ?? [])].find(item => item.textContent?.trim() === 'Apply')
  if (button == null)
    throw new Error('no Apply')
  return button
}

async function click(element: HTMLElement): Promise<void> {
  element.click()
  await nextTick()
  await nextTick()
}

describe('dateRangeInput 的呈现方式', () => {
  it('默认在粗指针下打开底部面板，触发按钮标成打开对话框', async () => {
    usePointer('coarse')
    const wrapper = mountField()
    const trigger = wrapper.get('.astryx-date-range-trigger')
    expect(trigger.attributes('aria-haspopup')).toBe('dialog')
    await open(wrapper)
    expect(sheet()?.getAttribute('aria-label')).toBe('Stay')
    expect(sheet()?.querySelector('.astryx-date-range-sheet-title')?.textContent?.trim()).toBe('Stay')
    expect(trigger.attributes('aria-expanded')).toBe('true')
    expect(document.querySelector('.astryx-date-range-calendar')).toBeNull()
  })

  it('平板大小的粗指针屏幕也用底部面板：看指针，不看宽度', async () => {
    usePointer('coarse', false)
    const wrapper = mountField()
    await open(wrapper)
    expect(sheet()?.querySelector('.astryx-date-range-sheet')).not.toBeNull()
  })

  it('默认在细指针下仍是弹层', async () => {
    usePointer('fine')
    const wrapper = mountField()
    await open(wrapper)
    await vi.waitFor(() => expect(document.querySelector('.astryx-date-range-calendar')).not.toBeNull())
    expect(sheet()).toBeNull()
  })

  it('presentation="popover" 在粗指针下也是弹层', async () => {
    usePointer('coarse')
    const wrapper = mountField({ presentation: 'popover' })
    await open(wrapper)
    await vi.waitFor(() => expect(document.querySelector('.astryx-date-range-calendar')).not.toBeNull())
    expect(sheet()).toBeNull()
  })

  it('presentation="bottom-sheet" 在细指针下也是底部面板', async () => {
    usePointer('fine')
    const wrapper = mountField({ presentation: 'bottom-sheet' })
    await open(wrapper)
    expect(sheet()?.querySelector('.astryx-date-range-sheet')).not.toBeNull()
    expect(document.querySelector('.astryx-date-range-calendar')).toBeNull()
  })

  it.each(['adaptive-bottom-sheet', 'popover', 'bottom-sheet'])('服务端渲染只有关着的字段，没有面板：%s', async (presentation) => {
    const html = await renderToString(createSSRApp({ render: () => h(DateRangeInput, { label: 'Stay', modelValue: MARCH, presentation } as never) }))
    expect(html).toContain('astryx-date-range-trigger')
    expect(html).not.toContain('<dialog')
    expect(html).not.toContain('astryx-date-range-sheet')
  })
})

describe('dateRangeInput 底部面板选范围', () => {
  it('两次点选只改草稿，按「应用」才报出按日期排好的范围并收起', async () => {
    usePointer('coarse')
    const wrapper = mountField()
    await open(wrapper)
    await click(day('2026-03-20'))
    expect(day('2026-03-20').classList.contains('is-selected')).toBe(true)
    expect(day('2026-03-02').classList.contains('is-selected')).toBe(false)
    expect(apply().getAttribute('aria-disabled')).toBe('true')
    await click(day('2026-03-12'))
    expect(day('2026-03-15').classList.contains('is-in-range')).toBe(true)
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(sheet()).not.toBeNull()
    await click(apply())
    expect(wrapper.emitted('update:modelValue')).toEqual([[{ start: '2026-03-12', end: '2026-03-20' }]])
    expect(wrapper.emitted('change')).toEqual([[{ start: '2026-03-12', end: '2026-03-20' }]])
    expect(sheet()).toBeNull()
  })

  it('草稿和原值一样时「应用」只收起，不报', async () => {
    usePointer('coarse')
    const wrapper = mountField()
    await open(wrapper)
    expect(apply().getAttribute('aria-disabled')).toBeNull()
    await click(apply())
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(wrapper.emitted('change')).toBeUndefined()
    expect(sheet()).toBeNull()
  })

  it('没有值也没有草稿时「应用」可聚焦但不可用，按了什么都不做', async () => {
    usePointer('coarse')
    const wrapper = mountField({ modelValue: null })
    await open(wrapper)
    const button = apply()
    expect(button.hasAttribute('disabled')).toBe(false)
    expect(button.getAttribute('aria-disabled')).toBe('true')
    await click(button)
    expect(sheet()).not.toBeNull()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('不按「应用」关掉面板就丢掉草稿，字段保持原值，再打开从原值开始', async () => {
    usePointer('coarse')
    const wrapper = mountField()
    await open(wrapper)
    await click(day('2026-03-20'))
    await click(day('2026-03-25'))
    sheet()?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await nextTick()
    await nextTick()
    expect(sheet()).toBeNull()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    await open(wrapper)
    expect(day('2026-03-02').classList.contains('is-range-start')).toBe(true)
    expect(day('2026-03-20').classList.contains('is-selected')).toBe(false)
  })

  it('标着起点时 Escape 只放掉起点，面板留着', async () => {
    usePointer('coarse')
    const wrapper = mountField()
    await open(wrapper)
    await click(day('2026-03-20'))
    day('2026-03-20').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
    await nextTick()
    expect(sheet()).not.toBeNull()
    expect(day('2026-03-20').classList.contains('is-selected')).toBe(false)
    expect(day('2026-03-02').classList.contains('is-range-start')).toBe(true)
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('预设是标题下面的一行，点了只填草稿，按「应用」才写回', async () => {
    usePointer('coarse')
    const wrapper = mountField({
      presets: [
        { label: 'Spring break', getRange: () => ({ start: '2026-03-14', end: '2026-03-22' }) },
        { label: 'Too early', getRange: () => ({ start: '2020-01-01', end: '2020-01-05' }) },
      ],
      min: '2026-01-01',
    })
    await open(wrapper)
    const group = sheet()?.querySelector('.astryx-date-range-presets[data-layout="row"]')
    expect(group?.getAttribute('role')).toBe('group')
    const [spring, early] = [...(group?.querySelectorAll<HTMLButtonElement>('.astryx-date-range-preset') ?? [])]
    expect(early?.getAttribute('aria-disabled')).toBe('true')
    await click(spring!)
    expect(spring?.getAttribute('aria-current')).toBe('true')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(day('2026-03-18').classList.contains('is-in-range')).toBe(true)
    await click(apply())
    expect(wrapper.emitted('update:modelValue')).toEqual([[{ start: '2026-03-14', end: '2026-03-22' }]])
  })

  it('忙碌时点日子和预设都不起作用，「应用」不可用', async () => {
    usePointer('coarse')
    const wrapper = mountField({ presets: [{ label: 'Week', getRange: () => ({ start: '2026-03-14', end: '2026-03-20' }) }] })
    await open(wrapper)
    await wrapper.setProps({ isLoading: true })
    await click(day('2026-03-20'))
    expect(day('2026-03-20').classList.contains('is-selected')).toBe(false)
    expect(apply().getAttribute('aria-disabled')).toBe('true')
    await click(apply())
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('禁用的字段不打开面板', async () => {
    usePointer('coarse')
    const wrapper = mountField({ isDisabled: true })
    await open(wrapper)
    expect(sheet()).toBeNull()
  })

  it('min 和 max 之外的日子不能选', async () => {
    usePointer('coarse')
    const wrapper = mountField({ min: '2026-03-05', max: '2026-03-25' })
    await open(wrapper)
    expect(day('2026-03-04').getAttribute('aria-disabled')).toBe('true')
    await click(day('2026-03-04'))
    expect(day('2026-03-04').classList.contains('is-selected')).toBe(false)
  })

  it('只挂一段月份，不把能滚到的月份全挂上', async () => {
    usePointer('coarse')
    const wrapper = mountField()
    await open(wrapper)
    const months = sheet()?.querySelectorAll('.astryx-date-range-sheet-month') ?? []
    expect(months.length).toBeGreaterThan(0)
    expect(months.length).toBeLessThan(12)
    const titles = [...months].map(month => month.querySelector('.astryx-date-range-sheet-month-title')?.textContent?.trim())
    expect(titles).toContain('March 2026')
  })

  it('紧凑屏幕上一行星期在头部，每个月不画相邻月份的日子', async () => {
    usePointer('coarse')
    const wrapper = mountField()
    await open(wrapper)
    expect(sheet()?.querySelector('.astryx-date-range-sheet-weekdays')).not.toBeNull()
    const march = [...(sheet()?.querySelectorAll('[role="grid"]') ?? [])].find(grid => grid.getAttribute('aria-label') === 'March 2026')
    expect(march?.querySelectorAll('[role="columnheader"]')).toHaveLength(7)
    expect(march?.querySelector('.is-other-month')).toBeNull()
  })

  it('不紧凑时两个月并排，没有头部的星期行', async () => {
    usePointer('coarse', false)
    const wrapper = mountField()
    await open(wrapper)
    expect(sheet()?.querySelector('.astryx-date-range-sheet-columns')).not.toBeNull()
    expect(sheet()?.querySelector('.astryx-date-range-sheet-weekdays')).toBeNull()
    expect(sheet()?.querySelectorAll('[role="grid"]')).toHaveLength(2)
  })

  it('不紧凑时打开就停在值所在的月份上', async () => {
    // 像浏览器一样：并排区第一次量时面板还没排版（宽 0），之后 600px 宽；
    // 滚动位置截在轨道已经排出来的宽度里。
    const COLUMNS = 'astryx-date-range-sheet-columns'
    const offsets = new WeakMap<Element, number>()
    let widthReads = 0
    const clientWidth = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'clientWidth')!
    const scrollLeft = Object.getOwnPropertyDescriptor(Element.prototype, 'scrollLeft')!
    Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
      configurable: true,
      get(this: HTMLElement) {
        if (!this.classList.contains(COLUMNS))
          return clientWidth.get!.call(this)
        widthReads += 1
        return widthReads === 1 ? 0 : 600
      },
    })
    Object.defineProperty(Element.prototype, 'scrollLeft', {
      configurable: true,
      get(this: Element) {
        return offsets.get(this) ?? 0
      },
      set(this: Element, value: number) {
        const track = (this.firstElementChild as HTMLElement | null)?.style.gridTemplateColumns ?? ''
        const match = /repeat\((\d+), ([\d.]+)px\)/.exec(track)
        const width = match == null ? 0 : Number(match[1]) * Number(match[2]) + (Number(match[1]) - 1) * 24
        offsets.set(this, Math.max(0, Math.min(value, width - 600)))
      },
    })
    try {
      usePointer('coarse', false)
      const wrapper = mountField()
      await open(wrapper)
      await nextTick()
      await nextTick()
      const titles = [...(sheet()?.querySelectorAll('.astryx-date-range-sheet-month-title') ?? [])].map(item => item.textContent)
      expect(titles).toContain('March 2026')
      expect(sheet()!.querySelector<HTMLElement>(`.${COLUMNS}`)!.scrollLeft).toBeGreaterThan(0)
    }
    finally {
      Object.defineProperty(HTMLElement.prototype, 'clientWidth', clientWidth)
      Object.defineProperty(Element.prototype, 'scrollLeft', scrollLeft)
    }
  })

  it('方向键把焦点挪进下个月', async () => {
    usePointer('coarse')
    const wrapper = mountField({ presentation: 'bottom-sheet', modelValue: { start: '2026-03-31', end: '2026-04-03' } })
    await open(wrapper)
    const last = day('2026-03-31')
    expect(last.getAttribute('tabindex')).toBe('0')
    last.focus()
    last.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }))
    await nextTick()
    await nextTick()
    expect(document.activeElement).toBe(day('2026-04-01'))
    expect(day('2026-04-01').getAttribute('tabindex')).toBe('0')
  })

  it('播报标下的起点和选完的范围', async () => {
    usePointer('coarse')
    const wrapper = mountField()
    await open(wrapper)
    await click(day('2026-03-12'))
    await vi.waitFor(() => expect(document.body.textContent).toContain('Start date Thursday, March 12, 2026. Select an end date.'))
    await click(day('2026-03-20'))
    await vi.waitFor(() => expect(document.body.textContent).toContain('Selected range: Thursday, March 12, 2026 to Friday, March 20, 2026.'))
  })
})
