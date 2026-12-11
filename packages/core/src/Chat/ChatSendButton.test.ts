import type { ComponentIconMap } from '../Icon/componentIcons.js'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { h } from 'vue'
import Icon from '../Icon/Icon.vue'
import { defineTheme } from '../Theme/defineTheme.js'
import Theme from '../Theme/Theme.vue'
import ChatSendButton from './ChatSendButton.vue'

interface SendButtonOptions { props?: Record<string, unknown>, slots?: Record<string, () => unknown> }

let themeCount = 0

function mountInTheme(componentIcons: ComponentIconMap<never> | undefined, options: SendButtonOptions = {}) {
  themeCount += 1
  return mount(Theme, {
    props: { theme: defineTheme({ name: `send-${themeCount}`, componentIcons }) },
    slots: {
      default: () => [
        h(ChatSendButton, { isDisabled: false, ...options.props }, options.slots),
        h(Icon, { icon: 'arrowUp', class: 'elsewhere' }),
      ],
    },
  })
}

function glyph(wrapper: ReturnType<typeof mountInTheme>): Element | null {
  return wrapper.get('button').element.querySelector('.astryx-icon')
}

describe('chatSendButton send glyph', () => {
  it('draws arrowUp at the Button\'s icon size when the theme maps nothing', () => {
    const wrapper = mountInTheme(undefined)
    expect(glyph(wrapper)?.querySelector('.astryx-icon--arrow-up')).not.toBeNull()
    expect(glyph(wrapper)?.getAttribute('data-size')).toBe('sm')
  })

  it('takes the theme\'s chat-send-button-send slot without changing other arrowUp icons', () => {
    const wrapper = mountInTheme({ 'chat-send-button-send': 'check' })
    expect(glyph(wrapper)?.querySelector('.astryx-icon--check')).not.toBeNull()
    expect(glyph(wrapper)?.getAttribute('data-size')).toBe('sm')
    expect(wrapper.find('.elsewhere .astryx-icon--arrow-up').exists()).toBe(true)
  })

  it('hides the glyph for a null slot and keeps the button and its name', () => {
    const wrapper = mountInTheme({ 'chat-send-button-send': null })
    expect(glyph(wrapper)).toBeNull()
    expect(wrapper.get('button').attributes('aria-label')).toBe('Send')
  })

  it('lets a sendIcon slot win over the theme slot', () => {
    const wrapper = mountInTheme({ 'chat-send-button-send': 'check' }, {
      slots: { sendIcon: () => h('span', { class: 'own-send' }) },
    })
    expect(wrapper.find('button .own-send').exists()).toBe(true)
    expect(glyph(wrapper)).toBeNull()
  })

  it('hides the glyph for an empty sendIcon slot', () => {
    const wrapper = mountInTheme(undefined, { slots: { sendIcon: () => [] } })
    expect(glyph(wrapper)).toBeNull()
    expect(wrapper.get('button').attributes('aria-label')).toBe('Send')
  })

  it('keeps the stop glyph when the theme maps the send slot', () => {
    const wrapper = mountInTheme({ 'chat-send-button-send': null }, { props: { isStopShown: true } })
    expect(glyph(wrapper)?.querySelector('.astryx-icon--stop')).not.toBeNull()
  })
})

describe('chatSendButton theme target', () => {
  it('carries astryx-chat-send-button for defineTheme({ components })', () => {
    const wrapper = mountInTheme(undefined)
    expect(wrapper.get('button').classes()).toContain('astryx-chat-send-button')
  })
})
