/**
 * @file ListInput.addEnter.test.ts
 * @input vitest (happy-dom)、真实的布局动效模块、记录调用的 Element.animate 替身、按位置给出的盒子
 * @output 传了 `animatedLayout` 的 ListInput 添加记录时，新记录的行走共用的布局动效入场：从透明开始淡入
 */
import type { VNodeChild } from 'vue'
import type { ListInputColumn } from './types.js'
import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import { createAnimatedLayout, holdLayoutExit, playLayoutChange, reportLayoutChange } from '../motion/layout/index.js'
import ListInput from './ListInput.vue'

interface Guest {
  id: string
  name: string
}

interface Played {
  element: Element
  keyframes: Keyframe[]
}

const ROW_PX = 40
const AREA_PX = 400

let played: Played[] = []
const originalAnimate = Element.prototype.animate

const column: ListInputColumn<Guest> = {
  key: 'name',
  header: 'Name',
  renderInput: ({ item, label, updateItem }) => h('input', {
    'aria-label': label,
    'value': item.name,
    'onInput': (event: Event) => updateItem({ ...item, name: (event.target as HTMLInputElement).value }),
  }) as VNodeChild,
}

beforeEach(() => {
  played = []
  Element.prototype.animate = function (this: Element, keyframes: Keyframe[] | PropertyIndexedKeyframes | null) {
    played.push({ element: this, keyframes: keyframes as Keyframe[] })
    return {
      cancel: vi.fn(),
      finish: vi.fn(),
      addEventListener() {},
      removeEventListener() {},
      currentTime: 0,
      playState: 'running',
    } as unknown as Animation
  }
  // happy-dom 不排版：列表的直接子行按位置一行 40px，其余元素都是 400px 高、装得下新行的区域。
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
    const list = this.closest('ol, ul')
    const top = list != null && this.parentElement === list ? [...list.children].indexOf(this) * ROW_PX : 0
    const height = list != null && this.parentElement === list ? ROW_PX : AREA_PX
    return { top, bottom: top + height, left: 0, right: 300, width: 300, height, x: 0, y: top, toJSON: () => ({}) } as DOMRect
  })
})

afterEach(() => {
  Element.prototype.animate = originalAnimate
  vi.restoreAllMocks()
  document.body.innerHTML = ''
})

function mountList() {
  const container = ref<HTMLElement | null>(null)
  const handle = createAnimatedLayout(() => container.value, { reportLayoutChange, playLayoutChange, holdLayoutExit })
  const value = ref<Guest[]>([{ id: 'ada', name: 'Ada' }, { id: 'grace', name: 'Grace' }])
  return mount(defineComponent({
    setup: () => () => h('div', { ref: container }, h(ListInput as never, {
      'label': 'Guests',
      'itemName': 'guest',
      'modelValue': value.value,
      'getItemKey': (item: Guest) => item.id,
      'createItem': () => ({ id: 'linus', name: 'Linus' }),
      'columns': [column],
      'animatedLayout': handle,
      'onUpdate:modelValue': (next: Guest[]) => {
        value.value = next
      },
    })),
  }), { attachTo: document.body })
}

describe('listInput adding a record with an animatedLayout handle', () => {
  it('enters the added record\'s row on the shared layout motion, fading in from transparent', async () => {
    mountList()
    const add = [...document.querySelectorAll<HTMLButtonElement>('button')]
      .find(button => button.textContent?.trim() === 'Add guest')!
    add.focus()
    add.click()
    await nextTick()
    await flushPromises()
    await nextTick()

    const added = [...document.querySelectorAll<HTMLInputElement>('input')].find(input => input.value === 'Linus')!
    expect(document.activeElement).toBe(added)
    const row = added.closest('li')
    const entrance = played.find(entry => entry.element === row)
    expect(entrance).toBeDefined()
    expect(entrance?.keyframes[0]).toMatchObject({ opacity: 0 })
  })
})
