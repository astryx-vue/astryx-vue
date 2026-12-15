import type { Component, VNodeChild } from 'vue'
import type { ListInputColumn } from './types.js'
import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import ListInput from './ListInput.vue'

const announce = vi.hoisted(() => vi.fn())

vi.mock('../composables/useAnnounce.js', () => ({ useAnnounce: () => announce }))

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
    'onInput': (event: Event) => updateItem({ ...item, name: (event.target as HTMLInputElement).value }, 'name'),
  }) as VNodeChild,
}

afterEach(() => {
  document.body.innerHTML = ''
  announce.mockClear()
})

async function flush(): Promise<void> {
  await nextTick()
  await flushPromises()
  await nextTick()
}

/** 使用方自己决定什么时候应用改动：`apply` 为 false 时请求先不进值。 */
function mountList(initial: Guest[]) {
  const value = ref<Guest[]>(initial)
  const requested = ref<Guest[] | null>(null)
  let nextId = 1
  const wrapper = mount(defineComponent({
    setup: () => () => [
      h('button', { type: 'button', id: 'outside' }, 'Outside'),
      h(ListComponent, {
        'label': 'Guests',
        'itemName': 'guest',
        'modelValue': value.value,
        'getItemKey': (item: Guest) => item.id,
        'createItem': () => ({ id: `new-${nextId++}`, name: '' }),
        'columns': [column],
        'onUpdate:modelValue': (next: Guest[]) => {
          requested.value = next
        },
      }),
    ],
  }), { attachTo: document.body })
  return { wrapper, value, requested }
}

function button(name: string): HTMLButtonElement {
  return [...document.querySelectorAll<HTMLButtonElement>('button')]
    .find(element => (element.getAttribute('aria-label') ?? element.textContent?.trim()) === name)!
}

describe('listInput applies a change only once the owner does', () => {
  it('announces nothing and keeps focus while the owner holds an add back', async () => {
    const { value, requested } = mountList([{ id: 'ada', name: 'Ada' }])
    const add = button('Add guest')
    add.focus()
    add.click()
    await flush()
    expect(announce).not.toHaveBeenCalled()
    expect(document.activeElement).toBe(add)

    // 别处的一次改动不会把焦点拉走。
    value.value = [{ id: 'ada', name: 'Ada Lovelace' }]
    await flush()
    expect(announce).not.toHaveBeenCalled()
    expect(document.activeElement).toBe(add)

    // 使用方晚些应用：这时才播报，焦点才移到新记录。
    value.value = requested.value!
    await flush()
    expect(announce).toHaveBeenCalledWith('Added guest 2.')
    expect(document.activeElement).toBe(document.querySelector('input[aria-label="Name, guest 2 of 2"]'))
  })

  it('leaves focus where the person moved it before the owner applied the change', async () => {
    const { value, requested } = mountList([{ id: 'ada', name: 'Ada' }, { id: 'grace', name: 'Grace' }])
    button('Remove guest 1').focus()
    button('Remove guest 1').click()
    await flush()
    const outside = document.getElementById('outside')!
    outside.focus()
    value.value = requested.value!
    await flush()
    expect(announce).toHaveBeenCalledWith('Removed guest 1.')
    expect(document.activeElement).toBe(outside)
  })

  it('moves focus to the record now in a removed record’s place when its planned neighbour also left', async () => {
    const { value, requested } = mountList([{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }, { id: 'c', name: 'C' }])
    button('Remove guest 1').focus()
    button('Remove guest 1').click()
    await flush()
    expect(requested.value!.map(item => item.id)).toEqual(['b', 'c'])
    value.value = [{ id: 'c', name: 'C' }]
    await flush()
    expect(document.activeElement).toBe(document.querySelector('[data-list-input-remove]'))
  })
})
