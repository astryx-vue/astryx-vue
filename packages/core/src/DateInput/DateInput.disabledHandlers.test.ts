import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import TimeInput from '../TimeInput/TimeInput.vue'
import DateInput from './DateInput.vue'

/** 禁用的日期、时间字段仍能聚焦，但除了聚焦和失焦不运行调用方的处理函数（spec:AST-085 FR2）。 */

beforeEach(() => {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
    onchange: null,
  }))
})

afterEach(() => {
  document.body.innerHTML = ''
  vi.unstubAllGlobals()
})

function handlers() {
  return {
    onClick: vi.fn(),
    onKeydown: vi.fn(),
    onKeyup: vi.fn(),
    onPaste: vi.fn(),
    onPointerdown: vi.fn(),
    onFocus: vi.fn(),
    onBlur: vi.fn(),
  }
}

async function exercise(input: HTMLElement): Promise<void> {
  input.dispatchEvent(new FocusEvent('focus'))
  input.dispatchEvent(new Event('pointerdown', { bubbles: true }))
  input.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  input.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true }))
  input.dispatchEvent(new KeyboardEvent('keyup', { key: 'a', bubbles: true }))
  input.dispatchEvent(new Event('paste', { bubbles: true }))
  input.dispatchEvent(new FocusEvent('blur'))
}

let CALLER: ReturnType<typeof handlers>

const CASES = [
  ['DateInput popover', () => mount(DateInput, { attachTo: document.body, props: { label: 'Due', presentation: 'popover', disabled: true }, attrs: CALLER }), 'input[role="combobox"]'],
  ['DateInput native', () => mount(DateInput, { attachTo: document.body, props: { label: 'Due', presentation: 'native', disabled: true }, attrs: CALLER }), 'input[type="date"]'],
  ['TimeInput', () => mount(TimeInput, { attachTo: document.body, props: { label: 'Start', isDisabled: true }, attrs: CALLER }), 'input.astryx-time-input-control'],
] as const

describe('disabled date and time fields withhold caller handlers', () => {
  it.each(CASES)('%s runs only a caller focus and blur', async (_name, mountField, selector) => {
    CALLER = handlers()
    const wrapper = mountField()
    await exercise(wrapper.get(selector).element as HTMLElement)
    expect(CALLER.onClick).not.toHaveBeenCalled()
    expect(CALLER.onKeydown).not.toHaveBeenCalled()
    expect(CALLER.onKeyup).not.toHaveBeenCalled()
    expect(CALLER.onPaste).not.toHaveBeenCalled()
    expect(CALLER.onPointerdown).not.toHaveBeenCalled()
    expect(CALLER.onFocus).toHaveBeenCalledOnce()
    expect(CALLER.onBlur).toHaveBeenCalledOnce()
  })

  it('an enabled DateInput runs the caller key, paste and pointer handlers', async () => {
    CALLER = handlers()
    const wrapper = mount(DateInput, { attachTo: document.body, props: { label: 'Due', presentation: 'popover' }, attrs: CALLER })
    await exercise(wrapper.get('input[role="combobox"]').element as HTMLElement)
    expect(CALLER.onKeydown).toHaveBeenCalledOnce()
    expect(CALLER.onKeyup).toHaveBeenCalledOnce()
    expect(CALLER.onPaste).toHaveBeenCalledOnce()
    expect(CALLER.onPointerdown).toHaveBeenCalledOnce()
  })
})
