import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { h } from 'vue'
import { resetLiveRegionsForTest } from '../composables/internal/announce.js'
import InternationalizationProvider from '../InternationalizationProvider/InternationalizationProvider.vue'
import Thumbnail from './Thumbnail.vue'

const css = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '../../styles/thumbnail.css'), 'utf8')

function nextFrame(): Promise<void> {
  return new Promise(resolve => requestAnimationFrame(() => resolve()))
}

function politeRegion(): string | null | undefined {
  return document.querySelector('[data-astryx-live-region="polite"]')?.textContent
}

describe('thumbnail', () => {
  it('shows the image placeholder when there is no source', () => {
    const wrapper = mount(Thumbnail, { props: { label: 'report.pdf' } })
    expect(wrapper.get('[role="group"]').attributes('aria-label')).toBe('report.pdf')
    expect(wrapper.find('.astryx-thumbnail__placeholder').exists()).toBe(true)
    expect(wrapper.find('img').exists()).toBe(false)
    expect(wrapper.find('button').exists()).toBe(false)
  })

  it('renders a remove button only when a listener is provided', async () => {
    const wrapper = mount(Thumbnail, {
      props: { label: 'photo.jpg', showRemoveOn: 'always' },
      attrs: { onRemove: () => {} },
    })
    const button = wrapper.get('button')
    expect(button.attributes('aria-label')).toBe('Remove photo.jpg')
    await button.trigger('click')
    expect(wrapper.emitted('remove')).toHaveLength(1)
  })

  it('dims a disabled thumbnail and keeps Remove mounted, announced as disabled and inert', async () => {
    const wrapper = mount(Thumbnail, {
      props: { label: 'photo.jpg', isDisabled: true, showRemoveOn: 'always' },
      attrs: { onRemove: () => {} },
    })
    expect(wrapper.get('.astryx-thumbnail').attributes('data-disabled')).toBe('disabled')
    const remove = wrapper.get('button[aria-label="Remove photo.jpg"]')
    expect(remove.attributes('aria-disabled')).toBe('true')
    expect(remove.attributes('disabled')).toBeUndefined()
    await remove.trigger('click')
    expect(wrapper.emitted('remove')).toBeUndefined()
  })

  it.each([
    ['disabled', { isDisabled: true }],
    ['loading', { isLoading: true }],
  ] as const)('keeps Open mounted while %s, announced as disabled and calling nothing', async (_state, state) => {
    const onClick = vi.fn()
    const onAncestorClick = vi.fn()
    const wrapper = mount({
      components: { Thumbnail },
      setup: () => ({ onClick, onAncestorClick, state }),
      template: `
        <div @click="onAncestorClick">
          <Thumbnail src="/photo.jpg" alt="Photo" v-bind="state" @click="onClick" />
        </div>
      `,
    })
    const open = wrapper.get('button[aria-label="Open Photo"]')
    expect(open.attributes('aria-disabled')).toBe('true')
    expect(open.attributes('disabled')).toBeUndefined()

    await open.trigger('click')
    expect(onClick).not.toHaveBeenCalled()
    expect(onAncestorClick).not.toHaveBeenCalled()

    for (const key of ['Enter', ' ']) {
      const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
      open.element.dispatchEvent(event)
      expect(event.defaultPrevented).toBe(true)
    }
  })

  it('keeps focus on Open when the thumbnail starts loading', async () => {
    const wrapper = mount(Thumbnail, {
      props: { src: '/photo.jpg', alt: 'Photo' },
      attrs: { onClick: () => {} },
      attachTo: document.body,
    })
    const open = wrapper.get('button[aria-label="Open Photo"]')
    ;(open.element as HTMLButtonElement).focus()
    await wrapper.setProps({ isLoading: true })
    expect(document.activeElement).toBe(open.element)
    expect(open.attributes('aria-disabled')).toBe('true')
    wrapper.unmount()
  })

  it('joins the label and the image description through the locale\'s message', () => {
    const english = mount(Thumbnail, { props: { src: '/page.png', label: 'Invoice.pdf', alt: 'First page' } })
    expect(english.find('[aria-label="Invoice.pdf — First page"]').exists()).toBe(true)
    const chinese = mount(InternationalizationProvider, {
      props: { locale: 'zh-CN' },
      slots: { default: () => h(Thumbnail, { src: '/page.png', label: '发票.pdf', alt: '第一页' }) },
    })
    expect(chinese.find('[aria-label="发票.pdf：第一页"]').exists()).toBe(true)
  })

  it('lets an interactive Open call the click listener', async () => {
    const wrapper = mount(Thumbnail, {
      props: { src: '/photo.jpg', alt: 'Photo' },
      attrs: { onClick: () => {} },
    })
    const open = wrapper.get('button[aria-label="Open Photo"]')
    expect(open.attributes('aria-disabled')).toBeUndefined()
    await open.trigger('click')
    expect(wrapper.emitted('click')).toHaveLength(1)
  })

  it('draws one ring for Open, on the image container, not a second one on the button', () => {
    const openFocus = /\.astryx-thumbnail__open:focus-visible\s*\{([^}]*)\}/.exec(css)?.[1] ?? ''
    expect(openFocus).toMatch(/outline: none;/)
    const frameRing = /\.astryx-thumbnail__frame:has\(:focus-visible\)\s*\{([^}]*)\}/.exec(css)?.[1] ?? ''
    expect(frameRing).toMatch(/outline: var\(--astryx-focus-outline-width/)
  })

  it('silences the upload Spinner and announces the busy start once', async () => {
    resetLiveRegionsForTest()
    const wrapper = mount(Thumbnail, {
      props: { src: '/photo.jpg', alt: 'Upload', isLoading: false },
      attachTo: document.body,
    })
    await nextFrame()
    expect(politeRegion() ?? '').toBe('')

    await wrapper.setProps({ isLoading: true })
    await nextFrame()
    const spinner = wrapper.get('.astryx-spinner')
    expect(spinner.attributes('aria-hidden')).toBe('true')
    expect(politeRegion()).toBe('Loading')
    wrapper.unmount()
  })

  it('keeps the group role when a caller passes a role and clears data-disabled when enabled', async () => {
    const wrapper = mount(Thumbnail, {
      props: { label: 'photo.png', isDisabled: true },
      attrs: { role: 'img' },
    })
    const group = wrapper.get('.astryx-thumbnail')
    expect(group.attributes('role')).toBe('group')
    expect(group.attributes('data-disabled')).toBe('disabled')
    await wrapper.setProps({ isDisabled: false })
    expect(group.attributes('data-disabled')).toBeUndefined()
  })

  it('gives the remove button a centered 24px transparent hit target for every pointer', () => {
    const coarseIdx = css.indexOf('@media (pointer: coarse)')
    const afterRule = /\.astryx-thumbnail__remove \.astryx-button::after\s*\{([^}]*)\}/.exec(css)
    expect(afterRule).not.toBeNull()
    expect(afterRule!.index).toBeGreaterThan(coarseIdx)
    const body = afterRule![1]!
    expect(body).toMatch(/width:\s*24px;/)
    expect(body).toMatch(/height:\s*24px;/)
    expect(body).toMatch(/inset-block-start:\s*50%;/)
    expect(body).toMatch(/inset-inline-start:\s*50%;/)
    expect(body).toMatch(/margin-block-start:\s*-12px;/)
    expect(body).toMatch(/margin-inline-start:\s*-12px;/)
  })

  it('configures label tooltip focus and touch triggers per interactivity', async () => {
    const interactive = mount(Thumbnail, {
      props: { label: 'file.png' },
      attrs: { onClick: () => {} },
    })
    const interactiveTip = interactive.findComponent({ name: 'AstryxTooltip' })
    expect(interactiveTip.props('focusTrigger')).toBe('always')
    expect(interactiveTip.props('touchTrigger')).toBe('none')

    await interactive.setProps({ isLoading: true })
    expect(interactiveTip.props('touchTrigger')).toBe('auto')

    const staticThumb = mount(Thumbnail, {
      props: { label: 'file.png', src: '/a.png' },
      attrs: { onRemove: () => {} },
    })
    const staticTip = staticThumb.findComponent({ name: 'AstryxTooltip' })
    expect(staticTip.props('focusTrigger')).toBe('always')
    expect(staticTip.props('touchTrigger')).toBe('auto')
  })

  it('passes htmlLoading to the image, and only the image', () => {
    const wrapper = mount(Thumbnail, {
      props: { src: '/photo.jpg', alt: 'Test photo', htmlLoading: 'lazy' },
    })
    expect(wrapper.get('img').attributes('loading')).toBe('lazy')
    expect(wrapper.attributes('loading')).toBeUndefined()
  })

  it('sets no loading attribute when htmlLoading is left out', () => {
    const wrapper = mount(Thumbnail, {
      props: { src: '/photo.jpg', alt: 'Test photo' },
    })
    expect(wrapper.get('img').attributes('loading')).toBeUndefined()
  })
})
