import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import Toolbar from '../Toolbar/Toolbar.vue'
import SegmentedControl from './SegmentedControl.vue'
import SegmentedControlItem from './SegmentedControlItem.vue'

describe('segmented-control ArrowUp/Down and Toolbar coordination', () => {
  const nativeMatches = HTMLElement.prototype.matches

  afterEach(() => {
    vi.restoreAllMocks()
    document.body.innerHTML = ''
  })

  function treatFocusAsVisible(): void {
    vi.spyOn(HTMLElement.prototype, 'matches').mockImplementation(function (this: HTMLElement, selector: string) {
      if (selector === ':focus-visible')
        return true
      return nativeMatches.call(this, selector)
    } as HTMLElement['matches'])
  }

  it('supports ArrowDown and ArrowUp in DOM order (including wrapping and RTL)', async () => {
    const value = ref('grid')
    const Host = defineComponent({
      setup() {
        return () => h(SegmentedControl, {
          'label': 'View',
          'modelValue': value.value,
          'dir': 'rtl',
          'style': { direction: 'rtl' },
          'onUpdate:modelValue': (next: unknown) => { value.value = String(next) },
        }, () => [
          h(SegmentedControlItem, { value: 'grid', label: 'Grid' }),
          h(SegmentedControlItem, { value: 'list', label: 'List', isDisabled: true }),
          h(SegmentedControlItem, { value: 'table', label: 'Table' }),
          h(SegmentedControlItem, { value: 'board', label: 'Board' }),
        ])
      },
    })
    const wrapper = mount(Host, { attachTo: document.body })
    const [grid, , table, board] = wrapper.findAll<HTMLButtonElement>('[role="radio"]').map(b => b.element)

    grid!.focus()
    await wrapper.get('[role="radiogroup"]').trigger('keydown', { key: 'ArrowDown' })
    expect(document.activeElement).toBe(table)
    expect(value.value).toBe('table')

    await wrapper.get('[role="radiogroup"]').trigger('keydown', { key: 'ArrowDown' })
    expect(document.activeElement).toBe(board)
    expect(value.value).toBe('board')

    await wrapper.get('[role="radiogroup"]').trigger('keydown', { key: 'ArrowDown' })
    expect(document.activeElement).toBe(grid)
    expect(value.value).toBe('grid')

    await wrapper.get('[role="radiogroup"]').trigger('keydown', { key: 'ArrowUp' })
    expect(document.activeElement).toBe(board)
    expect(value.value).toBe('board')

    // ArrowRight in RTL moves toward start (previous DOM item).
    await wrapper.get('[role="radiogroup"]').trigger('keydown', { key: 'ArrowRight' })
    expect(document.activeElement).toBe(table)
    expect(value.value).toBe('table')
    wrapper.unmount()
  })

  function hintKeys(wrapper: ReturnType<typeof mount>): string[] {
    return wrapper.findAll('.astryx-keyboard-hint kbd').map(k => k.text())
  }

  it('shows all four arrows in the keyboard hint outside a toolbar', async () => {
    treatFocusAsVisible()
    const wrapper = mount(SegmentedControl, {
      attachTo: document.body,
      props: { label: 'View', modelValue: 'list' },
      slots: {
        default: () => [
          h(SegmentedControlItem, { value: 'list', label: 'List' }),
          h(SegmentedControlItem, { value: 'grid', label: 'Grid' }),
        ],
      },
    })
    const first = wrapper.findAll<HTMLButtonElement>('[role="radio"]')[0]!.element
    first.focus()
    await nextTick()
    expect(wrapper.get('.astryx-keyboard-hint').isVisible()).toBe(true)
    expect(hintKeys(wrapper)).toEqual(['←', '→', '↑', '↓'])
    wrapper.unmount()
  })

  it('inside a horizontal Toolbar: arrows move focus without selecting, edge yields to Toolbar, click selects', async () => {
    treatFocusAsVisible()
    const value = ref('list')
    const Host = defineComponent({
      setup() {
        return () => h(Toolbar, { label: 'Actions' }, {
          start: () => [
            h('button', { type: 'button', class: 'before' }, 'Before'),
            h(SegmentedControl, {
              'label': 'View',
              'modelValue': value.value,
              'onUpdate:modelValue': (next: unknown) => { value.value = String(next) },
            }, () => [
              h(SegmentedControlItem, { value: 'list', label: 'List' }),
              h(SegmentedControlItem, { value: 'grid', label: 'Grid' }),
            ]),
            h('button', { type: 'button', class: 'after' }, 'After'),
          ],
        })
      },
    })
    const wrapper = mount(Host, { attachTo: document.body })
    const [list, grid] = wrapper.findAll<HTMLButtonElement>('[role="radio"]').map(b => b.element)
    const after = wrapper.get('.after').element as HTMLButtonElement

    list!.focus()
    await nextTick()
    expect(wrapper.get('.astryx-keyboard-hint').isVisible()).toBe(true)
    expect(hintKeys(wrapper)).toEqual(['←', '→'])

    list!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }))
    await nextTick()
    expect(document.activeElement).toBe(grid)
    expect(value.value).toBe('list')

    grid!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }))
    await nextTick()
    expect(document.activeElement).toBe(after)
    expect(value.value).toBe('list')

    await wrapper.findAll('[role="radio"]')[1]!.trigger('click')
    expect(value.value).toBe('grid')
    wrapper.unmount()
  })

  it('inside a vertical Toolbar: ArrowDown yields at edge to Toolbar and hint shows horizontal arrows', async () => {
    treatFocusAsVisible()
    const Host = defineComponent({
      setup() {
        return () => h(Toolbar, { label: 'Actions', orientation: 'vertical' }, {
          start: () => [
            h('button', { type: 'button', class: 'before' }, 'Before'),
            h(SegmentedControl, { label: 'View', modelValue: 'list' }, () => [
              h(SegmentedControlItem, { value: 'list', label: 'List' }),
              h(SegmentedControlItem, { value: 'grid', label: 'Grid' }),
            ]),
            h('button', { type: 'button', class: 'after' }, 'After'),
          ],
        })
      },
    })
    const wrapper = mount(Host, { attachTo: document.body })
    const [list, grid] = wrapper.findAll<HTMLButtonElement>('[role="radio"]').map(b => b.element)
    const after = wrapper.get('.after').element as HTMLButtonElement

    list!.focus()
    await nextTick()
    expect(wrapper.get('.astryx-keyboard-hint').isVisible()).toBe(true)
    expect(hintKeys(wrapper)).toEqual(['←', '→'])

    list!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }))
    await nextTick()
    expect(document.activeElement).toBe(grid)
    expect(wrapper.get('.astryx-keyboard-hint').isVisible()).toBe(false)

    grid!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }))
    await nextTick()
    expect(document.activeElement).toBe(after)
    wrapper.unmount()
  })
})
