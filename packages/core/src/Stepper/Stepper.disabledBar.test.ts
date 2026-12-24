import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Step from './Step.vue'
import Stepper from './Stepper.vue'

describe('stepper disabled progress bar', () => {
  it('exposes data-disabled on .astryx-step-bar for disabled steps in separated layout', () => {
    const wrapper = mount(Stepper, {
      props: { activeStep: 0, indicatorPosition: 'separated' },
      slots: {
        default: `
          <Step :step="0" label="Shipping" />
          <Step :step="1" label="Delivery" :is-disabled="true" />
          <Step :step="2" label="Payment" />
        `,
      },
      global: { components: { Step } },
    })

    const bars = wrapper.findAll('.astryx-step-bar')
    expect(bars).toHaveLength(3)
    expect(bars[0].attributes('data-disabled')).toBeUndefined()
    expect(bars[1].attributes('data-disabled')).toBe('true')
    expect(bars[2].attributes('data-disabled')).toBeUndefined()
  })
})
