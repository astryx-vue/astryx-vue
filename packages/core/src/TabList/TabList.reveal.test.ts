import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import Tab from './Tab.vue'
import TabList from './TabList.vue'
import TabMenu from './TabMenu.vue'

function box(left: number, width: number): DOMRect {
  return { bottom: 20, height: 20, left, right: left + width, top: 0, width, x: left, y: 0, toJSON: () => ({}) } as DOMRect
}

function tabs() {
  return [
    h(Tab, { value: 'a' }, () => 'Tab A'),
    h(Tab, { value: 'b' }, () => 'Tab B'),
  ]
}

describe('选中的标签在下一帧才量', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  it('按下时已经因聚焦滚进可见区域的标签，选中后在下一帧收尾，不在按下里量', async () => {
    const frames: Array<() => void> = []
    vi.stubGlobal('requestAnimationFrame', (callback: () => void) => frames.push(callback))
    vi.stubGlobal('cancelAnimationFrame', () => {})
    const wrapper = mount(TabList, { attachTo: document.body, props: { value: 'a' }, slots: { default: tabs } })
    const strip = wrapper.get('.astryx-tab-list__strip').element as HTMLElement
    const scrolled: ScrollToOptions[] = []
    strip.scrollBy = (options) => {
      scrolled.push(typeof options === 'object' && options != null ? options : {})
    }
    let reads = 0
    strip.getBoundingClientRect = () => {
      reads += 1
      return box(0, 200)
    }
    const next = wrapper.get('[data-tab-value="b"]').element as HTMLElement
    next.getBoundingClientRect = () => box(150, 80)

    next.focus()
    await nextTick()
    // 聚焦本身把标签滚进了可见区域。
    expect(scrolled).toEqual([{ behavior: 'instant', left: 30 }])
    scrolled.length = 0
    reads = 0

    await wrapper.setProps({ value: 'b' })
    expect(reads).toBe(0)
    expect(frames).toHaveLength(1)

    // 选中的字重让标签变宽了。
    next.getBoundingClientRect = () => box(150, 100)
    frames[0]!()
    expect(scrolled).toEqual([{ behavior: 'instant', left: 50 }])
    wrapper.unmount()
  })

  it('没有因聚焦滚过的选中变化（外部设置 value）仍然立刻量', async () => {
    vi.stubGlobal('requestAnimationFrame', () => 1)
    vi.stubGlobal('cancelAnimationFrame', () => {})
    const wrapper = mount(TabList, { attachTo: document.body, props: { value: 'a' }, slots: { default: tabs } })
    const strip = wrapper.get('.astryx-tab-list__strip').element as HTMLElement
    const scrolled: ScrollToOptions[] = []
    strip.scrollBy = (options) => {
      scrolled.push(typeof options === 'object' && options != null ? options : {})
    }
    strip.getBoundingClientRect = () => box(0, 200)
    const next = wrapper.get('[data-tab-value="b"]').element as HTMLElement
    next.getBoundingClientRect = () => box(400, 80)

    await wrapper.setProps({ value: 'b' })
    expect(scrolled).toEqual([{ behavior: 'instant', left: 280 }])
    wrapper.unmount()
  })

  it('失焦后不再延到下一帧', async () => {
    const frames: Array<() => void> = []
    vi.stubGlobal('requestAnimationFrame', (callback: () => void) => frames.push(callback))
    vi.stubGlobal('cancelAnimationFrame', () => {})
    const wrapper = mount(TabList, { attachTo: document.body, props: { value: 'a' }, slots: { default: tabs } })
    const strip = wrapper.get('.astryx-tab-list__strip').element as HTMLElement
    strip.scrollBy = () => {}
    strip.getBoundingClientRect = () => box(0, 400)
    const next = wrapper.get('[data-tab-value="b"]').element as HTMLElement
    next.getBoundingClientRect = () => box(80, 80)
    next.focus()
    next.blur()
    await nextTick()
    await wrapper.setProps({ value: 'b' })
    expect(frames).toHaveLength(0)
    wrapper.unmount()
  })
})

describe('选中下划线是 tab-indicator 部位', () => {
  it('每个标签都带 tab-indicator 元素，只有选中的那条带 data-selected', () => {
    const wrapper = mount(TabList, { props: { value: 'a' }, slots: { default: tabs } })
    const [selected, other] = wrapper.findAll('.astryx-tab')
    expect(selected!.get('.astryx-tab-indicator').attributes('data-selected')).toBe('selected')
    expect(selected!.get('.astryx-tab-indicator').attributes('aria-hidden')).toBe('true')
    expect(other!.get('.astryx-tab-indicator').attributes()).not.toHaveProperty('data-selected')
  })

  it('选中换到别的标签时，两条下划线都留在原处，只换 data-selected', async () => {
    const wrapper = mount(TabList, { props: { value: 'a' }, slots: { default: tabs } })
    const [first, second] = wrapper.findAll('.astryx-tab-indicator').map(indicator => indicator.element)
    await wrapper.setProps({ value: 'b' })
    const after = wrapper.findAll('.astryx-tab-indicator')
    expect(after.map(indicator => indicator.element)).toEqual([first, second])
    expect(after[0]!.attributes()).not.toHaveProperty('data-selected')
    expect(after[1]!.attributes('data-selected')).toBe('selected')
  })

  it('tabMenu 的触发器一直带下划线，菜单里有选中项时才带 data-selected', async () => {
    const wrapper = mount(TabList, {
      props: { value: 'x' },
      slots: { default: () => h(TabMenu, { label: 'More', options: [{ label: 'X', value: 'x' }, { label: 'Y', value: 'y' }] }) },
    })
    const indicator = wrapper.get('.astryx-tab-menu').get('.astryx-tab-indicator')
    expect(indicator.attributes('data-selected')).toBe('selected')

    await wrapper.setProps({ value: 'elsewhere' })
    const unselected = wrapper.get('.astryx-tab-menu').get('.astryx-tab-indicator')
    expect(unselected.element).toBe(indicator.element)
    expect(unselected.attributes()).not.toHaveProperty('data-selected')
  })
})

describe('挂载时不读布局', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('选中的标签等观察器第一次通知时才露出，挂载本身不量', async () => {
    const callbacks: Array<() => void> = []
    vi.stubGlobal('ResizeObserver', class {
      constructor(callback: () => void) {
        callbacks.push(callback)
      }

      observe(): void {}
      unobserve(): void {}
      disconnect(): void {}
    })
    const reads = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      return this.dataset.tabValue === 'b' ? box(250, 80) : box(0, 200)
    })
    const scrolled: ScrollToOptions[] = []
    vi.spyOn(HTMLElement.prototype, 'scrollBy').mockImplementation(function (this: HTMLElement, options?: ScrollToOptions | number) {
      if (this.classList.contains('astryx-tab-list__strip'))
        scrolled.push(typeof options === 'object' && options != null ? options : {})
    })

    const wrapper = mount(TabList, { attachTo: document.body, props: { value: 'b' }, slots: { default: tabs } })
    await nextTick()
    expect(reads).not.toHaveBeenCalled()
    expect(scrolled).toEqual([])

    for (const callback of callbacks)
      callback()
    expect(scrolled.at(-1)).toEqual({ behavior: 'instant', left: 130 })
    wrapper.unmount()
  })
})
