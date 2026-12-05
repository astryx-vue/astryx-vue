import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import { useFocusAcrossSwap } from './focusAcrossSwap.js'

enableAutoUnmount(afterEach)

/** `kind` 为 a 时渲染按钮 A；为 b 时按钮 B 可能不在列表里，而由页面上已有的菜单按钮代替。 */
function harness(hasFallback: boolean, isReplacementShown = true) {
  const kind = ref<'a' | 'b'>('a')
  const root = ref<HTMLElement | null>(null)
  const menu = ref<HTMLElement | null>(null)
  const Harness = defineComponent({
    setup() {
      useFocusAcrossSwap(
        () => root.value,
        '[data-swap]',
        () => kind.value,
        hasFallback ? { getFallbackTarget: () => menu.value } : {},
      )
      return () => h('div', [
        h('div', { ref: root }, [
          kind.value === 'a'
            ? h('button', { 'type': 'button', 'data-swap': 'a', 'key': 'a' }, 'A')
            : isReplacementShown
              ? h('button', { 'type': 'button', 'data-swap': 'b', 'key': 'b' }, 'B')
              : null,
        ]),
        h('button', { type: 'button', ref: menu, id: 'menu' }, 'More'),
      ])
    },
  })
  const wrapper = mount(Harness, { attachTo: document.body })
  return { wrapper, kind }
}

describe('useFocusAcrossSwap', () => {
  it('hands focus to the element that replaces the focused one', async () => {
    const { wrapper, kind } = harness(false)
    ;(wrapper.get('[data-swap="a"]').element as HTMLElement).focus()
    kind.value = 'b'
    await nextTick()
    await nextTick()
    expect(document.activeElement).toBe(wrapper.get('[data-swap="b"]').element)
  })

  it('hands focus to the fallback when no element replaces the focused one', async () => {
    const { wrapper, kind } = harness(true, false)
    ;(wrapper.get('[data-swap="a"]').element as HTMLElement).focus()
    kind.value = 'b'
    await nextTick()
    await nextTick()
    expect(document.activeElement).toBe(wrapper.get('#menu').element)
  })

  it('leaves focus alone without a fallback when no element replaces the focused one', async () => {
    const { wrapper, kind } = harness(false, false)
    ;(wrapper.get('[data-swap="a"]').element as HTMLElement).focus()
    kind.value = 'b'
    await nextTick()
    await nextTick()
    expect(document.activeElement).toBe(document.body)
  })

  it('does not move focus to the fallback when the swapped element did not hold it', async () => {
    const { kind } = harness(true, false)
    const outside = document.createElement('input')
    document.body.append(outside)
    outside.focus()
    kind.value = 'b'
    await nextTick()
    await nextTick()
    expect(document.activeElement).toBe(outside)
    outside.remove()
  })
})
