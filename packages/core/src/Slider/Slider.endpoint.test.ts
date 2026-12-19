import type { VueWrapper } from '@vue/test-utils'
import type { SliderProps, SliderValue } from './types.js'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Slider from './Slider.vue'

enableAutoUnmount(afterEach)
afterEach(() => {
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

function renderSlider(props: Partial<SliderProps> = {}): VueWrapper {
  const wrapper = mount(Slider, {
    attachTo: document.body,
    props: {
      'label': 'Volume',
      'modelValue': 0 as SliderValue,
      'step': 3,
      'valueDisplay': 'none',
      'onUpdate:modelValue': (value: SliderValue) => {
        void wrapper.setProps({ modelValue: value })
      },
      ...props,
    },
  })
  const track = wrapper.get('.astryx-slider-control').element as HTMLElement
  vi.spyOn(track, 'getBoundingClientRect').mockReturnValue({ left: 0, right: 220, top: 0, bottom: 20, width: 220, height: 20 } as DOMRect)
  return wrapper
}

function changes(wrapper: VueWrapper): unknown[] {
  return (wrapper.emitted('change') ?? []).map(([value]) => value)
}

describe('slider 非整除 step 的指针终点', () => {
  it('轨道终点返回精确 max，相邻内部位置仍吸附到 step', async () => {
    const wrapper = renderSlider()
    const track = wrapper.get('.astryx-slider-control')
    await track.trigger('pointerdown', { button: 0, pointerId: 1, pointerType: 'mouse', clientX: 210 })
    expect(changes(wrapper).at(-1)).toBe(100)
    await track.trigger('pointermove', { pointerId: 1, pointerType: 'mouse', clientX: 208 })
    expect(changes(wrapper).at(-1)).toBe(99)
    await track.trigger('pointermove', { pointerId: 1, pointerType: 'mouse', clientX: 210 })
    expect(changes(wrapper).at(-1)).toBe(100)
    await track.trigger('pointerup', { pointerId: 1, pointerType: 'mouse' })
    expect(wrapper.emitted('changeEnd')?.at(-1)).toEqual([100])
  })

  it('从滑块拖动到轨道终点也返回精确 max', async () => {
    const wrapper = renderSlider({ modelValue: 96 })
    const thumb = wrapper.get('[role="slider"]').element
    const mouse = async (type: string, x: number): Promise<void> => {
      thumb.dispatchEvent(new PointerEvent(type, {
        bubbles: true,
        cancelable: true,
        pointerId: 2,
        pointerType: 'mouse',
        isPrimary: true,
        clientX: x,
        clientY: 10,
        button: type === 'pointermove' ? -1 : 0,
        buttons: type === 'pointerup' ? 0 : 1,
      }))
      await Promise.resolve()
    }
    await mouse('pointerdown', 200)
    await mouse('pointermove', 220)
    await mouse('pointermove', 240)
    expect(changes(wrapper).at(-1)).toBe(100)
    await mouse('pointerup', 240)
    expect(wrapper.emitted('changeEnd')?.at(-1)).toEqual([100])
  })

  it('max 标记使用显式值 100，不被吸附为 99', async () => {
    const wrapper = renderSlider({ marks: [{ value: 100, label: 'Maximum' }] })
    const mark = wrapper.get('.astryx-slider-mark-label[data-mark-value="100"]')
    await mark.trigger('pointerdown', { button: 0, pointerId: 3, pointerType: 'mouse', clientX: 1 })
    expect(changes(wrapper).at(-1)).toBe(100)
    await mark.trigger('pointerup', { pointerId: 3, pointerType: 'mouse' })
  })

  it('range 的上滑块也能到精确 max，内部 step 不变', async () => {
    const wrapper = renderSlider({ modelValue: [20, 96] as SliderValue })
    const track = wrapper.get('.astryx-slider-control')
    await track.trigger('pointerdown', { button: 0, pointerId: 4, pointerType: 'mouse', clientX: 210 })
    expect(changes(wrapper).at(-1)).toEqual([20, 100])
    await track.trigger('pointermove', { pointerId: 4, pointerType: 'mouse', clientX: 208 })
    expect(changes(wrapper).at(-1)).toEqual([20, 99])
    await track.trigger('pointerup', { pointerId: 4, pointerType: 'mouse' })
  })
})
