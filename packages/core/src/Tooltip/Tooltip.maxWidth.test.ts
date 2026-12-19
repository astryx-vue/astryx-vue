import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import Tooltip from './Tooltip.vue'
import { resolveTooltipMaxWidth } from './tooltipMaxWidth.js'
import { useTooltip } from './useTooltip.js'

beforeEach(() => {
  vi.stubGlobal('CSS', {
    ...globalThis.CSS,
    supports: (_property: string, value: string) => value !== '5foo',
  })
})

afterEach(() => {
  document.body.innerHTML = ''
  vi.unstubAllGlobals()
})

async function mountTooltip(maxWidth?: number | string) {
  const wrapper = mount(Tooltip, {
    attachTo: document.body,
    props: { content: 'Helpful text', isOpen: true, maxWidth },
    slots: { default: '<button type="button">Trigger</button>' },
  })
  await nextTick()
  const surface = document.querySelector<HTMLElement>('.astryx-tooltip')!
  return { wrapper, surface }
}

describe('tooltip maxWidth', () => {
  it('默认上限是 300px', async () => {
    const { wrapper, surface } = await mountTooltip()
    expect(surface.style.maxWidth).toBe('300px')
    wrapper.unmount()
  })

  it.each([
    [320, '320px'],
    [0.5, '0.5px'],
    ['24rem', '24rem'],
    ['50vw', '50vw'],
    ['  .5em  ', '.5em'],
  ] as const)('应用正有限数或无符号正 CSS 长度 %s', async (maxWidth, expected) => {
    const { wrapper, surface } = await mountTooltip(maxWidth)
    expect(surface.style.maxWidth).toBe(expected)
    wrapper.unmount()
  })

  it.each([
    0,
    -1,
    Number.POSITIVE_INFINITY,
    Number.NaN,
    '0px',
    '-1px',
    '+1px',
    '1e2px',
    '300',
    '50%',
    'inherit',
    'calc(100px)',
    'var(--width)',
    '5foo',
  ])('非法值 %s 回退到 300px', async (maxWidth) => {
    const { wrapper, surface } = await mountTooltip(maxWidth)
    expect(surface.style.maxWidth).toBe('300px')
    wrapper.unmount()
  })

  it('useTooltip 使用同一套校验，并响应 ref 更新', async () => {
    const maxWidth = ref<number | string>('24rem')
    let style: ReturnType<typeof useTooltip>['contentStyle'] | undefined
    const wrapper = mount(defineComponent({
      setup() {
        style = useTooltip({ maxWidth }).contentStyle
        return () => h('div')
      },
    }))
    expect(style!.value.maxWidth).toBe('24rem')
    maxWidth.value = -1
    await nextTick()
    expect(style!.value.maxWidth).toBe('300px')
    maxWidth.value = 480
    await nextTick()
    expect(style!.value.maxWidth).toBe('480px')
    wrapper.unmount()
  })
})

describe('maxWidth 长度解析', () => {
  it('只把带单位的普通正长度交给浏览器复核', () => {
    const supports = vi.fn(() => true)
    vi.stubGlobal('CSS', { supports })
    expect(resolveTooltipMaxWidth('24rem')).toBe('24rem')
    expect(supports).toHaveBeenCalledWith('max-width', '24rem')
    for (const value of ['50%', 'auto', '1e2px', '+2px', '-2px', 'calc(2px)', 'var(--w)']) {
      supports.mockClear()
      expect(resolveTooltipMaxWidth(value)).toBe('300px')
      expect(supports).not.toHaveBeenCalled()
    }
  })
})
