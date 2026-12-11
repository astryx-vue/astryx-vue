import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { h, nextTick } from 'vue'
import Drawer from './Drawer.vue'

enableAutoUnmount(afterEach)

afterEach(() => {
  document.body.innerHTML = ''
})

// 测试环境不加载样式表：用行内样式给面板一段 transform 过渡，退场才有东西可等。
const SLIDE = 'transition-property: transform; transition-duration: 200ms'

function endSlide(dialog: HTMLElement): void {
  const event = new Event('transitionend') as TransitionEvent
  Object.defineProperty(event, 'propertyName', { value: 'transform' })
  dialog.dispatchEvent(event)
}

/** happy-dom 的 iframe 窗口没有 `frameElement`，`parent` 也不是上层窗口：照浏览器补上。 */
function linkFrame(frame: HTMLIFrameElement): void {
  const view = frame.contentWindow!
  Object.defineProperty(view, 'frameElement', { configurable: true, get: () => frame })
  Object.defineProperty(view, 'parent', { configurable: true, get: () => window })
}

function mountDrawer(attachTo: Element, hasScrim: boolean) {
  return mount(Drawer, {
    attachTo,
    props: { isOpen: true, label: 'Details', hasScrim },
    attrs: { style: SLIDE },
    slots: { default: () => h('button', { 'data-autofocus': '' }, 'Inside') },
  })
}

describe('drawer focus return at the end of its exit', () => {
  it('leaves focus on a page field that took it during the slide-out', async () => {
    const opener = document.createElement('button')
    const field = document.createElement('input')
    const container = document.createElement('div')
    document.body.append(opener, field, container)
    opener.focus()
    const wrapper = mountDrawer(container, false)
    await nextTick()
    const dialog = container.querySelector('dialog') as HTMLDialogElement
    expect(document.activeElement?.textContent).toBe('Inside')

    await wrapper.setProps({ isOpen: false })
    await nextTick()
    field.focus()
    endSlide(dialog)
    await nextTick()
    expect(dialog.open).toBe(false)
    expect(document.activeElement).toBe(field)
  })

  it('returns focus to the opener when the drawer sits in a shadow root and focus is still inside it', async () => {
    const opener = document.createElement('button')
    const host = document.createElement('div')
    document.body.append(opener, host)
    const shadowRoot = host.attachShadow({ mode: 'open' })
    const container = document.createElement('div')
    shadowRoot.append(container)
    opener.focus()
    const wrapper = mountDrawer(container, false)
    await nextTick()
    const dialog = container.querySelector('dialog') as HTMLDialogElement
    const inside = dialog.querySelector('button') as HTMLButtonElement
    inside.focus()
    // 文档只报 shadow 宿主，焦点其实在抽屉里。
    expect(document.activeElement).toBe(host)
    expect(shadowRoot.activeElement).toBe(inside)

    await wrapper.setProps({ isOpen: false })
    await nextTick()
    endSlide(dialog)
    await nextTick()
    expect(document.activeElement).toBe(opener)
  })

  it('leaves focus on the top page when a drawer in a same-origin frame closes after a person focused a top-page field', async () => {
    const frame = document.createElement('iframe')
    const field = document.createElement('input')
    document.body.append(frame, field)
    linkFrame(frame)
    const frameDoc = frame.contentDocument as Document
    const opener = frameDoc.createElement('button')
    const container = frameDoc.createElement('div')
    frameDoc.body.append(opener, container)
    opener.focus()
    const wrapper = mountDrawer(container, false)
    await nextTick()
    const dialog = container.querySelector('dialog') as HTMLDialogElement
    const inside = dialog.querySelector('button') as HTMLButtonElement
    inside.focus()
    expect(frameDoc.activeElement).toBe(inside)

    await wrapper.setProps({ isOpen: false })
    await nextTick()
    field.focus()
    endSlide(dialog)
    await nextTick()
    // 框里的文档还留着抽屉里的活动元素，但焦点已经去了上层页面的输入框，不再拉回打开者。
    expect(frameDoc.activeElement).not.toBe(opener)
    expect(document.activeElement).toBe(field)
    wrapper.unmount()
  })

  it('still returns focus to the opener in a frame when the top page has nothing focused', async () => {
    const frame = document.createElement('iframe')
    document.body.append(frame)
    linkFrame(frame)
    const frameDoc = frame.contentDocument as Document
    const opener = frameDoc.createElement('button')
    const container = frameDoc.createElement('div')
    frameDoc.body.append(opener, container)
    opener.focus()
    const wrapper = mountDrawer(container, false)
    await nextTick()
    const dialog = container.querySelector('dialog') as HTMLDialogElement
    ;(dialog.querySelector('button') as HTMLButtonElement).focus()

    await wrapper.setProps({ isOpen: false })
    await nextTick()
    endSlide(dialog)
    await nextTick()
    expect(frameDoc.activeElement).toBe(opener)
    wrapper.unmount()
  })

  it('gives focus back to a top-page field after a modal drawer in a frame closes and the browser moves focus to the opener', async () => {
    const frame = document.createElement('iframe')
    const field = document.createElement('input')
    document.body.append(frame, field)
    linkFrame(frame)
    const frameDoc = frame.contentDocument as Document
    const opener = frameDoc.createElement('button')
    const container = frameDoc.createElement('div')
    frameDoc.body.append(opener, container)
    opener.focus()
    const wrapper = mountDrawer(container, true)
    await nextTick()
    const dialog = container.querySelector('dialog') as HTMLDialogElement
    ;(dialog.querySelector('button') as HTMLButtonElement).focus()
    // 浏览器关闭模态对话框时，把焦点移给 showModal() 那一刻聚焦的元素，上层页面的焦点也跟着落到 iframe 上。
    const close = dialog.close.bind(dialog)
    dialog.close = () => {
      close()
      frame.focus()
      opener.focus()
    }

    await wrapper.setProps({ isOpen: false })
    await nextTick()
    field.focus()
    endSlide(dialog)
    await nextTick()
    expect(document.activeElement).toBe(field)
    wrapper.unmount()
  })
})
