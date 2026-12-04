import { enableAutoUnmount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick, ref } from 'vue'
import { mountComposable } from './testing/mountComposable.js'
import { useFocusTrap } from './useFocusTrap.js'

enableAutoUnmount(afterEach)

describe('useFocusTrap', () => {
  let container: HTMLDivElement
  let button1: HTMLButtonElement
  let button2: HTMLButtonElement

  beforeEach(() => {
    container = document.createElement('div')
    button1 = document.createElement('button')
    button2 = document.createElement('button')
    button1.textContent = 'Button 1'
    button2.textContent = 'Button 2'
    container.append(button1, button2)
    document.body.append(container)
  })

  afterEach(() => {
    container.remove()
  })

  it('当启用时应该捕获 Tab 键焦点', async () => {
    const containerRef = ref(container)
    const isEnabled = ref(true)

    mountComposable(() => useFocusTrap({
      container: containerRef,
      isEnabled,
    }))

    await nextTick()
    button2.focus()
    expect(document.activeElement).toBe(button2)

    const event = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true, composed: true })
    button2.dispatchEvent(event)

    await nextTick()
    expect(event.defaultPrevented).toBe(true)
  })

  it('当按 Shift+Tab 时应该反向循环', async () => {
    const containerRef = ref(container)
    const isEnabled = ref(true)

    mountComposable(() => useFocusTrap({
      container: containerRef,
      isEnabled,
    }))

    await nextTick()
    button1.focus()

    const event = new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true, cancelable: true, composed: true })
    button1.dispatchEvent(event)

    await nextTick()
    expect(event.defaultPrevented).toBe(true)
  })

  it('当禁用时不应该捕获焦点', async () => {
    const containerRef = ref(container)
    const isEnabled = ref(false)

    mountComposable(() => useFocusTrap({
      container: containerRef,
      isEnabled,
    }))

    await nextTick()
    button1.focus()

    const event = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true })
    const preventDefaultSpy = vi.spyOn(event, 'preventDefault')
    document.dispatchEvent(event)

    await nextTick()
    expect(preventDefaultSpy).not.toHaveBeenCalled()
  })

  it('focusFirst 应该聚焦第一个可聚焦元素', async () => {
    const containerRef = ref(container)
    const isEnabled = ref(false)

    const { result: trap } = mountComposable(() => useFocusTrap({
      container: containerRef,
      isEnabled,
    }))

    await nextTick()
    trap.focusFirst()
    expect(document.activeElement).toBe(button1)
  })

  it('focusLast 应该聚焦最后一个可聚焦元素', async () => {
    const containerRef = ref(container)
    const isEnabled = ref(false)

    const { result: trap } = mountComposable(() => useFocusTrap({
      container: containerRef,
      isEnabled,
    }))

    await nextTick()
    trap.focusLast()
    expect(document.activeElement).toBe(button2)
  })

  it('应该在启用时使用 initialFocus', async () => {
    const containerRef = ref(container)
    const isEnabled = ref(false)

    mountComposable(() => useFocusTrap({
      container: containerRef,
      isEnabled,
      initialFocus: () => button2,
    }))

    await nextTick()
    isEnabled.value = true
    await nextTick()

    expect(document.activeElement).toBe(button2)
  })

  it('把 isActive 当 isEnabled 的另一个名字', async () => {
    const isActive = ref(false)

    mountComposable(() => useFocusTrap({ container: ref(container), isActive }))

    await nextTick()
    isActive.value = true
    await nextTick()
    button2.focus()

    const event = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
    button2.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(true)
  })

  it('容器里按下 Escape 时调用 onEscape', async () => {
    const onEscape = vi.fn()

    mountComposable(() => useFocusTrap({ container: ref(container), isEnabled: ref(true), onEscape }))
    await nextTick()

    button1.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    expect(onEscape).toHaveBeenCalledOnce()

    button1.blur()
    const outside = document.createElement('button')
    document.body.append(outside)
    outside.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    expect(onEscape).toHaveBeenCalledOnce()
    outside.remove()
  })

  it('不传 container 时返回自己建的 containerRef', async () => {
    const { result: trap } = mountComposable(() => useFocusTrap({ isEnabled: ref(true) }))
    trap.containerRef.value = container
    await nextTick()

    button2.focus()
    const event = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
    button2.dispatchEvent(event)

    expect(event.defaultPrevented).toBe(true)
  })

  it('关闭时把焦点还给打开前的元素', async () => {
    const trigger = document.createElement('button')
    document.body.append(trigger)
    trigger.focus()
    const isEnabled = ref(false)

    mountComposable(() => useFocusTrap({ container: ref(container), isEnabled }))
    await nextTick()

    isEnabled.value = true
    await nextTick()
    expect(document.activeElement).toBe(button1)

    isEnabled.value = false
    await nextTick()
    expect(document.activeElement).toBe(trigger)
    trigger.remove()
  })

  it('焦点没进过陷阱就不还焦点，卸载时也一样', async () => {
    const trigger = document.createElement('button')
    const empty = document.createElement('div')
    document.body.append(trigger, empty)
    trigger.focus()

    const isEnabled = ref(false)
    mountComposable(() => useFocusTrap({ container: ref(empty), isEnabled }))
    await nextTick()

    isEnabled.value = true
    await nextTick()
    isEnabled.value = false
    await nextTick()
    expect(document.activeElement).toBe(trigger)

    const emptyRef = ref<HTMLElement | null>(empty)
    const mounted = mountComposable(() => useFocusTrap({ container: emptyRef, isEnabled: ref(true) }))
    trigger.focus()
    mounted.wrapper.unmount()
    expect(document.activeElement).toBe(trigger)

    trigger.remove()
    empty.remove()
  })

  it('tab 只在焦点位于陷阱里面时才被拦下', async () => {
    const outside = document.createElement('input')
    document.body.append(outside)
    mountComposable(() => useFocusTrap({ container: ref(container), isEnabled: ref(true) }))
    await nextTick()
    outside.focus()
    const tab = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
    outside.dispatchEvent(tab)
    expect(tab.defaultPrevented).toBe(false)

    button2.focus()
    const wrap = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
    button2.dispatchEvent(wrap)
    expect(wrap.defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(button1)
    outside.remove()
  })

  it('负 tabindex 的元素不当 Tab 循环的头尾', async () => {
    // 漫游焦点组里没轮到的成员排在最后：它不是 Tab 落脚点，从 button2 按 Tab 也要绕回开头。
    const roving = document.createElement('button')
    roving.tabIndex = -1
    container.append(roving)
    mountComposable(() => useFocusTrap({ container: ref(container), isEnabled: ref(true) }))
    await nextTick()
    button2.focus()
    const tab = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
    button2.dispatchEvent(tab)
    expect(tab.defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(button1)
  })

  it('绕回的目标把焦点转给别的元素时，也拦下这次 Tab', async () => {
    const proxy = document.createElement('div')
    proxy.tabIndex = 0
    const inner = document.createElement('input')
    proxy.append(inner)
    container.prepend(proxy)
    // 目标在自己的 focus 处理里把焦点交给里面的输入框。
    proxy.addEventListener('focus', () => inner.focus())
    mountComposable(() => useFocusTrap({ container: ref(container), isEnabled: ref(true) }))
    await nextTick()
    button2.focus()
    const tab = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
    button2.dispatchEvent(tab)
    expect(document.activeElement).toBe(inner)
    expect(tab.defaultPrevented).toBe(true)
  })

  it('程序把焦点放在容器自己身上时，Tab 进入循环，Shift+Tab 到最后一个', async () => {
    container.tabIndex = -1
    mountComposable(() => useFocusTrap({ container: ref(container), isEnabled: ref(true), initialFocus: () => container }))
    await nextTick()
    expect(document.activeElement).toBe(container)
    container.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }))
    expect(document.activeElement).toBe(button1)
    container.focus()
    container.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true, cancelable: true }))
    expect(document.activeElement).toBe(button2)
  })

  it('输入法拼字时的 Escape、已经被处理过的 Escape 都不关', async () => {
    const onEscape = vi.fn()
    mountComposable(() => useFocusTrap({ container: ref(container), isEnabled: ref(true), onEscape }))
    await nextTick()
    button1.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', isComposing: true, bubbles: true }))
    button1.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', keyCode: 229, bubbles: true }))
    const handled = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
    handled.preventDefault()
    button1.dispatchEvent(handled)
    expect(onEscape).not.toHaveBeenCalled()
    button1.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    expect(onEscape).toHaveBeenCalledOnce()
  })

  it('用指针关掉时，焦点回到触发器但不画焦点环', async () => {
    const trigger = document.createElement('button')
    document.body.append(trigger)
    trigger.focus()
    const focus = vi.spyOn(trigger, 'focus')
    const isEnabled = ref(false)
    mountComposable(() => useFocusTrap({ container: ref(container), isEnabled }))
    isEnabled.value = true
    await nextTick()
    document.dispatchEvent(new PointerEvent('pointerdown'))
    isEnabled.value = false
    await nextTick()
    expect(document.activeElement).toBe(trigger)
    expect(focus).toHaveBeenLastCalledWith({ focusVisible: false })
    trigger.remove()
  })

  it('容器在 iframe 里时，Tab 在那个窗口里照样循环', async () => {
    const frame = document.createElement('iframe')
    document.body.append(frame)
    const doc = frame.contentDocument!
    const frameContainer = doc.createElement('div')
    const first = doc.createElement('button')
    const last = doc.createElement('button')
    frameContainer.append(first, last)
    doc.body.append(frameContainer)

    mountComposable(() => useFocusTrap({ container: ref(frameContainer), isEnabled: ref(true) }))
    await nextTick()
    last.focus()
    expect(doc.activeElement).toBe(last)

    const event = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
    last.dispatchEvent(event)

    expect(event.defaultPrevented).toBe(true)
    expect(doc.activeElement).toBe(first)
    frame.remove()
  })
})
