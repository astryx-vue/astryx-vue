import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import { unclaimedMousePressInFlight } from '../composables/internal/gestureCounter.js'
import { resetMenuPress } from '../composables/useMenuPress.js'
import DropdownMenu from './DropdownMenu.vue'
import DropdownMenuItem from './DropdownMenuItem.vue'

enableAutoUnmount(afterEach)

const mouse = { bubbles: true, pointerType: 'mouse', pointerId: 1, button: 0, buttons: 1 }
const mouseUp = { ...mouse, buttons: 0 }
const finger = { bubbles: true, pointerType: 'touch', pointerId: 7, isPrimary: true, button: 0, buttons: 1 }
const fingerUp = { ...finger, buttons: 0 }

let fromPoint: typeof document.elementFromPoint

beforeEach(() => {
  fromPoint = document.elementFromPoint.bind(document)
  // 命中测试落回事件目标。
  document.elementFromPoint = () => null
})

afterEach(() => {
  // 收尾：任何还按着的指针都抬起，下一条用例从没有按压开始。
  document.dispatchEvent(new PointerEvent('pointerup', mouseUp))
  document.dispatchEvent(new PointerEvent('pointerup', fingerUp))
  document.elementFromPoint = fromPoint
  document.body.innerHTML = ''
  resetMenuPress()
})

function row(label: string): HTMLElement {
  return Array.from(document.querySelectorAll<HTMLElement>('.astryx-dropdown-menu [role="menuitem"]'))
    .find(item => item.textContent?.includes(label))!
}

function trigger(label: string): HTMLElement {
  return Array.from(document.querySelectorAll<HTMLElement>('.astryx-dropdown-menu-trigger .astryx-button'))
    .find(button => button.textContent?.includes(label))!
}

/** 受控菜单；页面上另有一个菜单，core 的手势计数器在按压之前就在听。 */
function renderMenus(options: { isOpen?: boolean, isLoaded?: boolean } = {}) {
  const onPick = vi.fn()
  const onOpenChange = vi.fn()
  const isOpen = ref(options.isOpen ?? false)
  const isLoaded = ref(options.isLoaded ?? true)
  const Host = defineComponent(() => () => [
    h(DropdownMenu, { button: { label: 'Sort' } }, () => h(DropdownMenuItem, { label: 'Newest' })),
    isLoaded.value
      ? h(DropdownMenu, {
          'button': { label: 'Views' },
          'isMenuOpen': isOpen.value,
          'onUpdate:isMenuOpen': () => {},
          onOpenChange,
        }, () => [
          h(DropdownMenuItem, { label: 'Inbox', onClick: () => onPick('Inbox') }),
          h(DropdownMenuItem, { label: 'Archive', onClick: () => onPick('Archive') }),
        ])
      : h('button', { 'type': 'button', 'data-testid': 'stand-in' }, 'Views'),
  ])
  mount(Host, { attachTo: document.body })
  return { onPick, onOpenChange, isOpen, isLoaded }
}

function releaseOver(target: HTMLElement, init: PointerEventInit): void {
  target.dispatchEvent(new PointerEvent('pointermove', init))
  target.dispatchEvent(new PointerEvent('pointerup', { ...init, buttons: 0 }))
}

describe('dropdownMenu 接管显示前就按下的鼠标按压', () => {
  it('受控菜单在按着触发器时被父级打开：松开在哪一行就执行哪一行', async () => {
    const { onPick, isOpen } = renderMenus()
    trigger('Views').dispatchEvent(new PointerEvent('pointerdown', mouse))
    // 触发器自己的按压模型已经关着（受控菜单不开），父级在按压结束前把它打开。
    isOpen.value = true
    await nextTick()
    releaseOver(row('Archive'), mouse)
    await flushPromises()
    expect(onPick).toHaveBeenCalledTimes(1)
    expect(onPick).toHaveBeenCalledWith('Archive')
  })

  it('在按压下直接挂载为打开的菜单接管这次按压', async () => {
    const { onPick, isLoaded } = renderMenus({ isOpen: true, isLoaded: false })
    document.querySelector('[data-testid="stand-in"]')!.dispatchEvent(new PointerEvent('pointerdown', mouse))
    isLoaded.value = true
    await nextTick()
    releaseOver(row('Archive'), mouse)
    await flushPromises()
    expect(onPick).toHaveBeenCalledWith('Archive')
  })

  it('很快在外面松开：菜单保持打开，什么都不执行', async () => {
    const { onPick, onOpenChange, isLoaded } = renderMenus({ isOpen: true, isLoaded: false })
    document.querySelector('[data-testid="stand-in"]')!.dispatchEvent(new PointerEvent('pointerdown', mouse))
    isLoaded.value = true
    await nextTick()
    document.body.dispatchEvent(new PointerEvent('pointerup', mouseUp))
    document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await flushPromises()
    expect(onPick).not.toHaveBeenCalled()
    expect(onOpenChange).not.toHaveBeenCalledWith(false)
  })

  it('不接手指：手指按着时挂载打开的菜单，在行上抬起什么都不选', async () => {
    const { onPick, isLoaded } = renderMenus({ isOpen: true, isLoaded: false })
    document.querySelector('[data-testid="stand-in"]')!.dispatchEvent(new PointerEvent('pointerdown', finger))
    isLoaded.value = true
    await nextTick()
    releaseOver(row('Archive'), finger)
    await flushPromises()
    expect(onPick).not.toHaveBeenCalled()
  })

  it('按压期间有按键时不接', async () => {
    const { onPick, isLoaded } = renderMenus({ isOpen: true, isLoaded: false })
    document.querySelector('[data-testid="stand-in"]')!.dispatchEvent(new PointerEvent('pointerdown', mouse))
    document.body.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key: 'Shift' }))
    isLoaded.value = true
    await nextTick()
    releaseOver(row('Archive'), mouse)
    await flushPromises()
    expect(onPick).not.toHaveBeenCalled()
  })

  it('别的菜单已经接管的按压不接', async () => {
    const { onPick, isOpen } = renderMenus()
    // 这一下打开了 Sort 菜单，归它的按压模型。
    trigger('Sort').dispatchEvent(new PointerEvent('pointerdown', mouse))
    isOpen.value = true
    await nextTick()
    releaseOver(row('Archive'), mouse)
    await flushPromises()
    expect(onPick).not.toHaveBeenCalled()
  })
})

describe('dropdownMenu 触发器上的非主键', () => {
  it.each([['右键', 2], ['中键', 1]])('%s在触发器上按下既不打开菜单，也不接管这次按压', async (_name, button) => {
    const { onOpenChange } = renderMenus()
    const views = trigger('Views')
    const down = new PointerEvent('pointerdown', { ...mouse, button, buttons: 1 << (button === 1 ? 2 : 1) })
    views.dispatchEvent(down)
    await nextTick()
    expect(views.getAttribute('aria-expanded')).toBe('false')
    expect(unclaimedMousePressInFlight()).toBe(down)
    views.dispatchEvent(new PointerEvent('pointerup', { ...mouse, button, buttons: 0 }))
    await nextTick()
    expect(views.getAttribute('aria-expanded')).toBe('false')
    expect(onOpenChange).not.toHaveBeenCalled()
  })
})
