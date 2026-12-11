/**
 * @file DropdownMenuAdoptedPress.fresh.test.ts
 * @output 全新的模块状态下（单独的测试文件，手势计数器还没装过监听），页面上的第一次鼠标按压
 *   在别的控件上按下、按压中打开受控菜单，菜单照样接管这次按压
 * @position DropdownMenuAdoptedPress.test.ts 的补充：那里的用例共用一份已装好的监听
 */

import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import DropdownMenu from './DropdownMenu.vue'
import DropdownMenuItem from './DropdownMenuItem.vue'

enableAutoUnmount(afterEach)

const mouse = { bubbles: true, pointerType: 'mouse', pointerId: 1, button: 0, buttons: 1 }

describe('dropdownMenu 接管页面上的第一次按压', () => {
  it('第一次按压按在别的控件上、按压中打开受控菜单：松开在哪一行就执行哪一行', async () => {
    const fromPoint = document.elementFromPoint.bind(document)
    document.elementFromPoint = () => null
    try {
      const onPick = vi.fn()
      const isOpen = ref(false)
      mount(defineComponent(() => () => [
        h('button', { 'type': 'button', 'data-testid': 'opener', 'onPointerdown': () => {
          isOpen.value = true
        } }, 'Open'),
        h(DropdownMenu, { 'button': { label: 'Views' }, 'isMenuOpen': isOpen.value, 'onUpdate:isMenuOpen': () => {} }, () => [
          h(DropdownMenuItem, { label: 'Inbox', onClick: () => onPick('Inbox') }),
        ]),
      ]), { attachTo: document.body })

      document.querySelector('[data-testid="opener"]')!.dispatchEvent(new PointerEvent('pointerdown', mouse))
      await nextTick()
      const row = document.querySelector<HTMLElement>('.astryx-dropdown-menu [role="menuitem"]')!
      row.dispatchEvent(new PointerEvent('pointermove', mouse))
      row.dispatchEvent(new PointerEvent('pointerup', { ...mouse, buttons: 0 }))
      await flushPromises()
      expect(onPick).toHaveBeenCalledWith('Inbox')
    }
    finally {
      document.elementFromPoint = fromPoint
    }
  })
})
