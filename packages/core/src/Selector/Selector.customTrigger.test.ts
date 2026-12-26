import type { SelectorRenderTriggerProps } from './types.js'
import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import Selector from './Selector.vue'
// 底部弹层按需加载，提前导入避免单测首次编译超时。
import '../BottomSheet/BottomSheet.vue'

afterEach(() => {
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

const OPTIONS = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta' },
]

describe('selector custom trigger (#trigger / renderTrigger)', () => {
  it('replaces Field chrome with renderTrigger, keeps accessible name & name hidden select', async () => {
    const value = ref<string | null>('a')
    const wrapper = mount(defineComponent({
      setup() {
        const renderTrigger = (props: SelectorRenderTriggerProps) =>
          h('button', { ...props, type: 'button', class: 'custom-btn' }, `Pick: ${value.value}`)
        return () => h(Selector, {
          'modelValue': value.value,
          'onUpdate:modelValue': (v: string | number | null) => { value.value = v as string | null },
          'label': 'Status',
          'description': 'Helpful text',
          'status': 'error',
          'statusMessage': 'Invalid',
          'isRequired': true,
          'isLoading': true,
          'hasClear': true,
          'name': 'status',
          'options': OPTIONS,
          renderTrigger,
        })
      },
    }), { attachTo: document.body })

    expect(wrapper.find('.astryx-field').exists()).toBe(false)
    expect(wrapper.find('.astryx-selector-clear').exists()).toBe(false)
    expect(wrapper.find('.astryx-selector-spinner').exists()).toBe(false)
    expect(wrapper.find('.astryx-selector-icon').exists()).toBe(false)
    expect(document.body.textContent).not.toContain('Helpful text')
    expect(document.body.textContent).not.toContain('Invalid')

    const btn = wrapper.get('.custom-btn').element as HTMLButtonElement
    expect(btn.getAttribute('role')).toBe('combobox')
    expect(btn.getAttribute('aria-haspopup')).toBe('listbox')
    expect(btn.getAttribute('aria-expanded')).toBe('false')
    expect(btn.getAttribute('aria-required')).toBe('true')
    expect(btn.getAttribute('aria-invalid')).toBe('true')
    expect(btn.getAttribute('aria-busy')).toBe('true')
    const labelledBy = btn.getAttribute('aria-labelledby')
    expect(labelledBy).toBeTruthy()
    expect(document.getElementById(labelledBy!)?.textContent).toContain('Status')
    expect(document.getElementById(labelledBy!)?.textContent).toContain('Required')

    const hiddenSelect = document.querySelector('select[name="status"]') as HTMLSelectElement
    expect(hiddenSelect).not.toBeNull()
    expect(hiddenSelect.value).toBe('a')

    await wrapper.get('.custom-btn').trigger('click')
    await nextTick()
    expect(btn.getAttribute('aria-expanded')).toBe('true')
    const controls = btn.getAttribute('aria-controls')
    expect(controls).toBeTruthy()
    expect(document.getElementById(controls!)).not.toBeNull()

    wrapper.unmount()
  })

  it('supports #trigger slot, returns focus on pick, Escape, and outside click, and warns on controlClass', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const value = ref<string | null>(null)
    const wrapper = mount(defineComponent({
      components: { Selector },
      setup() {
        return { OPTIONS, value }
      },
      template: `
        <div>
          <Selector v-model="value" label="Fruit" :options="OPTIONS" control-class="ignored-box">
            <template #trigger="triggerProps">
              <button v-bind="triggerProps" type="button" class="slot-btn">Slot trigger</button>
            </template>
          </Selector>
          <button type="button" class="outside">Outside</button>
        </div>
      `,
    }), { attachTo: document.body })

    await nextTick()
    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn.mock.calls[0]?.[0]).toContain('container*')

    const btn = wrapper.get('.slot-btn').element as HTMLButtonElement
    btn.focus()

    // Select option -> focus returns
    await wrapper.get('.slot-btn').trigger('click')
    await flushPromises()
    const beta = [...document.querySelectorAll<HTMLElement>('[role="option"]')].find(el => el.textContent?.includes('Beta'))!
    beta.click()
    await flushPromises()
    await nextTick()
    expect(value.value).toBe('b')
    expect(document.activeElement).toBe(btn)

    // Escape -> focus returns
    await wrapper.get('.slot-btn').trigger('click')
    await flushPromises()
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
    await flushPromises()
    await nextTick()
    expect(document.activeElement).toBe(btn)

    // Outside click -> focus returns always even when clicking another button
    await wrapper.get('.slot-btn').trigger('click')
    await flushPromises()
    const outside = wrapper.get('.outside').element as HTMLButtonElement
    outside.focus()
    outside.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    outside.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))
    outside.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }))
    outside.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await flushPromises()
    await nextTick()
    expect(document.activeElement).toBe(btn)

    wrapper.unmount()
  })

  it('points aria-controls at the BottomSheet dialog id when presented as bottom-sheet', async () => {
    const wrapper = mount(defineComponent({
      setup() {
        const renderTrigger = (props: SelectorRenderTriggerProps) =>
          h('button', { ...props, type: 'button', class: 'sheet-btn' }, 'Open sheet')
        return () => h(Selector, {
          label: 'Mode',
          presentation: 'bottom-sheet',
          options: OPTIONS,
          renderTrigger,
        })
      },
    }), { attachTo: document.body })

    await wrapper.get('.sheet-btn').trigger('click')
    await flushPromises()
    await nextTick()

    const btn = wrapper.get('.sheet-btn').element as HTMLButtonElement
    const controls = btn.getAttribute('aria-controls')
    expect(controls).toBeTruthy()
    expect(btn.getAttribute('aria-haspopup')).toBe('dialog')
    const dialog = document.querySelector('dialog')
    expect(dialog).not.toBeNull()
    expect(dialog!.id).toBe(controls)

    wrapper.unmount()
  })

  it('merges caller aria-describedby with disabled message without duplicates', () => {
    const wrapper = mount(defineComponent({
      setup() {
        const renderTrigger = (props: SelectorRenderTriggerProps) =>
          h('button', { ...props, type: 'button', class: 'described-btn' }, 'Status')
        return () => h('div', [
          h('span', { id: 'caller-hint' }, 'External hint'),
          h(Selector, {
            'label': 'Status',
            'disabled': true,
            'disabledMessage': 'No permission',
            'aria-describedby': 'caller-hint caller-hint',
            'options': OPTIONS,
            renderTrigger,
          }),
        ])
      },
    }), { attachTo: document.body })

    const btn = wrapper.get('.described-btn').element as HTMLButtonElement
    const ids = (btn.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean)
    expect(ids).toContain('caller-hint')
    expect(ids.filter(id => id === 'caller-hint')).toHaveLength(1)
    expect(ids.some(id => id.endsWith('-disabled-message'))).toBe(true)
    wrapper.unmount()
  })
})
