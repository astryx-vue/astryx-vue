// @vitest-environment node
import type { CSSProperties } from 'vue'
import { renderToString } from '@vue/server-renderer'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createSSRApp, defineComponent, h } from 'vue'
import { resolveTooltipMaxWidth } from './tooltipMaxWidth.js'
import { useTooltip } from './useTooltip.js'

afterEach(() => {
  vi.unstubAllGlobals()
})

async function styleOnServer(maxWidth: number | string): Promise<CSSProperties | undefined> {
  let style: CSSProperties | undefined
  const app = createSSRApp(defineComponent({
    setup() {
      const tooltip = useTooltip({ maxWidth })
      style = tooltip.contentStyle.value
      return () => h('div')
    },
  }))
  await renderToString(app)
  return style
}

describe('tooltip maxWidth 的服务端渲染', () => {
  it('没有浏览器 CSS 解析器时也按同一语法接受普通长度、拒绝其他值', async () => {
    vi.stubGlobal('CSS', undefined)
    expect(resolveTooltipMaxWidth('24rem')).toBe('24rem')
    expect(resolveTooltipMaxWidth('50vw')).toBe('50vw')
    expect(resolveTooltipMaxWidth('50%')).toBe('300px')
    expect(resolveTooltipMaxWidth('1e2px')).toBe('300px')
  })

  it.each([
    ['24rem', '24rem'],
    ['50vw', '50vw'],
    ['50%', '300px'],
    ['calc(100px)', '300px'],
    [0, '300px'],
    [480, '480px'],
  ] as const)('useTooltip 在服务端解析 %s', async (maxWidth, expected) => {
    vi.stubGlobal('CSS', undefined)
    expect((await styleOnServer(maxWidth))?.maxWidth).toBe(expected)
  })
})
