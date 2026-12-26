import { describe, expect, it, vi } from 'vitest'
import { effectScope, ref } from 'vue'
import { useCombobox } from './useCombobox.js'

const OPTIONS = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta' },
]

describe('useCombobox v0.7.36 additions', () => {
  it('includes aria-label in getListboxProps when label is provided, omits it otherwise', () => {
    const scope = effectScope()
    scope.run(() => {
      const options = ref(OPTIONS)
      const modelValue = ref<string | null>(null)
      const named = useCombobox({ options, modelValue, onChange: vi.fn(), listboxId: 'named', label: 'Teammates' })
      expect(named.getListboxProps()['aria-label']).toBe('Teammates')

      const unnamed = useCombobox({ options, modelValue, onChange: vi.fn(), listboxId: 'unnamed' })
      expect('aria-label' in unnamed.getListboxProps()).toBe(false)
    })
    scope.stop()
  })

  it('ignores auto-repeated Enter and Space in onKeyDown', () => {
    const onChange = vi.fn()
    const scope = effectScope()
    scope.run(() => {
      const options = ref(OPTIONS)
      const modelValue = ref<string | null>(null)
      const combobox = useCombobox({ options, modelValue, onChange, listboxId: 'repeat-keys' })

      // Repeat Space while closed does not open
      const repeatOpen = new KeyboardEvent('keydown', { key: ' ', repeat: true, cancelable: true })
      Object.defineProperty(repeatOpen, 'target', { value: document.createElement('button') })
      combobox.onKeyDown(repeatOpen)
      expect(repeatOpen.defaultPrevented).toBe(true)
      expect(combobox.isOpen.value).toBe(false)

      combobox.open()
      expect(combobox.isOpen.value).toBe(true)
      expect(combobox.activeIndex.value).toBe(0)

      const repeatEnter = new KeyboardEvent('keydown', { key: 'Enter', repeat: true, cancelable: true })
      Object.defineProperty(repeatEnter, 'target', { value: document.createElement('button') })
      combobox.onKeyDown(repeatEnter)
      expect(repeatEnter.defaultPrevented).toBe(true)
      expect(onChange).not.toHaveBeenCalled()

      const repeatSpace = new KeyboardEvent('keydown', { key: ' ', repeat: true, cancelable: true })
      Object.defineProperty(repeatSpace, 'target', { value: document.createElement('button') })
      combobox.onKeyDown(repeatSpace)
      expect(repeatSpace.defaultPrevented).toBe(true)
      expect(onChange).not.toHaveBeenCalled()

      const normalEnter = new KeyboardEvent('keydown', { key: 'Enter', repeat: false, cancelable: true })
      Object.defineProperty(normalEnter, 'target', { value: document.createElement('button') })
      combobox.onKeyDown(normalEnter)
      expect(onChange).toHaveBeenCalledWith('a')
    })
    scope.stop()
  })

  it('ignores auto-repeated Enter in getFieldProps().onKeydown', () => {
    const onChange = vi.fn()
    const scope = effectScope()
    scope.run(() => {
      const options = ref(OPTIONS)
      const modelValue = ref<string | null>(null)
      const combobox = useCombobox({ options, modelValue, onChange, listboxId: 'field-repeat' })
      combobox.open()
      const fieldProps = combobox.getFieldProps()

      const repeatEnter = new KeyboardEvent('keydown', { key: 'Enter', repeat: true, cancelable: true })
      fieldProps.onKeydown(repeatEnter)
      expect(repeatEnter.defaultPrevented).toBe(true)
      expect(onChange).not.toHaveBeenCalled()
    })
    scope.stop()
  })
})
