import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import SegmentedControl from './SegmentedControl.vue'
import SegmentedControlItem from './SegmentedControlItem.vue'

enableAutoUnmount(afterEach)
afterEach(() => {
  document.body.innerHTML = ''
})

function renderControl(attrs: Record<string, unknown> = {}, props: Record<string, unknown> = {}, itemAttrs: Record<string, unknown> = {}) {
  const wrapper = mount(SegmentedControl, {
    attachTo: document.body,
    attrs,
    props: {
      'label': 'View',
      'modelValue': 'a',
      'onUpdate:modelValue': (value: unknown) => {
        void wrapper.setProps({ modelValue: value as string })
      },
      ...props,
    },
    slots: {
      default: () => [
        h(SegmentedControlItem, { label: 'A', value: 'a', ...itemAttrs }),
        h(SegmentedControlItem, { label: 'B', value: 'b' }),
      ],
    },
  })
  return wrapper
}

describe('segmented-control caller handlers', () => {
  it('keeps selection-follows-focus when an app focus handler calls preventDefault()', async () => {
    const onFocusin = vi.fn((event: FocusEvent) => event.preventDefault())
    const wrapper = renderControl({ onFocusin })
    const segments = wrapper.findAll<HTMLButtonElement>('[role="radio"]')
    // A focus move inside the group, sent cancelable so the handler's call takes.
    segments[1]!.element.dispatchEvent(new FocusEvent('focusin', { bubbles: true, cancelable: true, relatedTarget: segments[0]!.element }))
    await nextTick()

    expect(onFocusin).toHaveBeenCalled()
    expect(onFocusin.mock.calls[0]![0].defaultPrevented).toBe(true)
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['b'])
  })

  it('runs no caller handler but focus and blur on a disabled control', async () => {
    const onKeydown = vi.fn()
    const onPointerdown = vi.fn()
    const onFocusin = vi.fn()
    const wrapper = renderControl({ onKeydown, onPointerdown, onFocusin }, { isDisabled: true, disabledMessage: 'Locked' })
    const group = wrapper.get('[role="radiogroup"]')
    const selected = wrapper.get<HTMLButtonElement>('[role="radio"][aria-checked="true"]')

    selected.element.focus()
    await group.trigger('keydown', { key: 'ArrowRight' })
    await group.trigger('pointerdown')

    expect(onFocusin).toHaveBeenCalled()
    expect(onKeydown).not.toHaveBeenCalled()
    expect(onPointerdown).not.toHaveBeenCalled()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('runs no caller handler but focus and blur on a disabled segment', async () => {
    const onPointerdown = vi.fn()
    const onFocus = vi.fn()
    const wrapper = renderControl({}, { modelValue: 'b' }, { isDisabled: true, onPointerdown, onFocus })
    const segment = wrapper.get('[role="radio"]')

    await segment.trigger('pointerdown')
    await segment.trigger('focus')

    expect(onPointerdown).not.toHaveBeenCalled()
    expect(onFocus).toHaveBeenCalled()
  })
})

describe('segmented-control stylesheet', () => {
  const css = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '../../styles/segmented-control.css'), 'utf8')

  it('grows a segment with a label line taller than its size', () => {
    for (const [size, height] of [['sm', 28], ['md', 32], ['lg', 36]] as const) {
      const start = css.indexOf(`.astryx-segmented-control-item[data-size='${size}'] {`)
      expect(css.slice(start, css.indexOf('}', start))).toContain(`height: max(${height}px, 1lh)`)
    }
  })

  it('changes segment colours at once under a theme that reduces motion', () => {
    const start = css.indexOf(':where([data-astryx-reduced-motion]) .astryx-segmented-control-item')
    expect(start).toBeGreaterThanOrEqual(0)
    expect(css.slice(start, css.indexOf('}', start))).toContain('transition-duration: 0s')
  })
})
