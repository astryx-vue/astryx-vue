/**
 * @file DropdownMenuTouchGrow.test.ts
 * @input vitest (happy-dom)、一个记录动画的 `Element.animate` 替身、假的 matchMedia
 * @output 手指或笔打开的锚定菜单从触发器长出（关掉 CSS 进场、从相接处缩放），关闭时
 *   在退场副本上缩回、菜单自己立即藏起；鼠标、键盘、`presentation="popover"` 保留
 *   CSS 进场；减少动态效果时只淡入不缩放；细主指针下长出期间不挡输入。
 */
import type { DropdownMenuProps } from './types.js'
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { installMatchMedia } from '../composables/testing/fakeMatchMedia.js'
import { resetMenuPress } from '../composables/useMenuPress.js'
import { isInHeldLayer } from '../layer/inputHold.js'
import { findPopoverExitCopy } from '../Popover/popoverExitCopy.js'
import DropdownMenu from './DropdownMenu.vue'

enableAutoUnmount(afterEach)

interface Recorded {
  target: Element
  keyframes: Keyframe[]
}

let recorded: Recorded[] = []

beforeEach(() => {
  recorded = []
  HTMLElement.prototype.animate = function (this: HTMLElement, keyframes) {
    const animation = {
      target: this,
      keyframes: keyframes as Keyframe[],
      startTime: performance.now() as number | null,
      finished: new Promise(() => {}),
      addEventListener() {},
      cancel() {},
    }
    recorded.push(animation)
    return animation as unknown as Animation
  }
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
    if (this.classList.contains('astryx-dropdown-menu'))
      return DOMRect.fromRect({ x: 41, y: 204, width: 240, height: 160 })
    if (this.classList.contains('astryx-dropdown-menu-trigger'))
      return DOMRect.fromRect({ x: 41, y: 160, width: 120, height: 40 })
    return DOMRect.fromRect({ x: 0, y: 0, width: 0, height: 0 })
  })
})

afterEach(() => {
  Reflect.deleteProperty(HTMLElement.prototype, 'animate')
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  resetMenuPress()
  document.body.innerHTML = ''
})

function render(props: Partial<DropdownMenuProps> = {}) {
  mount(DropdownMenu, {
    attachTo: document.body,
    props: { items: [{ label: 'Edit' }, { label: 'Duplicate' }], ...props },
    // 真的 Transition：退场有没有走 CSS 要看得出来。
    global: { stubs: { transition: false } },
  })
  const trigger = document.querySelector<HTMLButtonElement>('.astryx-dropdown-menu-trigger > .astryx-button')!
  const surface = document.querySelector<HTMLElement>('.astryx-dropdown-menu')!
  return { trigger, surface }
}

/** 一次轻点：按下、抬起，然后浏览器补发的 click。 */
async function tap(trigger: HTMLElement, pointerType: 'touch' | 'pen' | 'mouse', detail = 1): Promise<void> {
  const init = { bubbles: true, button: 0, pointerId: 7, pointerType }
  trigger.dispatchEvent(new PointerEvent('pointerdown', init))
  document.dispatchEvent(new PointerEvent('pointerup', init))
  trigger.dispatchEvent(new MouseEvent('click', { bubbles: true, detail }))
  await flushPromises()
}

function scaled(target: Element): Recorded[] {
  return recorded.filter(animation => animation.target === target && animation.keyframes.some(frame => 'scale' in frame))
}

function nextFrame(): Promise<void> {
  return new Promise(resolve => requestAnimationFrame(() => resolve()))
}

describe('dropdown menu touch grow', () => {
  it('grows out of the trigger on a finger’s tap and shrinks back into it on a copy as it closes', async () => {
    installMatchMedia(query => query.includes('pointer: coarse'))
    const { trigger, surface } = render()
    const press = { bubbles: true, button: 0, pointerId: 7, pointerType: 'touch' }
    trigger.dispatchEvent(new PointerEvent('pointerdown', press))
    document.dispatchEvent(new PointerEvent('pointerup', press))
    trigger.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }))
    await nextTick()
    // 从打开起、长出的第一帧之前，粗主指针下的轻点就被挡住。
    expect(isInHeldLayer(surface)).toBe(true)
    await vi.waitFor(() => expect(scaled(surface)).toHaveLength(1))

    expect(surface.style.getPropertyValue('animation-name')).toBe('none')
    // 起点在菜单和触发器相接处：菜单上边、正对触发器中心。
    expect(surface.style.getPropertyValue('transform-origin')).toBe('60px 0px')
    const [sx] = String(scaled(surface)[0].keyframes[0].scale).split(' ').map(Number)
    expect(sx).toBeLessThan(0.05)

    // 长出期间轻点被挡着；键盘照常，用 Escape 关。
    surface.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key: 'Escape' }))
    await flushPromises()
    const copy = findPopoverExitCopy(document.body)
    expect(copy).not.toBeNull()
    expect(scaled(copy!)).toHaveLength(1)
    // 退场在副本上播：菜单自己不再走 CSS 退场，立即藏起。
    expect(surface.style.display).toBe('none')
    expect(surface.classList.contains('astryx-dropdown-menu-leave-active')).toBe(false)
  })

  it('grows on a pen’s open too', async () => {
    installMatchMedia(query => query.includes('pointer: coarse'))
    const { trigger, surface } = render()
    await tap(trigger, 'pen')
    await vi.waitFor(() => expect(scaled(surface)).toHaveLength(1))
  })

  it('keeps the CSS entrance and exit for a mouse, even on a touch screen', async () => {
    installMatchMedia(query => query.includes('pointer: coarse'))
    const { trigger, surface } = render()
    await tap(trigger, 'mouse')
    await nextFrame()
    expect(surface.style.display).not.toBe('none')
    expect(scaled(surface)).toHaveLength(0)
    expect(surface.style.getPropertyValue('animation-name')).toBe('')

    await tap(trigger, 'mouse')
    expect(findPopoverExitCopy(document.body)).toBeNull()
  })

  it('keeps the CSS entrance for a keyboard open and for presentation="popover"', async () => {
    installMatchMedia(query => query.includes('pointer: coarse'))
    const { trigger, surface } = render()
    trigger.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key: 'ArrowDown' }))
    await flushPromises()
    await nextFrame()
    expect(surface.style.display).not.toBe('none')
    expect(scaled(surface)).toHaveLength(0)
    surface.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key: 'Escape' }))
    await flushPromises()

    // 辅助技术合成的 click（detail 为 0）算键盘打开，即便同一手势里有手指按下。
    await tap(trigger, 'touch', 0)
    await nextFrame()
    expect(surface.style.display).not.toBe('none')
    expect(scaled(surface)).toHaveLength(0)
    document.body.innerHTML = ''

    const popover = render({ presentation: 'popover' })
    await tap(popover.trigger, 'touch')
    await nextFrame()
    expect(popover.surface.style.display).not.toBe('none')
    expect(scaled(popover.surface)).toHaveLength(0)
  })

  it('only fades in at full size under Reduce Motion on a touch screen', async () => {
    installMatchMedia(query => query.includes('pointer: coarse') || query.includes('reduce'))
    const { trigger, surface } = render()
    await tap(trigger, 'touch')
    await vi.waitFor(() => expect(recorded.some(animation => animation.target === surface)).toBe(true))
    expect(scaled(surface)).toHaveLength(0)
    const fades = recorded.filter(animation => animation.target === surface && animation.keyframes.some(frame => 'opacity' in frame))
    expect(fades.length).toBeGreaterThan(0)
  })

  it('leaves the page live while it grows under a fine primary pointer', async () => {
    installMatchMedia(() => false)
    const { trigger, surface } = render()
    const press = { bubbles: true, button: 0, pointerId: 7, pointerType: 'touch' }
    trigger.dispatchEvent(new PointerEvent('pointerdown', press))
    document.dispatchEvent(new PointerEvent('pointerup', press))
    trigger.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }))
    await nextTick()
    expect(isInHeldLayer(surface)).toBe(false)
    await vi.waitFor(() => expect(scaled(surface)).toHaveLength(1))
    expect(isInHeldLayer(surface)).toBe(false)
  })
})
