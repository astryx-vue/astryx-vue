import { readFileSync } from 'node:fs'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import DateInput from '../DateInput/DateInput.vue'
import DateRangeInput from '../DateRangeInput/DateRangeInput.vue'
import MultiSelector from '../MultiSelector/MultiSelector.vue'
import NumberInput from '../NumberInput/NumberInput.vue'
import Selector from '../Selector/Selector.vue'
import TextArea from '../TextArea/TextArea.vue'
import TextInput from '../TextInput/TextInput.vue'
import TimeField from '../TimeInput/TimeField.vue'

describe('status field focus ownership', () => {
  it('marks both the field box and its editor on status fields', () => {
    const cases = [
      mount(TextInput, { props: { label: 'Name', modelValue: 'a', status: { type: 'error', message: 'Bad' } } }),
      mount(TextArea, { props: { label: 'Bio', modelValue: 'a', status: { type: 'error', message: 'Bad' } } }),
      mount(NumberInput, { props: { label: 'Qty', modelValue: 1, status: { type: 'error', message: 'Bad' } } }),
      mount(Selector, { props: { label: 'Pick', modelValue: null, options: ['a'], status: 'error' } }),
      mount(MultiSelector, { props: { label: 'Pick', modelValue: [], options: ['a'], status: 'error' } }),
      mount(DateInput, { props: { label: 'Date', modelValue: null, status: { type: 'error', message: 'Bad' } } }),
      mount(DateRangeInput, { props: { label: 'Range', modelValue: null, status: { type: 'error', message: 'Bad' } } }),
      mount(TimeField, { props: { label: 'Time', modelValue: null, status: { type: 'error', message: 'Bad' } } }),
    ]
    for (const wrapper of cases) {
      expect(wrapper.find('[data-astryx-focus-owner~="field-box"]').exists()).toBe(true)
      expect(wrapper.find('[data-astryx-focus-owner~="field-editor"]').exists()).toBe(true)
    }
  })

  it('scopes status field focus rules to field-editor in shared and field stylesheets', () => {
    for (const file of ['bordered-control.css', 'text-input.css', 'text-area.css', 'date-input.css', 'selector.css', 'multi-selector.css']) {
      const css = readFileSync(`packages/core/styles/${file}`, 'utf8')
      expect(css, file).toContain('data-astryx-focus-owner~=\'field-box\'')
      expect(css, file).toContain('data-astryx-focus-owner~=\'field-editor\'')
    }
  })
})
