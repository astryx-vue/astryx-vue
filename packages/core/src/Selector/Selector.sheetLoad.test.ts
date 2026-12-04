import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import MultiSelector from '../MultiSelector/MultiSelector.vue'
import Selector from './Selector.vue'

const preload = vi.hoisted(() => vi.fn(async () => true))

vi.mock('../BottomSheet/lazyBottomSheet.js', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../BottomSheet/lazyBottomSheet.js')>()
  return { ...actual, preloadBottomSheet: preload }
})

/** Selector、MultiSelector 的底部弹层按需加载：只用浮层时不请求，会用底部弹层时挂载后先加载好。 */
const options = [{ value: 'apple', label: 'Apple' }, { value: 'banana', label: 'Banana' }]

afterEach(() => {
  preload.mockClear()
})

describe.each([
  ['Selector', Selector],
  ['MultiSelector', MultiSelector],
] as const)('%s bottom sheet loading', (_name, component) => {
  it('does not load the bottom sheet for a popover', async () => {
    const wrapper = mount(component as typeof Selector, { props: { options, label: 'Fruit', presentation: 'popover' } })
    await flushPromises()
    expect(preload).not.toHaveBeenCalled()
    wrapper.unmount()
  })

  it('loads the bottom sheet once mounted when it presents as one, before it opens', async () => {
    const wrapper = mount(component as typeof Selector, { props: { options, label: 'Fruit', presentation: 'bottom-sheet' } })
    await flushPromises()
    expect(preload).toHaveBeenCalled()
    expect(document.querySelector('dialog')).toBeNull()
    wrapper.unmount()
  })
})
