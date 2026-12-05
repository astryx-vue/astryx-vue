import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import MultiSelector from '../MultiSelector/MultiSelector.vue'
import Selector from './Selector.vue'

/**
 * 没有选项可显示时，弹出层是一个以标签命名的 group，空状态文字是它的内容：
 * 空的 listbox / grid 不合法。一有选项又回到 listbox。
 */

async function flush(): Promise<void> {
  await flushPromises()
  await nextTick()
}

afterEach(() => {
  document.body.innerHTML = ''
})

describe('selector empty popup', () => {
  it('is a group named by the label while no option shows, and a listbox again once one does', async () => {
    const wrapper = mount(Selector, {
      attachTo: document.body,
      props: { label: 'Fruit', options: [], emptyText: 'Nothing here' },
    })
    await wrapper.get('.astryx-selector-trigger').trigger('click')
    await flush()
    const popup = document.querySelector<HTMLElement>('.astryx-selector-listbox')!
    expect(popup.getAttribute('role')).toBe('group')
    expect(popup.getAttribute('aria-label')).toBe('Fruit')
    const empty = popup.querySelector('.astryx-selector-empty')!
    expect(empty.textContent?.trim()).toBe('Nothing here')
    expect(empty.hasAttribute('role')).toBe(false)

    await wrapper.setProps({ options: [{ value: 'a', label: 'Apple' }] })
    await flush()
    expect(popup.getAttribute('role')).toBe('listbox')
    wrapper.unmount()
  })

  it('keeps the listbox role while loading, when no empty message shows', async () => {
    const wrapper = mount(Selector, {
      attachTo: document.body,
      props: { label: 'Fruit', options: [], isLoading: true },
    })
    await wrapper.get('.astryx-selector-trigger').trigger('click')
    await flush()
    expect(document.querySelector('.astryx-selector-listbox')?.getAttribute('role')).toBe('listbox')
    wrapper.unmount()
  })
})

describe('multi selector empty popup', () => {
  it('is a group without aria-multiselectable while a search matches nothing', async () => {
    const wrapper = mount(MultiSelector, {
      attachTo: document.body,
      props: { label: 'Tags', options: ['Red', 'Green'], searchable: true },
    })
    await wrapper.get('.astryx-multi-selector-trigger').trigger('click')
    await flush()
    const popup = document.querySelector<HTMLElement>('.astryx-multi-selector-listbox')!
    expect(popup.getAttribute('role')).toBe('listbox')
    expect(popup.getAttribute('aria-multiselectable')).toBe('true')

    const search = document.querySelector<HTMLInputElement>('.astryx-multi-selector-search-input')!
    search.value = 'zzz'
    search.dispatchEvent(new Event('input', { bubbles: true }))
    await flush()
    expect(popup.getAttribute('role')).toBe('group')
    expect(popup.getAttribute('aria-label')).toBe('Tags')
    expect(popup.hasAttribute('aria-multiselectable')).toBe(false)
    expect(popup.querySelector('.astryx-multi-selector-empty')?.hasAttribute('role')).toBe(false)
    wrapper.unmount()
  })
})
