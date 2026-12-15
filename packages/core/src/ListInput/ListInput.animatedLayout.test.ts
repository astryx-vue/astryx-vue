/**
 * @file ListInput.animatedLayout.test.ts
 * @input vitest (happy-dom)、替换掉的布局动效模块、真实的 ListInput
 * @output 传了 `animatedLayout` 的 ListInput 把自己要的添加和删除报告给句柄：新记录入场，删掉的记录放回原处播退场；
 *   编辑字段不报告；不传句柄时立即变化。焦点和播报不等动效
 */
import type { Component, VNodeChild } from 'vue'
import type { AnimatedLayout } from '../motion/layout/index.js'
import type { ListInputColumn } from './types.js'
import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import * as layout from '../motion/layout/index.js'
import ListInput from './ListInput.vue'

const announce = vi.hoisted(() => vi.fn())

vi.mock('../composables/useAnnounce.js', () => ({ useAnnounce: () => announce }))

vi.mock('../motion/layout/index.js', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../motion/layout/index.js')>()
  return {
    ...actual,
    holdLayoutExit: vi.fn(() => false),
    playLayoutChange: vi.fn(() => null),
    reportLayoutChange: vi.fn(() => ({ measureBefore: vi.fn(), animate: vi.fn(() => true) })),
  }
})

// 和 useAnimatedLayout 一样，句柄带着 List 要用的布局动效函数（这里是上面换掉的那几个）。
const handle = layout.createAnimatedLayout(() => null, {
  reportLayoutChange: layout.reportLayoutChange,
  playLayoutChange: layout.playLayoutChange,
  holdLayoutExit: layout.holdLayoutExit,
})

interface Guest {
  id: string
  name: string
}

const ListComponent = ListInput as unknown as Component
const column: ListInputColumn<Guest> = {
  key: 'name',
  header: 'Name',
  renderInput: ({ item, label, updateItem }) => h('input', {
    'aria-label': label,
    'value': item.name,
    'onInput': (event: Event) => updateItem({ ...item, name: (event.target as HTMLInputElement).value }),
  }) as VNodeChild,
}

const ROW_PX = 40

/** happy-dom 不排版：列表里每条记录的盒子按它的位置给出，一条 40px。 */
function stubRowBoxes(): void {
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
    const index = this.parentElement == null ? 0 : [...this.parentElement.children].indexOf(this)
    const top = this.tagName === 'LI' ? index * ROW_PX : 0
    return { top, bottom: top + ROW_PX, left: 0, right: 300, width: 300, height: ROW_PX, x: 0, y: top, toJSON: () => ({}) } as DOMRect
  })
}

function mountList(animatedLayout: AnimatedLayout | undefined) {
  const value = ref<Guest[]>([{ id: 'ada', name: 'Ada' }, { id: 'grace', name: 'Grace' }])
  return mount(defineComponent({
    setup: () => () => h(ListComponent, {
      'label': 'Guests',
      'itemName': 'guest',
      'modelValue': value.value,
      'getItemKey': (item: Guest) => item.id,
      'createItem': () => ({ id: 'linus', name: 'Linus' }),
      'columns': [column],
      animatedLayout,
      'onUpdate:modelValue': (next: Guest[]) => {
        value.value = next
      },
    }),
  }), { attachTo: document.body })
}

async function flush(): Promise<void> {
  await nextTick()
  await flushPromises()
  await nextTick()
}

async function click(name: string): Promise<void> {
  const button = [...document.querySelectorAll<HTMLButtonElement>('button')]
    .find(element => element.closest('[aria-hidden="true"]') == null && (element.getAttribute('aria-label') ?? element.textContent?.trim()) === name)!
  button.focus()
  button.click()
  await flush()
}

function input(name: string): HTMLInputElement {
  return [...document.querySelectorAll<HTMLInputElement>('input')].find(element => element.value === name)!
}

beforeEach(stubRowBoxes)

afterEach(() => {
  vi.restoreAllMocks()
  vi.clearAllMocks()
  document.body.innerHTML = ''
})

describe('listInput with an animatedLayout handle', () => {
  it('changes at once without a handle', async () => {
    mountList(undefined)
    await click('Add guest')
    expect(document.activeElement).toBe(input('Linus'))
    expect(layout.reportLayoutChange).not.toHaveBeenCalled()
    expect(layout.playLayoutChange).not.toHaveBeenCalled()
  })

  it('reports an add to its handle and enters the added record, with focus already on its first field', async () => {
    mountList(handle)
    await click('Add guest')
    expect(layout.reportLayoutChange).toHaveBeenCalled()
    const added = input('Linus')
    expect(document.activeElement).toBe(added)
    expect(layout.playLayoutChange).toHaveBeenCalledWith(handle, added.closest('li'))
    expect(announce).toHaveBeenCalledWith('Added guest 3.')
  })

  it('keeps a removed record in its place, hidden, for its exit, while focus and the list read the new value', async () => {
    let endExit: (() => void) | undefined
    vi.mocked(layout.holdLayoutExit).mockImplementationOnce((_handle, _element, done) => {
      endExit = done
      return true
    })
    mountList(handle)
    await click('Remove guest 1')

    expect(layout.reportLayoutChange).toHaveBeenCalled()
    const leaving = input('Ada').closest('li')!
    expect(leaving.getAttribute('aria-hidden')).toBe('true')
    expect(leaving.hasAttribute('data-astryx-leaving')).toBe(true)
    expect(layout.holdLayoutExit).toHaveBeenCalledWith(handle, leaving, expect.any(Function))
    expect(document.querySelectorAll('li.astryx-list-input__item:not([aria-hidden])')).toHaveLength(1)
    // 焦点落在现在排第一的那条的删除按钮上，不落进正在退场的记录。
    const remove = document.activeElement as HTMLElement
    expect(remove.getAttribute('aria-label')).toBe('Remove guest 1')
    expect(leaving.contains(remove)).toBe(false)
    expect(announce).toHaveBeenCalledWith('Removed guest 1.')

    endExit?.()
    expect(document.contains(leaving)).toBe(false)
  })

  it('shows the empty state at once when the last record goes, with the leaving records after it until their exits end', async () => {
    const exits: (() => void)[] = []
    vi.mocked(layout.holdLayoutExit).mockImplementation((_handle, _element, done) => {
      exits.push(done)
      return true
    })
    mountList(handle)
    await click('Remove guest 1')
    await click('Remove guest 1')

    const rows = [...document.querySelector('ol')!.children] as HTMLElement[]
    expect(rows.map(row => row.className)).toEqual([
      'astryx-list-input__empty-item',
      'astryx-list-input__item',
      'astryx-list-input__item',
    ])
    expect(rows.slice(1).map(row => row.querySelector('input')?.value)).toEqual(['Ada', 'Grace'])
    expect(rows.slice(1).every(row => row.getAttribute('aria-hidden') === 'true')).toBe(true)
    expect(document.activeElement?.textContent?.trim()).toBe('Add guest')

    for (const done of exits)
      done()
    expect([...document.querySelector('ol')!.children].map(row => row.className)).toEqual(['astryx-list-input__empty-item'])
  })

  it('reports nothing while a field is edited', async () => {
    mountList(handle)
    await flush()
    const field = input('Ada')
    field.value = 'Ada Lovelace'
    field.dispatchEvent(new Event('input'))
    await flush()
    expect(input('Ada Lovelace')).toBeDefined()
    expect(layout.reportLayoutChange).not.toHaveBeenCalled()
  })
})
