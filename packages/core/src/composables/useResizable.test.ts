import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import ResizeHandle from '../Resizable/ResizeHandle.vue'
import { pixel } from '../Table/columnUtils.js'
import { percent, useResizable } from './useResizable.js'

const Host = defineComponent({
  setup() {
    const region = useResizable({
      defaultSize: 240,
      minSize: 160,
      maxSize: 360,
      collapsible: true,
      snaps: [200, 280],
    })
    return { region }
  },
  components: { ResizeHandle },
  template: `
    <div>
      <span class="size">{{ region.size }}</span>
      <span class="collapsed">{{ region.isCollapsed }}</span>
      <ResizeHandle direction="horizontal" has-divider label="Resize sidebar" :resizable="region.props" />
      <button type="button" class="expand" @click="region.expand()">Expand</button>
    </div>
  `,
})

describe('useResizable', () => {
  it('snaps to the nearest point and collapses below the threshold', async () => {
    const wrapper = mount(Host)
    expect(wrapper.get('.size').text()).toBe('200')
    const handle = wrapper.get('[role="separator"]')
    expect(handle.attributes('aria-orientation')).toBe('vertical')
    expect(handle.attributes('aria-valuenow')).toBe('200')

    await handle.trigger('keydown', { key: 'ArrowRight' })
    expect(wrapper.get('.size').text()).toBe('280')

    wrapper.vm.region.resize(203)
    await nextTick()
    expect(wrapper.get('.size').text()).toBe('200')
    wrapper.vm.region.resize(220)
    await nextTick()
    expect(wrapper.get('.size').text()).toBe('200')

    wrapper.vm.region.resize(50)
    await nextTick()
    expect(wrapper.get('.collapsed').text()).toBe('false')
    wrapper.vm.region.collapse()
    await nextTick()
    expect(wrapper.get('.collapsed').text()).toBe('true')
    expect(wrapper.get('.size').text()).toBe('0')
    expect(handle.attributes('aria-valuetext')).toBe('Collapsed')
    expect(handle.attributes('aria-valuenow')).toBe('160')

    await wrapper.get('.expand').trigger('click')
    expect(wrapper.get('.collapsed').text()).toBe('false')
    expect(Number(wrapper.get('.size').text())).toBeGreaterThan(0)
  })

  it('builds a percent size with one pixel bound', () => {
    expect(percent(40, { min: pixel(120) })).toEqual({ type: 'percent', value: 40, min: { type: 'pixel', value: 120 } })
  })

  it('keeps named regions independent', async () => {
    const Hosts = defineComponent({
      setup() {
        const regions = useResizable({
          autoSaveId: 'board',
          regions: {
            main: { defaultSize: 300, minSize: 80 },
            side: { defaultSize: 180, minSize: 80 },
          },
        })
        return { regions }
      },
      template: '<span class="main">{{ regions.main.size }}</span><span class="side">{{ regions.side.size }}</span>',
    })
    const wrapper = mount(Hosts)
    expect(wrapper.get('.main').text()).toBe('300')
    expect(wrapper.get('.side').text()).toBe('180')
    wrapper.vm.regions.side.resize(100)
    await nextTick()
    expect(wrapper.get('.side').text()).toBe('100')
    expect(wrapper.get('.main').text()).toBe('300')
  })

  it('shrinks the lower shrinkOrder first, then restores it when the container grows', async () => {
    let width = 400
    const Hosts = defineComponent({
      setup() {
        const container = ref<HTMLElement | null>(null)
        const regions = useResizable({
          containerRef: container,
          regions: {
            main: { defaultSize: 300, minSize: 100, shrinkOrder: 2 },
            side: { defaultSize: 300, minSize: 100, shrinkOrder: 1 },
          },
        })
        return { container, regions }
      },
      template: '<div ref="container" class="box"></div><span class="side">{{ regions.side.size }}</span><span class="main">{{ regions.main.size }}</span>',
    })
    const wrapper = mount(Hosts)
    const box = wrapper.get('.box').element as HTMLElement
    Object.defineProperty(box, 'clientWidth', { configurable: true, get: () => width })

    wrapper.vm.regions.side.resize(300)
    await nextTick()
    expect(wrapper.get('.side').text()).toBe('100')
    expect(wrapper.get('.main').text()).toBe('300')

    width = 250
    wrapper.vm.regions.main.resize(300)
    await nextTick()
    expect(wrapper.get('.side').text()).toBe('100')
    expect(wrapper.get('.main').text()).toBe('150')

    width = 800
    wrapper.vm.regions.side.resize(300)
    await nextTick()
    expect(wrapper.get('.side').text()).toBe('300')
    expect(wrapper.get('.main').text()).toBe('300')
  })

  describe('autoSaveId writes', () => {
    afterEach(() => {
      localStorage.clear()
      vi.restoreAllMocks()
    })

    function mountSaved() {
      let props: ReturnType<typeof useResizable>['props'] | undefined
      const Saved = defineComponent({
        setup() {
          const region = useResizable({ autoSaveId: 'drag-save', defaultSize: 200, minSize: 100, maxSize: 400 })
          props = region.props
          return () => h('span')
        },
      })
      const wrapper = mount(Saved)
      return { wrapper, props: () => props! }
    }

    it('saves a drag once, when it ends, not on every move', () => {
      const { props } = mountSaved()
      props()._onResizeStart()
      props()._onResizeMove(20)
      props()._onResizeMove(40)
      props()._onResizeMove(60)
      expect(localStorage.getItem('astryx-resizable:drag-save')).toBeNull()
      props()._onResizeEnd()
      expect(JSON.parse(localStorage.getItem('astryx-resizable:drag-save') ?? '{}').size).toBe(260)
    })

    it('writes nothing before a person resizes, even for a percentage default', () => {
      let region: ReturnType<typeof useResizable> | undefined
      mount(defineComponent({
        setup() {
          region = useResizable({ autoSaveId: 'drag-save', defaultSize: '67%', minSize: 100 })
          return () => h('span')
        },
      }))
      expect(region!.size).toBeGreaterThan(0)
      expect(localStorage.getItem('astryx-resizable:drag-save')).toBeNull()
    })

    it('does not write a restored size back, nor a resize to the size it already has', () => {
      localStorage.setItem('astryx-resizable:drag-save', JSON.stringify({ size: 300, isCollapsed: false }))
      const setItem = vi.spyOn(localStorage, 'setItem')
      let region: ReturnType<typeof useResizable> | undefined
      mount(defineComponent({
        setup() {
          region = useResizable({ autoSaveId: 'drag-save', defaultSize: 200, minSize: 100, maxSize: 400 })
          return () => h('span')
        },
      }))
      expect(region!.size).toBe(300)
      region!.resize(300)
      expect(setItem).not.toHaveBeenCalled()
      region!.resize(320)
      expect(JSON.parse(localStorage.getItem('astryx-resizable:drag-save') ?? '{}').size).toBe(320)
    })

    it('writes a restored size that the bounds changed', () => {
      localStorage.setItem('astryx-resizable:drag-save', JSON.stringify({ size: 900, isCollapsed: false }))
      let region: ReturnType<typeof useResizable> | undefined
      mount(defineComponent({
        setup() {
          region = useResizable({ autoSaveId: 'drag-save', defaultSize: 200, minSize: 100, maxSize: 400 })
          return () => h('span')
        },
      }))
      expect(region!.size).toBe(400)
      region!.resize(400)
      expect(JSON.parse(localStorage.getItem('astryx-resizable:drag-save') ?? '{}').size).toBe(400)
    })

    it('writes nothing for a press on the divider that moves nothing', () => {
      const { props } = mountSaved()
      props()._onResizeStart()
      props()._onResizeEnd()
      expect(localStorage.getItem('astryx-resizable:drag-save')).toBeNull()

      props()._onResizeStart()
      props()._onResizeMove(-20)
      props()._onResizeEnd()
      expect(JSON.parse(localStorage.getItem('astryx-resizable:drag-save') ?? '{}').size).toBe(180)
    })

    it('writes the size a drag reached when the region unmounts mid-drag', () => {
      const { wrapper, props } = mountSaved()
      props()._onResizeStart()
      props()._onResizeMove(50)
      expect(localStorage.getItem('astryx-resizable:drag-save')).toBeNull()
      wrapper.unmount()
      expect(JSON.parse(localStorage.getItem('astryx-resizable:drag-save') ?? '{}').size).toBe(250)
    })
  })
})
