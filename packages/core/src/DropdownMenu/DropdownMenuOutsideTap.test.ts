/**
 * @file DropdownMenuOutsideTap.test.ts
 * @input vitest (happy-dom)、假的 matchMedia、合成的手指和鼠标事件
 * @output 触屏呈现下菜单打开之后，手指或笔在外面的轻点关掉菜单，下面响应 click 的控件收不到；
 *   外面的平移一开始就关掉菜单、移动不取消；按触发器照常开关；写死 presentation="popover" 和
 *   鼠标照旧（点外面关菜单，下面的控件照常收到）；MoreMenu 同样
 */
import type { DropdownMenuOption } from './types.js'
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { installMatchMedia } from '../composables/testing/fakeMatchMedia.js'
import { resetMenuPress } from '../composables/useMenuPress.js'
import MoreMenu from '../MoreMenu/MoreMenu.vue'
import DropdownMenu from './DropdownMenu.vue'

enableAutoUnmount(afterEach)

afterEach(() => {
  document.body.innerHTML = ''
  resetMenuPress()
  vi.unstubAllGlobals()
})

function items(): DropdownMenuOption[] {
  return [
    { label: 'Edit project', onClick: vi.fn() },
    { label: 'Duplicate project', onClick: vi.fn() },
  ]
}

let nextPointer = 20

function pointer(target: Element, type: string, pointerType: string, pointerId: number, clientY = 100): PointerEvent {
  const event = new PointerEvent(type, { bubbles: true, cancelable: true, composed: true, pointerType, pointerId, clientX: 10, clientY })
  target.dispatchEvent(event)
  return event
}

function touch(target: Element, type: string, identifier: number, down: number): Event {
  const event = new Event(type, { bubbles: true, cancelable: true, composed: true })
  const list = [{ identifier, target }]
  Object.defineProperty(event, 'changedTouches', { value: list })
  Object.defineProperty(event, 'touches', { value: down > 0 ? list : [] })
  target.dispatchEvent(event)
  return event
}

/** 一次轻点：手指或笔的两个起点、两个终点和它的 click；鼠标只有指针事件和 click。 */
function tap(target: Element, pointerType: 'touch' | 'pen' | 'mouse'): void {
  const id = nextPointer++
  pointer(target, 'pointerdown', pointerType, id)
  if (pointerType !== 'mouse')
    touch(target, 'touchstart', id, 1)
  pointer(target, 'pointerup', pointerType, id)
  if (pointerType !== 'mouse')
    touch(target, 'touchend', id, 0)
  target.dispatchEvent(new PointerEvent('click', { bubbles: true, cancelable: true, composed: true, detail: 1, pointerType }))
}

/** 页面上一个记下点击的按钮。 */
function pageButton(): { button: HTMLButtonElement, onClick: ReturnType<typeof vi.fn> } {
  const button = document.createElement('button')
  button.textContent = 'Beneath'
  const onClick = vi.fn()
  button.addEventListener('click', onClick)
  document.body.append(button)
  return { button, onClick }
}

async function openDropdown(props: Record<string, unknown> = {}): Promise<{ wrapper: ReturnType<typeof mount>, trigger: HTMLButtonElement }> {
  // 手机：主指针是手指。
  installMatchMedia(query => query.includes('pointer: coarse'))
  const wrapper = mount(DropdownMenu, { attachTo: document.body, props: { items: items(), ...props } })
  const trigger = document.querySelector<HTMLButtonElement>('.astryx-dropdown-menu-trigger > .astryx-button')!
  trigger.click()
  await flushPromises()
  return { wrapper, trigger }
}

function isOpen(trigger: HTMLElement): boolean {
  return trigger.getAttribute('aria-expanded') === 'true'
}

describe('触屏呈现下 DropdownMenu 外面的轻点', () => {
  it('手指在外面的轻点关掉菜单，下面响应 click 的控件收不到', async () => {
    const { button, onClick } = pageButton()
    const { trigger } = await openDropdown()
    expect(isOpen(trigger)).toBe(true)
    tap(button, 'touch')
    await flushPromises()
    expect(isOpen(trigger)).toBe(false)
    expect(onClick).not.toHaveBeenCalled()
    // 菜单关了，下一下照常到达页面。
    tap(button, 'touch')
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('笔也一样', async () => {
    const { button, onClick } = pageButton()
    const { trigger } = await openDropdown()
    tap(button, 'pen')
    await flushPromises()
    expect(isOpen(trigger)).toBe(false)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('外面的平移一开始就关掉菜单，它的移动不取消，页面照样滚动', async () => {
    const { button, onClick } = pageButton()
    const { trigger } = await openDropdown()
    const id = nextPointer++
    pointer(button, 'pointerdown', 'touch', id, 100)
    touch(button, 'touchstart', id, 1)
    pointer(button, 'pointermove', 'touch', id, 85)
    await flushPromises()
    expect(isOpen(trigger)).toBe(false)
    const move = touch(button, 'touchmove', id, 1)
    expect(move.defaultPrevented).toBe(false)
    pointer(button, 'pointercancel', 'touch', id, 85)
    touch(button, 'touchend', id, 0)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('按在菜单的行上照常选中', async () => {
    const onEdit = vi.fn()
    const { trigger } = await openDropdown({ items: [{ label: 'Edit project', onClick: onEdit }] })
    const row = document.querySelector<HTMLElement>('[role="menuitem"]')!
    row.click()
    await flushPromises()
    expect(onEdit).toHaveBeenCalledTimes(1)
    expect(isOpen(trigger)).toBe(false)
  })

  it('写死 presentation="popover" 时外面的轻点照旧：关掉菜单，下面的控件照常收到', async () => {
    const { button, onClick } = pageButton()
    const { trigger } = await openDropdown({ presentation: 'popover' })
    tap(button, 'touch')
    await flushPromises()
    expect(isOpen(trigger)).toBe(false)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('鼠标在外面的点击照旧：关掉菜单，下面的控件照常收到', async () => {
    const { button, onClick } = pageButton()
    const { trigger } = await openDropdown()
    tap(button, 'mouse')
    await flushPromises()
    expect(isOpen(trigger)).toBe(false)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('moreMenu 打开着时，手指在外面的轻点关掉菜单，下面的控件收不到', async () => {
    installMatchMedia(query => query.includes('pointer: coarse'))
    const { button, onClick } = pageButton()
    mount(MoreMenu, { attachTo: document.body, props: { items: [{ label: 'Rename', onClick: vi.fn() }] } })
    const trigger = document.querySelector<HTMLElement>('[aria-haspopup]')!
    trigger.click()
    await flushPromises()
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
    tap(button, 'touch')
    await flushPromises()
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    expect(onClick).not.toHaveBeenCalled()
  })
})
