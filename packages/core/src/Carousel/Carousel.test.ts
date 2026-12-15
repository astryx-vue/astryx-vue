import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import { installFakeResizeObserver } from '../composables/testing/fakeResizeObserver.js'
import Carousel from './Carousel.vue'
import { readOverflow } from './useCarouselScroll.js'

enableAutoUnmount(afterEach)

const Host = defineComponent({
  components: { Carousel },
  template: `
    <Carousel label="Feature cards" :gap="2" has-snap>
      <div class="card">One</div>
      <div class="card">Two</div>
      <div class="card">Three</div>
    </Carousel>
  `,
})

describe('carousel', () => {
  it('names the region and each slide', () => {
    const wrapper = mount(Host)
    const region = wrapper.get('[role="region"]')
    expect(region.attributes('aria-roledescription')).toBe('carousel')
    expect(region.attributes('aria-label')).toBe('Feature cards')
    const slides = wrapper.findAll('[aria-roledescription="slide"]')
    expect(slides.map(slide => slide.attributes('aria-label'))).toEqual([
      'Slide 1 of 3',
      'Slide 2 of 3',
      'Slide 3 of 3',
    ])
    expect(wrapper.get('.astryx-carousel__scroller').attributes('data-snap')).toBe('true')
    expect(wrapper.get('.astryx-carousel__scroller').attributes('data-gap')).toBe('2')
  })

  it('names the region from a caller aria-label when no label is given, and from the default otherwise', () => {
    const named = mount(Carousel, {
      attrs: { 'aria-label': 'Team members' },
      slots: { default: () => [h('div', 'Only')] },
    })
    expect(named.get('[role="region"]').attributes('aria-label')).toBe('Team members')
    expect(named.get('[role="group"]').attributes('aria-label')).toBe('Team members')

    const labelled = mount(Carousel, {
      props: { label: 'Featured products' },
      attrs: { 'aria-label': 'Team members' },
      slots: { default: () => [h('div', 'Only')] },
    })
    expect(labelled.get('[role="region"]').attributes('aria-label')).toBe('Featured products')

    const unnamed = mount(Carousel, { slots: { default: () => [h('div', 'Only')] } })
    expect(unnamed.get('[role="region"]').attributes('aria-label')).toBe('Carousel')
  })

  it('lets a caller aria-labelledby and other attributes reach the region', () => {
    const wrapper = mount(Carousel, {
      props: { label: 'Team members' },
      attrs: { 'aria-labelledby': 'carousel-heading', 'id': 'work', 'data-testid': 'work-carousel', 'class': 'extra' },
      slots: { default: () => [h('div', 'Only')] },
    })
    const region = wrapper.get('[role="region"]')
    expect(region.attributes('aria-labelledby')).toBe('carousel-heading')
    expect(region.attributes('id')).toBe('work')
    expect(region.attributes('data-testid')).toBe('work-carousel')
    expect(region.classes()).toEqual(expect.arrayContaining(['astryx-carousel', 'extra']))
  })

  it('hides the navigation buttons when they are turned off', () => {
    const wrapper = mount(Carousel, {
      props: { hasButtons: false, label: 'Quiet' },
      slots: { default: () => [h('div', 'Only')] },
    })
    expect(wrapper.find('.astryx-carousel__controls').exists()).toBe(false)
  })

  it('exposes scroll methods on the component instance', () => {
    const wrapper = mount(Host)
    const exposed = wrapper.getComponent(Carousel).vm as unknown as {
      scrollNext: () => void
      canScrollNext: () => boolean
    }
    expect(typeof exposed.scrollNext).toBe('function')
    expect(exposed.canScrollNext()).toBe(false)
  })

  it('reads logical overflow from the scroll metrics', () => {
    const element = document.createElement('div')
    Object.defineProperty(element, 'scrollWidth', { value: 400 })
    Object.defineProperty(element, 'clientWidth', { value: 100 })
    Object.defineProperty(element, 'scrollLeft', { value: 0, writable: true })
    expect(readOverflow(element)).toEqual({ hasOverflow: true, overflowStart: false, overflowEnd: true })
    element.scrollLeft = 300
    expect(readOverflow(element)).toEqual({ hasOverflow: true, overflowStart: true, overflowEnd: false })
  })

  it('makes a hidden scroll button inert, so its disabled state is no Tab stop', async () => {
    const wrapper = mount(Host, { attachTo: document.body })
    const scroller = wrapper.get<HTMLElement>('.astryx-carousel__scroller').element
    Object.defineProperties(scroller, {
      scrollWidth: { configurable: true, value: 400 },
      clientWidth: { configurable: true, value: 100 },
      scrollLeft: { configurable: true, value: 0, writable: true },
    })
    scroller.dispatchEvent(new Event('scroll'))
    await new Promise(resolve => requestAnimationFrame(resolve))
    await nextTick()

    const start = wrapper.get('.astryx-carousel__pill--start')
    const end = wrapper.get('.astryx-carousel__pill--end')
    expect(start.attributes('data-hidden')).toBe('true')
    expect(start.attributes('inert')).toBeDefined()
    expect(start.get('button').attributes('aria-disabled')).toBe('true')
    expect(end.attributes('inert')).toBeUndefined()
  })

  it('stops a run-out edge button taking presses in the scroll event itself, not a frame later', async () => {
    const wrapper = mount(Host, { attachTo: document.body })
    const scroller = wrapper.get<HTMLElement>('.astryx-carousel__scroller').element
    Object.defineProperties(scroller, {
      scrollWidth: { configurable: true, value: 400 },
      clientWidth: { configurable: true, value: 100 },
      scrollLeft: { configurable: true, value: 100, writable: true },
    })
    scroller.dispatchEvent(new Event('scroll'))
    await nextTick()
    expect(wrapper.get('.astryx-carousel__pill--end').attributes('inert')).toBeUndefined()

    scroller.scrollLeft = 300
    scroller.dispatchEvent(new Event('scroll'))
    // 下一个任务（例如一次按压）开始之前，Vue 的更新已经在微任务里落到页面上。
    await nextTick()

    const end = wrapper.get('.astryx-carousel__pill--end')
    expect(end.attributes('data-hidden')).toBe('true')
    expect(end.attributes('inert')).toBeDefined()
  })

  it('moves focus from a run-out edge button to the scroll area without extra scrolling', async () => {
    const wrapper = mount(Host, { attachTo: document.body })
    const scroller = wrapper.get<HTMLElement>('.astryx-carousel__scroller').element
    Object.defineProperties(scroller, {
      scrollWidth: { configurable: true, value: 400 },
      clientWidth: { configurable: true, value: 100 },
      scrollLeft: { configurable: true, value: 100, writable: true },
    })
    scroller.dispatchEvent(new Event('scroll'))
    await new Promise(resolve => requestAnimationFrame(resolve))
    await nextTick()
    const startButton = wrapper.get<HTMLButtonElement>('.astryx-carousel__pill--start button')
    const endButton = wrapper.get<HTMLButtonElement>('.astryx-carousel__pill--end button')
    startButton.element.focus()
    endButton.element.focus()
    expect(document.activeElement).toBe(endButton.element)

    scroller.scrollLeft = 300
    scroller.dispatchEvent(new Event('scroll'))
    await new Promise(resolve => requestAnimationFrame(resolve))
    await nextTick()
    await nextTick()

    expect(document.activeElement).toBe(scroller)
    expect(scroller.scrollLeft).toBe(300)
    expect(wrapper.get('.astryx-carousel__pill--end').attributes('data-hidden')).toBe('true')
  })

  it('does not move focus when an edge is reached from elsewhere', async () => {
    const wrapper = mount(Host, { attachTo: document.body })
    const scroller = wrapper.get<HTMLElement>('.astryx-carousel__scroller').element
    Object.defineProperties(scroller, {
      scrollWidth: { configurable: true, value: 400 },
      clientWidth: { configurable: true, value: 100 },
      scrollLeft: { configurable: true, value: 100, writable: true },
    })
    scroller.dispatchEvent(new Event('scroll'))
    await new Promise(resolve => requestAnimationFrame(resolve))
    await nextTick()
    const outside = document.createElement('button')
    document.body.append(outside)
    outside.focus()

    scroller.scrollLeft = 300
    scroller.dispatchEvent(new Event('scroll'))
    await new Promise(resolve => requestAnimationFrame(resolve))
    await nextTick()

    expect(document.activeElement).toBe(outside)
    outside.remove()
  })

  describe('scroll area', () => {
    function overflowing(scroller: HTMLElement): void {
      Object.defineProperties(scroller, {
        scrollWidth: { configurable: true, value: 400 },
        clientWidth: { configurable: true, value: 100 },
        scrollLeft: { configurable: true, value: 0, writable: true },
      })
    }

    // happy-dom 的 WheelEvent 不认初始化里的 shiftKey，这里补上。
    function wheel(init: { deltaY: number, shiftKey?: boolean }): WheelEvent {
      const event = new WheelEvent('wheel', { deltaY: init.deltaY, cancelable: true })
      Object.defineProperty(event, 'shiftKey', { value: init.shiftKey ?? false })
      return event
    }

    async function remeasure(scroller: HTMLElement): Promise<void> {
      scroller.dispatchEvent(new Event('scroll'))
      await new Promise(resolve => requestAnimationFrame(resolve))
      await nextTick()
    }

    it('is a group named like the carousel, and a Tab stop only while it overflows', async () => {
      const wrapper = mount(Host, { attachTo: document.body })
      const scroller = wrapper.get<HTMLElement>('.astryx-carousel__scroller')
      expect(scroller.attributes('role')).toBe('group')
      expect(scroller.attributes('aria-label')).toBe('Feature cards')
      expect(scroller.attributes('tabindex')).toBe('-1')

      overflowing(scroller.element)
      await remeasure(scroller.element)
      expect(scroller.attributes('tabindex')).toBe('0')
    })

    it('watches the size of a slide added after mount, so its growth is measured', async () => {
      const observed = new Set<Element>()
      class FakeResizeObserver {
        observe(element: Element): void {
          observed.add(element)
        }

        unobserve(element: Element): void {
          observed.delete(element)
        }

        disconnect(): void {
          observed.clear()
        }
      }
      vi.stubGlobal('ResizeObserver', FakeResizeObserver)
      try {
        const count = ref(1)
        const Parent = defineComponent({
          setup() {
            return () => h(Carousel, null, {
              default: () => Array.from({ length: count.value }, (_, index) => h('div', { key: index }, String(index))),
            })
          },
        })
        const wrapper = mount(Parent, { attachTo: document.body })
        count.value = 2
        await nextTick()
        await nextTick()
        const slides = wrapper.findAll('.astryx-carousel__item').map(slide => slide.element)
        expect(slides).toHaveLength(2)
        expect(slides.every(slide => observed.has(slide))).toBe(true)
      }
      finally {
        vi.unstubAllGlobals()
      }
    })

    it('stops the browser\'s own scroll, so Shift and one wheel notch scroll the row once', async () => {
      const wrapper = mount(Host, { attachTo: document.body })
      const scroller = wrapper.get<HTMLElement>('.astryx-carousel__scroller').element
      overflowing(scroller)
      await remeasure(scroller)
      const scrollBy = vi.fn()
      scroller.scrollBy = scrollBy

      const notch = wheel({ shiftKey: true, deltaY: 120 })
      expect(scroller.dispatchEvent(notch)).toBe(false)
      expect(scrollBy).toHaveBeenCalledExactlyOnceWith({ left: 120, behavior: 'auto' })
    })

    it('reads no style or layout on a wheel over the row', async () => {
      const wrapper = mount(Host, { attachTo: document.body })
      const scroller = wrapper.get<HTMLElement>('.astryx-carousel__scroller').element
      let reads = 0
      for (const [name, value] of [['scrollWidth', 400], ['clientWidth', 100]] as const) {
        Object.defineProperty(scroller, name, {
          configurable: true,
          get: () => {
            reads += 1
            return value
          },
        })
      }
      await remeasure(scroller)
      scroller.scrollBy = vi.fn()
      reads = 0
      const style = vi.spyOn(window, 'getComputedStyle')

      scroller.dispatchEvent(wheel({ deltaY: 120 }))
      scroller.dispatchEvent(wheel({ shiftKey: true, deltaY: 120 }))
      const styles = style.mock.calls.length
      style.mockRestore()

      expect({ reads, styles }).toEqual({ reads: 0, styles: 0 })
      expect(scroller.scrollBy).toHaveBeenCalledTimes(1)
    })

    it('adds no wheel listener to a row with nothing to scroll', () => {
      const addEventListener = vi.spyOn(HTMLElement.prototype, 'addEventListener')
      const wrapper = mount(Host, { attachTo: document.body })
      const scroller = wrapper.get<HTMLElement>('.astryx-carousel__scroller').element
      const wheels = addEventListener.mock.contexts.filter((element, call) =>
        element === scroller && addEventListener.mock.calls[call]?.[0] === 'wheel')
      addEventListener.mockRestore()
      expect(wheels).toHaveLength(0)
    })
  })

  describe('slot content', () => {
    function slides(wrapper: ReturnType<typeof mount>): string[] {
      return wrapper.findAll('[aria-roledescription="slide"]').map(slide => slide.text())
    }

    it('reads the slot while rendering, so Vue has nothing to warn about', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      mount(Carousel, { slots: { default: () => [h('div', 'One'), h('div', 'Two')] } })
      const slotWarnings = warn.mock.calls.filter(call => String(call[0]).includes('Slot "default" invoked outside of the render function'))
      warn.mockRestore()
      expect(slotWarnings).toHaveLength(0)
    })

    it('follows a slot whose content comes from a plain local in the parent render function', async () => {
      const version = ref(0)
      const Parent = defineComponent({
        setup() {
          return () => {
            // 局部常量不是响应式的：只有父组件重渲染、传下新的插槽函数，才能把变化带给轮播。
            const names = version.value === 0 ? ['One', 'Two'] : ['One', 'Two', 'Three']
            return h(Carousel, null, { default: () => names.map(name => h('div', { key: name }, name)) })
          }
        },
      })
      const wrapper = mount(Parent)
      expect(slides(wrapper)).toEqual(['One', 'Two'])

      version.value = 1
      await nextTick()
      expect(slides(wrapper)).toEqual(['One', 'Two', 'Three'])
      expect(wrapper.findAll('[aria-roledescription="slide"]').map(slide => slide.attributes('aria-label')))
        .toEqual(['Slide 1 of 3', 'Slide 2 of 3', 'Slide 3 of 3'])
    })

    it('follows reactive data read inside the slot', async () => {
      const names = ref(['One'])
      const Parent = defineComponent({
        components: { Carousel },
        setup: () => ({ names }),
        template: '<Carousel><div v-for="name in names" :key="name">{{ name }}</div></Carousel>',
      })
      const wrapper = mount(Parent)
      names.value = ['One', 'Two']
      await nextTick()
      expect(slides(wrapper)).toEqual(['One', 'Two'])
    })

    it.each([
      ['a theme that reduces motion for everyone', true],
      ['a theme with the system setting', false],
    ])('scrolls without animation under %s', async (_, isMarked) => {
      const Marked = defineComponent({
        setup: () => () => h('div', isMarked ? { 'data-astryx-reduced-motion': '' } : {}, [
          h(Carousel, { label: 'Cards' }, { default: () => ['One', 'Two', 'Three'].map(name => h('div', { key: name }, name)) }),
        ]),
      })
      const wrapper = mount(Marked, { attachTo: document.body })
      const scroller = wrapper.get<HTMLElement>('.astryx-carousel__scroller').element
      Object.defineProperties(scroller, {
        scrollWidth: { configurable: true, value: 400 },
        clientWidth: { configurable: true, value: 100 },
      })
      scroller.dispatchEvent(new Event('scroll'))
      await new Promise(resolve => requestAnimationFrame(resolve))
      await nextTick()
      const scrollBy = vi.fn()
      scroller.scrollBy = scrollBy
      ;(wrapper.getComponent(Carousel).vm as unknown as { scrollNext: () => void }).scrollNext()
      expect(scrollBy).toHaveBeenCalledOnce()
      expect(scrollBy.mock.calls[0]![0].behavior).toBe(isMarked ? 'auto' : 'smooth')
    })

    it('reads no layout as it mounts, and shows the first measurement at once without a fade', async () => {
      const resize = installFakeResizeObserver()
      const reads: string[] = []
      const prototype = window.HTMLElement.prototype
      const scrollWidth = Object.getOwnPropertyDescriptor(prototype, 'scrollWidth')
      Object.defineProperty(prototype, 'scrollWidth', {
        configurable: true,
        get(this: HTMLElement) {
          if (this.classList.contains('astryx-carousel__scroller'))
            reads.push('scrollWidth')
          return 400
        },
      })
      try {
        const wrapper = mount(Host, { attachTo: document.body })
        await nextTick()
        expect(reads).toEqual([])

        const scroller = wrapper.get<HTMLElement>('.astryx-carousel__scroller').element
        Object.defineProperty(scroller, 'clientWidth', { configurable: true, value: 100 })
        resize.notify()
        await nextTick()
        expect(reads).toHaveLength(1)
        const end = wrapper.get('.astryx-carousel__pill--end')
        expect(end.attributes('data-hidden')).toBeUndefined()
        expect(end.attributes('data-unfaded')).toBeDefined()

        await new Promise(resolve => requestAnimationFrame(resolve))
        await nextTick()
        expect(end.attributes('data-unfaded')).toBeUndefined()
      }
      finally {
        if (scrollWidth)
          Object.defineProperty(prototype, 'scrollWidth', scrollWidth)
        else
          delete (prototype as unknown as Record<string, unknown>).scrollWidth
        resize.restore()
      }
    })

    it('measures the overflow again after the slides change', async () => {
      const count = ref(1)
      const Parent = defineComponent({
        setup() {
          return () => h(Carousel, null, {
            default: () => Array.from({ length: count.value }, (_, index) => h('div', { key: index }, String(index))),
          })
        },
      })
      const wrapper = mount(Parent)
      const scroller = wrapper.get('.astryx-carousel__scroller').element
      const exposed = wrapper.getComponent(Carousel).vm as unknown as { canScrollNext: () => boolean }
      expect(exposed.canScrollNext()).toBe(false)

      // 新增的卡片把内容撑宽，轮播要重新量一遍才知道右边还有内容。
      Object.defineProperty(scroller, 'scrollWidth', { configurable: true, value: 400 })
      Object.defineProperty(scroller, 'clientWidth', { configurable: true, value: 100 })
      count.value = 4
      await nextTick()
      await nextTick()
      expect(exposed.canScrollNext()).toBe(true)
    })
  })
})
