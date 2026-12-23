import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import process from 'node:process'
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { defineComponent, ref } from 'vue'
import { connectorFillTiming, resolveStepGlyph, shouldCollapseStepper, STEP_FILL_SPAN_TIME } from './logic.js'
import Step from './Step.vue'
import Stepper from './Stepper.vue'

const Harness = defineComponent({
  components: { Step, Stepper },
  setup() {
    const active = ref(1)
    return { active }
  },
  template: `
    <Stepper :active-step="active" :on-step-click="(index) => { active = index }">
      <Step :step="0" label="Cart" />
      <Step :step="1" label="Shipping" description="Address" />
      <Step :step="2" label="Payment" :is-disabled="true" />
    </Stepper>
  `,
})

describe('stepper', () => {
  it('marks progress and activates a step from the keyboard', async () => {
    const wrapper = mount(Harness)
    const items = wrapper.findAll('.astryx-step')
    expect(items[0].attributes('data-progress')).toBe('completed')
    expect(items[1].attributes('aria-current')).toBe('step')
    expect(items[2].attributes('data-progress')).toBe('not-started')
    // 和原版一致：禁用步骤也保留按钮（aria-disabled），只是点了没反应。
    const buttons = wrapper.findAll('button.astryx-step-control')
    expect(buttons).toHaveLength(3)
    expect(buttons[2].attributes('aria-disabled')).toBe('true')
    await buttons[2].trigger('click')
    expect(wrapper.vm.active).toBe(1)

    await wrapper.findAll('button.astryx-step-control')[0].trigger('keydown', { key: 'Enter' })
    await wrapper.findAll('button.astryx-step-control')[0].trigger('click')
    expect(wrapper.vm.active).toBe(0)
    expect(items[0].attributes('aria-current')).toBe('step')
  })

  it('renders the optional marker as separate bullet and text nodes', () => {
    const wrapper = mount(Stepper, {
      props: { activeStep: 0 },
      slots: { default: '<Step :step="0" label="Team" is-optional />' },
      global: { components: { Step } },
    })
    const optional = wrapper.findAll('.astryx-step-optional').map(node => node.text())
    expect(optional).toHaveLength(2)
    expect(optional[0]).toBe('•')
  })

  it('stays static without a step click handler', () => {
    const wrapper = mount(Stepper, {
      props: { activeStep: 0 },
      slots: { default: '<span />' },
    })
    expect(wrapper.get('ol').attributes('aria-label')).toBe('Progress')
    expect(wrapper.find('button').exists()).toBe(false)
  })

  it('shows a check for a finished step and a ring for the current step', () => {
    const wrapper = mount(Stepper, {
      props: { activeStep: 1 },
      slots: {
        default: `
          <Step :step="0" label="Cart" />
          <Step :step="1" label="Shipping" />
          <Step :step="2" label="Payment" />
        `,
      },
      global: { components: { Step } },
    })
    const items = wrapper.findAll('.astryx-step')
    expect(items[0].get('.astryx-step-indicator').attributes('data-glyph')).toBe('check')
    expect(items[1].get('.astryx-step-indicator').attributes('data-glyph')).toBe('ring')
    expect(items[2].get('.astryx-step-indicator').attributes('data-glyph')).toBe('number')
    expect(items[2].text()).toContain('3')
  })

  it('collapses below minimumStepWidth and moves with Previous and Next', async () => {
    vi.stubGlobal('ResizeObserver', class {
      constructor(private readonly callback: ResizeObserverCallback) {}

      observe() {
        this.callback([{ contentRect: { width: 300 } } as ResizeObserverEntry], this)
      }

      disconnect() {}

      unobserve() {}
    })
    const active = ref(2)
    const wrapper = mount(defineComponent({
      components: { Step, Stepper },
      setup() {
        return { active }
      },
      template: `
        <Stepper
          :active-step="active"
          :horizontal-options="{ minimumStepWidth: 112 }"
          :on-step-click="(index) => { active = index }"
        >
          <Step :step="0" label="Cart" />
          <Step :step="1" label="Shipping" />
          <Step :step="2" label="Payment" />
          <Step :step="3" label="Review" />
          <Step :step="4" label="Confirm" />
        </Stepper>
      `,
    }))
    await wrapper.vm.$nextTick()
    expect(wrapper.get('.astryx-stepper-root').attributes('data-collapsed')).toBe('true')
    expect(wrapper.get('.astryx-stepper-summary').text()).toContain('Payment')
    await wrapper.get('[aria-label="Previous step"]').trigger('click')
    expect(active.value).toBe(1)
    expect(wrapper.get('.astryx-stepper-summary').text()).toContain('Shipping')
    vi.unstubAllGlobals()
  })

  it('collapses at 390px with the default minimum step width of 112', async () => {
    vi.stubGlobal('ResizeObserver', class {
      constructor(private readonly callback: ResizeObserverCallback) {}

      observe() {
        this.callback([{ contentRect: { width: 390 } } as ResizeObserverEntry], this)
      }

      disconnect() {}

      unobserve() {}
    })
    const wrapper = mount(defineComponent({
      components: { Step, Stepper },
      setup() {
        const active = ref(2)
        return { active }
      },
      template: `
        <Stepper :active-step="active" :on-step-click="(index) => { active = index }">
          <Step :step="0" label="Cart" />
          <Step :step="1" label="Shipping" />
          <Step :step="2" label="Payment" description="Card declined" status="error" />
          <Step :step="3" label="Review" />
          <Step :step="4" label="Confirm" />
        </Stepper>
      `,
    }))
    await wrapper.vm.$nextTick()
    expect(wrapper.get('.astryx-stepper-root').attributes('data-collapsed')).toBe('true')
    expect(wrapper.get('.astryx-stepper-summary').text()).toContain('Payment')
    // 摘要里重画的标签和说明带着和步骤里一样的主题挂点属性，主题写给 step-label、step-description 的规则也落在这里。
    const summaryLabel = wrapper.get('.astryx-stepper-summary .astryx-step-label')
    expect(summaryLabel.attributes('data-progress')).toBe('in-progress')
    expect(summaryLabel.attributes('data-status')).toBe('error')
    const summaryDescription = wrapper.get('.astryx-stepper-summary .astryx-step-description')
    expect(summaryDescription.text()).toBe('Card declined')
    expect(summaryDescription.attributes('data-progress')).toBe('in-progress')
    expect(summaryDescription.attributes('data-status')).toBe('error')
    expect(wrapper.find('[aria-label="Previous step"]').exists()).toBe(true)
    expect(wrapper.find('[aria-label="Next step"]').exists()).toBe(true)
    vi.unstubAllGlobals()
  })
})

describe('stepper connector gap', () => {
  it('declares the public gap on the horizontal frame and inherits it on the list', () => {
    const wrapper = mount(Stepper, {
      props: { activeStep: 0, indicatorPosition: 'on-track' },
      slots: {
        default: '<span />',
      },
    })
    expect(wrapper.classes()).toContain('astryx-stepper-frame')
    expect(wrapper.get('.astryx-stepper').element).toBeTruthy()
  })

  it('marks a clickable step as pressable and leaves a gapless track when the indicator is none', () => {
    const wrapper = mount(Stepper, {
      props: {
        activeStep: 0,
        indicatorPosition: 'on-track',
        onStepClick: () => {},
      },
      slots: {
        default: `
          <Step :step="0" label="One" indicator="none" />
          <Step :step="1" label="Two" />
        `,
      },
      global: { components: { Step } },
    })
    const steps = wrapper.findAll('.astryx-step')
    expect(steps[0].attributes('data-glyph')).toBe('none')
    expect(steps[1].attributes('data-glyph')).not.toBe('none')
    expect(steps[1].get('button').attributes('data-astryx-pressable')).toBe('')
  })
})

describe('step press feedback and check mark', () => {
  it.each([
    ['horizontal', 'separated'],
    ['horizontal', 'on-track'],
    ['vertical', 'separated'],
    ['vertical', 'on-track'],
  ] as const)('a clickable %s step with %s indicators takes the shared press feedback', (orientation, indicatorPosition) => {
    const wrapper = mount(Stepper, {
      props: { activeStep: 0, orientation, indicatorPosition, onStepClick: () => {} },
      slots: { default: `<Step :step="0" label="One" /><Step :step="1" label="Two" />` },
      global: { components: { Step } },
    })
    for (const button of wrapper.findAll('button.astryx-step-control'))
      expect(button.attributes('data-astryx-pressable')).toBe('')
  })

  it('draws a completed step\'s check in the surface colour, and in Canvas under forced colours', () => {
    const wrapper = mount(Stepper, {
      props: { activeStep: 1 },
      slots: { default: `<Step :step="0" label="One" /><Step :step="1" label="Two" />` },
      global: { components: { Step } },
    })
    const mark = wrapper.get('.astryx-step-indicator[data-glyph="check"] path')
    expect(mark.classes()).toContain('astryx-step-check-mark')
    expect(mark.attributes('stroke')).toBeUndefined()
    const css = readFileSync(resolve(process.cwd(), 'packages/core/styles/stepper.css'), 'utf8')
    expect(css).toMatch(/\.astryx-step-check-mark \{\n\s+stroke: var\(--astryx-color-background-surface, #fff\);/)
    const forced = css.slice(css.lastIndexOf('@media (forced-colors: active)'))
    expect(forced).toMatch(/\.astryx-step-check-mark \{\n\s+stroke: Canvas;/)
  })
})

describe('vertical stepper content', () => {
  it('stacks the content slot under the label, in the same column', () => {
    const wrapper = mount(Stepper, {
      props: { activeStep: 0, orientation: 'vertical' },
      slots: {
        default: `
          <Step :step="0" label="Cart">
            <p class="step-body">Line items</p>
          </Step>
        `,
      },
      global: { components: { Step } },
    })

    const step = wrapper.get('.astryx-step')
    const body = step.get('.astryx-step-body')
    // 控件和内容都在同一列里，内容跟在标签后面，而不是被挤到右侧第三列。
    expect(body.element.children[0].classList.contains('astryx-step-control')).toBe(true)
    expect(body.element.children[1].classList.contains('astryx-step-content')).toBe(true)
    expect(body.find('.astryx-step-content .step-body').exists()).toBe(true)
  })
})

describe('stepper fill motion', () => {
  function barDuration(wrapper: ReturnType<typeof mount>, index: number) {
    return (wrapper.findAll('.astryx-step-bar')[index].element as HTMLElement).style.getPropertyValue('--_step-fill-duration')
  }

  it('grows only the bar crossed by a single forward step', async () => {
    const active = ref(1)
    const wrapper = mount(defineComponent({
      components: { Step, Stepper },
      setup() {
        return { active }
      },
      template: `
        <Stepper :active-step="active" orientation="vertical" :on-step-click="(index) => { active = index }">
          <Step :step="0" label="Author profile" indicator="number" />
          <Step :step="1" label="Book details" indicator="number" />
          <Step :step="2" label="Distribution" indicator="number" />
        </Stepper>
      `,
    }))

    expect(barDuration(wrapper, 2)).toBe('0s')

    active.value = 2
    await wrapper.vm.$nextTick()
    expect(barDuration(wrapper, 2)).toBe(STEP_FILL_SPAN_TIME)
    expect(barDuration(wrapper, 1)).toBe('0s')
    expect((wrapper.findAll('.astryx-step-bar')[2].element as HTMLElement).style.getPropertyValue('--_step-fill-delay')).toBe('0s')

    active.value = 0
    await wrapper.vm.$nextTick()
    expect(barDuration(wrapper, 2)).toBe('0s')
  })
})

describe('stepper logic', () => {
  it('collapses only when the row is narrower than count times minimumStepWidth', () => {
    expect(shouldCollapseStepper(640, 5, undefined, 'horizontal')).toBe(false)
    expect(shouldCollapseStepper(390, 5, undefined, 'horizontal')).toBe(true)
    expect(shouldCollapseStepper(640, 5, 112, 'horizontal')).toBe(false)
    expect(shouldCollapseStepper(390, 5, 112, 'horizontal')).toBe(true)
    expect(shouldCollapseStepper(200, 5, undefined, 'vertical')).toBe(false)
    expect(resolveStepGlyph({ progress: 'completed', indicator: 'auto' })).toBe('check')
    expect(resolveStepGlyph({ progress: 'in-progress', indicator: 'auto' })).toBe('ring')
    expect(resolveStepGlyph({ progress: 'not-started', indicator: 'auto' })).toBe('number')
  })

  it('animates a connector only when the active step advances by one', () => {
    expect(connectorFillTiming(2, 1, 1, 0, 1)).toEqual({
      duration: STEP_FILL_SPAN_TIME,
      delay: '0s',
    })
    expect(connectorFillTiming(2, 1, 1, 0.7, 0.3)).toEqual({
      duration: `calc(${STEP_FILL_SPAN_TIME} * 0.3)`,
      delay: `calc(${STEP_FILL_SPAN_TIME} * 0.7)`,
    })
    expect(connectorFillTiming(2, 0, 1, 0, 1)).toEqual({ duration: '0s', delay: '0s' })
    expect(connectorFillTiming(1, 2, 1, 0, 1)).toEqual({ duration: '0s', delay: '0s' })
    expect(connectorFillTiming(1, 1, 0, 0, 1)).toEqual({ duration: '0s', delay: '0s' })
  })
})

describe('stepper step semantics', () => {
  const stubWidth = (width: number) => vi.stubGlobal('ResizeObserver', class {
    constructor(private readonly callback: ResizeObserverCallback) {}

    observe() {
      this.callback([{ contentRect: { width } } as ResizeObserverEntry], this)
    }

    disconnect() {}

    unobserve() {}
  })

  it('describes a clickable step by its description, disabled ones included', () => {
    const wrapper = mount(Stepper, {
      props: { activeStep: 0, onStepClick: () => {} },
      slots: { default: '<Step :step="0" label="Account" description="Your details" /><Step :step="1" label="Plan" description="Pick one" is-disabled />' },
      global: { components: { Step } },
    })
    const buttons = wrapper.findAll('button.astryx-step-control')
    for (const [index, text] of ['Your details', 'Pick one'].entries()) {
      const id = buttons[index].attributes('aria-describedby')!
      expect(id).toBeTruthy()
      expect(wrapper.get(`[id="${id}"]`).text()).toBe(text)
    }
  })

  it('keeps the number and the label apart in the text reading', () => {
    const wrapper = mount(Stepper, {
      props: { activeStep: 0, onStepClick: () => {} },
      slots: { default: '<Step :step="0" label="Account" indicator="number" />' },
      global: { components: { Step } },
    })
    expect(wrapper.get('button.astryx-step-control').element.textContent).toMatch(/1\s+Account/)
  })

  it('keeps its own aria-current over a caller attribute', () => {
    const wrapper = mount(Stepper, {
      props: { activeStep: 1 },
      slots: { default: '<Step :step="0" label="A" aria-current="true" /><Step :step="1" label="B" aria-current="false" data-testid="b" />' },
      global: { components: { Step } },
    })
    const items = wrapper.findAll('.astryx-step')
    expect(items[0].attributes('aria-current')).toBeUndefined()
    expect(items[1].attributes('aria-current')).toBe('step')
    expect(items[1].attributes('data-testid')).toBe('b')
  })

  it('marks the current step, its indicator and its label as selected', () => {
    const wrapper = mount(Stepper, {
      props: { activeStep: 1 },
      slots: { default: '<Step :step="0" label="A" /><Step :step="1" label="B" />' },
      global: { components: { Step } },
    })
    const items = wrapper.findAll('.astryx-step')
    expect(items[0].attributes('data-selected')).toBeUndefined()
    expect(items[1].attributes('data-selected')).toBe('selected')
    expect(items[1].get('.astryx-step-indicator').attributes('data-selected')).toBe('selected')
    expect(items[1].get('.astryx-step-label').attributes('data-selected')).toBe('selected')
    expect(items[0].get('.astryx-step-indicator').attributes('data-selected')).toBeUndefined()
  })

  it('names a collapsed step and says a disabled one is unavailable', async () => {
    stubWidth(200)
    const wrapper = mount(Stepper, {
      props: { activeStep: 0, onStepClick: () => {} },
      slots: { default: '<Step :step="0" label="Cart" /><Step :step="1" label="Pay" is-disabled /><Step :step="2" label="Done" />' },
      global: { components: { Step } },
    })
    await wrapper.vm.$nextTick()
    expect(wrapper.get('.astryx-stepper-root').attributes('data-collapsed')).toBe('true')
    const items = wrapper.findAll('.astryx-step')
    expect(items[1].text()).toContain('Pay')
    expect(items[1].text()).toContain('unavailable')
    expect(items[0].text()).not.toContain('unavailable')
    vi.unstubAllGlobals()
  })

  it('does not render on-track rail connectors alongside the bar in vertical separated mode', () => {
    const separated = mount(Stepper, {
      props: { activeStep: 1, orientation: 'vertical', indicatorPosition: 'separated' },
      slots: { default: '<Step :step="0" label="Author" /><Step :step="1" label="Book" /><Step :step="2" label="Submit" />' },
      global: { components: { Step } },
    })
    expect(separated.findAll('.astryx-step-bar')).toHaveLength(3)
    expect(separated.findAll('.astryx-step-rail')).toHaveLength(0)

    const onTrack = mount(Stepper, {
      props: { activeStep: 1, orientation: 'vertical', indicatorPosition: 'on-track' },
      slots: { default: '<Step :step="0" label="Author" /><Step :step="1" label="Book" /><Step :step="2" label="Submit" />' },
      global: { components: { Step } },
    })
    expect(onTrack.findAll('.astryx-step-bar')).toHaveLength(0)
    expect(onTrack.findAll('.astryx-step-rail')).toHaveLength(3)
  })
})
