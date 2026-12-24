import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import { mountComposable } from './testing/mountComposable.js'
import { useHotkeys } from './useHotkeys.js'

function setPlatform(platform: string): void {
  Object.defineProperty(navigator, 'platform', { configurable: true, value: platform })
  Object.defineProperty(navigator, 'userAgentData', { configurable: true, value: undefined })
}

function press(key: string, extra: KeyboardEventInit = {}, target: EventTarget = window): KeyboardEvent {
  const event = new KeyboardEvent('keydown', { bubbles: true, cancelable: true, key, ...extra })
  target.dispatchEvent(event)
  return event
}

function mockModalDialog(dialog: HTMLDialogElement, modal: boolean): void {
  const nativeMatches = dialog.matches.bind(dialog)
  dialog.matches = ((selector: string) => selector === ':modal' ? modal : nativeMatches(selector)) as typeof dialog.matches
  dialog.open = modal
}

describe('useHotkeys', () => {
  afterEach(() => {
    document.body.replaceChildren()
    setPlatform('Linux')
  })

  it('非 Apple 平台上 mod 是 Ctrl，Apple 上是 Meta', () => {
    setPlatform('Linux')
    const onLinux = vi.fn()
    const linux = mountComposable(() => useHotkeys([{ keys: 'mod+k', onPress: onLinux }]))

    press('k', { metaKey: true })
    expect(onLinux).not.toHaveBeenCalled()
    const linuxEvent = press('k', { ctrlKey: true })
    expect(linuxEvent.defaultPrevented).toBe(true)
    expect(onLinux).toHaveBeenCalledOnce()
    linux.wrapper.unmount()

    setPlatform('MacIntel')
    const onMac = vi.fn()
    const mac = mountComposable(() => useHotkeys([{ keys: 'mod+k', onPress: onMac }]))
    press('k', { ctrlKey: true })
    expect(onMac).not.toHaveBeenCalled()
    press('k', { metaKey: true })
    expect(onMac).toHaveBeenCalledOnce()
    mac.wrapper.unmount()
  })

  it('输入框里默认不触发，allowInInputs 可以放开', () => {
    const onPress = vi.fn()
    const input = document.createElement('input')
    document.body.append(input)
    input.focus()
    const { wrapper } = mountComposable(() => useHotkeys([
      { keys: 'mod+k', onPress },
      { allowInInputs: true, keys: 'escape', onPress },
    ]))

    press('k', { ctrlKey: true }, input)
    expect(onPress).not.toHaveBeenCalled()
    press('Escape', {}, input)
    expect(onPress).toHaveBeenCalledOnce()
    wrapper.unmount()
  })

  it('禁用、已经处理过、输入法组合、以及第一条命中后都不再继续', () => {
    const first = vi.fn()
    const second = vi.fn()
    const enabled = ref(false)
    const { wrapper } = mountComposable(() => useHotkeys([
      { isDisabled: !enabled.value, keys: 'mod+k', onPress: first },
      { keys: 'mod+k', onPress: second },
    ]))

    press('k', { ctrlKey: true })
    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledOnce()

    const handled = new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ctrlKey: true, key: 'k' })
    handled.preventDefault()
    window.dispatchEvent(handled)
    expect(second).toHaveBeenCalledOnce()

    press('k', { ctrlKey: true, isComposing: true })
    expect(second).toHaveBeenCalledOnce()
    wrapper.unmount()
    press('k', { ctrlKey: true })
    expect(second).toHaveBeenCalledOnce()
  })

  it('识别 escape、方向键别名，以及字面量加号', () => {
    const onPress = vi.fn()
    const { wrapper } = mountComposable(() => useHotkeys([
      { keys: 'esc', onPress },
      { keys: 'shift+plus', onPress },
    ]))

    press('Escape')
    press('+', { shiftKey: true })
    expect(onPress).toHaveBeenCalledTimes(2)
    press('+', { shiftKey: false })
    expect(onPress).toHaveBeenCalledTimes(2)
    wrapper.unmount()
  })
})

describe('useHotkeys：macOS 上 Option 改写了敲出的字符', () => {
  afterEach(() => {
    setPlatform('Linux')
  })

  function mountOnMac(entries: Array<{ keys: string, onPress: () => void }>) {
    setPlatform('MacIntel')
    return mountComposable(() => useHotkeys(entries))
  }

  it('option+A 敲出 å 时命中 alt+a', () => {
    const onPress = vi.fn()
    const { wrapper } = mountOnMac([{ keys: 'alt+a', onPress }])
    const event = press('å', { code: 'KeyA', altKey: true })
    expect(onPress).toHaveBeenCalledOnce()
    expect(event.defaultPrevented).toBe(true)
    wrapper.unmount()
  })

  it('option 死键（带 keyCode 229 但没有拼字）也命中', () => {
    const onPress = vi.fn()
    const { wrapper } = mountOnMac(['n', 'e', 'u', 'i', '`'].map(key => ({ keys: `alt+${key}`, onPress })))
    for (const code of ['KeyN', 'KeyE', 'KeyU', 'KeyI', 'Backquote'])
      press('Dead', { code, altKey: true, keyCode: 229 })
    press('Dead', { code: 'KeyE', keyCode: 69, altKey: true })
    expect(onPress).toHaveBeenCalledTimes(6)
    wrapper.unmount()
  })

  it('正在用输入法拼字的键仍然忽略', () => {
    const onPress = vi.fn()
    const { wrapper } = mountOnMac([{ keys: 'alt+e', onPress }])
    press('Dead', { code: 'KeyE', altKey: true, isComposing: true })
    press('Process', { code: 'KeyE', altKey: true, keyCode: 229 })
    expect(onPress).not.toHaveBeenCalled()
    wrapper.unmount()
  })

  it('数字、shift 标点、空格按美式位置命中', () => {
    const onDigit = vi.fn()
    const onSlash = vi.fn()
    const onSpace = vi.fn()
    const { wrapper } = mountOnMac([
      { keys: 'alt+1', onPress: onDigit },
      { keys: 'alt+shift+/', onPress: onSlash },
      { keys: 'alt+space', onPress: onSpace },
    ])
    press('¡', { code: 'Digit1', altKey: true })
    press('¿', { code: 'Slash', altKey: true, shiftKey: true })
    press('\u00A0', { code: 'Space', altKey: true })
    expect(onDigit).toHaveBeenCalledOnce()
    expect(onSlash).toHaveBeenCalledOnce()
    expect(onSpace).toHaveBeenCalledOnce()
    wrapper.unmount()
  })

  it('不带 alt 的组合不按位置匹配', () => {
    const onA = vi.fn()
    const on2 = vi.fn()
    const { wrapper } = mountOnMac([{ keys: 'a', onPress: onA }, { keys: '2', onPress: on2 }])
    press('å', { code: 'KeyA', altKey: true })
    press('a', { code: 'KeyA' })
    press('é', { code: 'Digit2' })
    expect(onA).toHaveBeenCalledOnce()
    expect(on2).not.toHaveBeenCalled()
    wrapper.unmount()
  })

  it('法语 AZERTY 布局的 Mac：敲出普通字符时跟布局走，被改写时跟美式位置走', () => {
    const onA = vi.fn()
    const onQ = vi.fn()
    const { wrapper } = mountOnMac([{ keys: 'alt+a', onPress: onA }, { keys: 'alt+q', onPress: onQ }])
    press('a', { code: 'KeyQ', altKey: true })
    expect(onA).toHaveBeenCalledOnce()
    expect(onQ).not.toHaveBeenCalled()
    press('æ', { code: 'KeyQ', altKey: true })
    expect(onQ).toHaveBeenCalledOnce()
    wrapper.unmount()
  })

  it('德语 Mac 的 Option+L 敲出 @：普通 ASCII 字符按字符匹配', () => {
    const onL = vi.fn()
    const onAt = vi.fn()
    const { wrapper } = mountOnMac([{ keys: 'alt+l', onPress: onL }, { keys: 'alt+@', onPress: onAt }])
    press('@', { code: 'KeyL', altKey: true })
    expect(onL).not.toHaveBeenCalled()
    expect(onAt).toHaveBeenCalledOnce()
    wrapper.unmount()
  })

  it('其他平台不按位置匹配，AltGr 敲出的字母不触发快捷键', () => {
    setPlatform('Win32')
    const onPress = vi.fn()
    const { wrapper } = mountComposable(() => useHotkeys([{ keys: 'ctrl+alt+a', onPress }, { keys: 'alt+a', onPress }]))
    press('ą', { code: 'KeyA', altKey: true, ctrlKey: true })
    press('å', { code: 'KeyA', altKey: true })
    expect(onPress).not.toHaveBeenCalled()
    wrapper.unmount()
  })
})

describe('useHotkeys modal layer pause', () => {
  afterEach(() => {
    document.body.innerHTML = ''
    vi.restoreAllMocks()
  })

  it('pauses page shortcuts while a modal dialog is open and keeps shortcuts inside that modal working', async () => {
    const pagePress = vi.fn()
    const modalPress = vi.fn()

    const ModalContent = defineComponent({
      setup() {
        useHotkeys([{ keys: 'k', onPress: modalPress }])
        return () => h('button', { class: 'inside' }, 'Inside')
      },
    })

    const Page = defineComponent({
      setup() {
        useHotkeys([{ keys: 'j', onPress: pagePress }])
        return () => h('div', { class: 'page' }, [
          h('button', { class: 'outside' }, 'Outside'),
          h('dialog', { class: 'modal' }, [h(ModalContent)]),
        ])
      },
    })

    const wrapper = mount(Page, { attachTo: document.body })
    const dialog = wrapper.get('dialog.modal').element as HTMLDialogElement
    const outside = wrapper.get('button.outside').element as HTMLButtonElement
    const inside = wrapper.get('button.inside').element as HTMLButtonElement

    outside.dispatchEvent(new KeyboardEvent('keydown', { key: 'j', bubbles: true, cancelable: true }))
    expect(pagePress).toHaveBeenCalledTimes(1)

    mockModalDialog(dialog, true)
    await nextTick()
    inside.dispatchEvent(new KeyboardEvent('keydown', { key: 'j', bubbles: true, cancelable: true }))
    expect(pagePress).toHaveBeenCalledTimes(1)
    inside.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', bubbles: true, cancelable: true }))
    expect(modalPress).toHaveBeenCalledTimes(1)

    mockModalDialog(dialog, false)
    outside.dispatchEvent(new KeyboardEvent('keydown', { key: 'j', bubbles: true, cancelable: true }))
    expect(pagePress).toHaveBeenCalledTimes(2)

    wrapper.unmount()
  })
})
