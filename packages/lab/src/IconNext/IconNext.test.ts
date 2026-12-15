import type { VueWrapper } from '@vue/test-utils'
import type { TopoiconGlyph } from './glyphs.js'
import { Icon } from '@astryx-vue/core'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent, h, markRaw, nextTick, ref } from 'vue'
import { fixtureBytes } from '../topoicon/fixtures.testing.js'
import { mono, standard, withAxis } from '../topoicon/generate/iconSet.js'
import { isTopoiconGlyph, topoiconGlyphs } from './glyphs.js'
import IconNext from './IconNext.vue'
import { topoiconStarterGlyphs as glyphs } from './starterGlyphs.js'
import { readSvgMarkup } from './svgMarkup.js'

const bell = glyphs.bell!
const heart = glyphs.heart!

const Stub = markRaw(defineComponent({
  name: 'StubSvg',
  setup: () => () => h('svg', { viewBox: '0 0 24 24' }, [h('path', { d: 'M0 0h24v24H0z' })]),
}))

function svgOf(wrapper: VueWrapper): SVGSVGElement {
  const svg = wrapper.element.querySelector('svg')
  if (svg === null)
    throw new Error('no svg')
  return svg
}

function pathData(wrapper: VueWrapper): Array<string | null> {
  return [...wrapper.element.querySelectorAll('path')].map(path => path.getAttribute('d'))
}

function draw(props: Record<string, unknown>): VueWrapper {
  return mount(IconNext, { props })
}

describe('iconNext', () => {
  it('renders a semantic name exactly as core Icon does', () => {
    const next = mount(IconNext, { props: { icon: 'close', size: 'lg', color: 'accent' } })
    const core = mount(Icon, { props: { icon: 'close', size: 'lg', color: 'accent' } })
    expect(next.html()).toBe(core.html())
  })

  it('renders an SVG component exactly as core Icon does', () => {
    const next = mount(IconNext, { props: { icon: Stub, size: 'sm', label: 'Stub' } })
    const core = mount(Icon, { props: { icon: Stub, size: 'sm', label: 'Stub' } })
    expect(next.html()).toBe(core.html())
  })

  it('draws a glyph as an svg in the core Icon box, with its size and colour', () => {
    const next = draw({ icon: bell, size: 'lg', color: 'accent' })
    const svg = svgOf(next)
    expect(svg.getAttribute('viewBox')).toBe('0 0 24 24')
    expect(svg.querySelectorAll('path').length).toBeGreaterThan(0)
    const core = mount(Icon, { props: { icon: Stub, size: 'lg', color: 'accent' } })
    const box = next.get('.astryx-icon')
    const coreBox = core.get('.astryx-icon')
    expect(box.attributes('class')).toBe(coreBox.attributes('class'))
    expect(box.attributes('data-size')).toBe(coreBox.attributes('data-size'))
    expect(box.attributes('data-color')).toBe(coreBox.attributes('data-color'))
    expect(box.attributes('data-kind')).toBe(coreBox.attributes('data-kind'))
  })

  it('is decorative by default and named with a label', () => {
    const decorative = draw({ icon: bell }).get('.astryx-icon')
    expect(decorative.attributes('aria-hidden')).toBe('true')
    const named = draw({ icon: bell, label: 'Alerts' })
    expect(named.get('.astryx-icon').attributes('role')).toBe('img')
    expect(named.get('.astryx-icon').attributes('aria-label')).toBe('Alerts')
    expect(named.find('title').exists()).toBe(false)
  })

  it('exposes the box and the svg like core Icon', async () => {
    const wrapper = mount(IconNext, { props: { icon: bell }, attachTo: document.body })
    await nextTick()
    const exposed = wrapper.vm as unknown as { element: HTMLElement | null, svg: SVGSVGElement | null }
    expect(exposed.element?.classList.contains('astryx-icon')).toBe(true)
    expect(exposed.svg?.tagName.toLowerCase()).toBe('svg')
    wrapper.unmount()
  })

  it('paints with currentColor', () => {
    for (const path of draw({ icon: bell }).element.querySelectorAll('path'))
      expect(path.getAttribute('fill')).toBe('currentColor')
  })

  it('changes the drawing with the weight axis', () => {
    const regular = pathData(draw({ icon: bell, weight: 500, size: 'lg' }))
    const bold = pathData(draw({ icon: bell, weight: 700, size: 'lg' }))
    expect(bold).not.toEqual(regular)
  })

  it('draws the filled variant, and the outline for a variant the glyph lacks', () => {
    const outline = pathData(draw({ icon: heart, size: 'lg' }))
    const filled = pathData(draw({ icon: heart, variant: 'filled', size: 'lg' }))
    const missing = pathData(draw({ icon: heart, variant: 'sketch', size: 'lg' }))
    expect(filled).not.toEqual(outline)
    expect(missing).toEqual(outline)
    const missingBold = pathData(draw({ icon: heart, variant: 'sketch', weight: 700, size: 'lg' }))
    const outlineBold = pathData(draw({ icon: heart, weight: 700, size: 'lg' }))
    expect(missingBold).toEqual(outlineBold)
    expect(missingBold).not.toEqual(outline)
  })

  it('draws crisp cells on the pixel grid', () => {
    expect(svgOf(draw({ icon: bell, pixelGrid: 12 })).getAttribute('shape-rendering')).toBe('crispEdges')
  })

  it('uses the given icon set', () => {
    const standardBold = pathData(draw({ icon: bell, weight: 700, size: 'lg' }))
    const monoBold = pathData(draw({ icon: bell, set: mono, weight: 700, size: 'lg' }))
    expect(monoBold).not.toEqual(standardBold)
  })

  it('keeps the same svg mounted on a rerender, and draws a new path for a new weight', async () => {
    const weight = ref(600)
    const renders = ref(0)
    const wrapper = mount(defineComponent({
      setup: () => () => h('div', { 'data-renders': renders.value }, [h(IconNext, { icon: bell, weight: weight.value })]),
    }))
    const before = svgOf(wrapper)
    const beforePaths = pathData(wrapper)
    renders.value++
    await nextTick()
    expect(wrapper.attributes('data-renders')).toBe('1')
    expect(svgOf(wrapper)).toBe(before)
    weight.value = 700
    await nextTick()
    expect(pathData(wrapper)).not.toEqual(beforePaths)
  })

  it('draws two sets with the same name apart', () => {
    const offsetAxis = (delta: number) => ({
      type: 'number' as const,
      min: 0,
      max: 1000,
      default: 500,
      apply: () => ({ transforms: [{ name: 'offset' as const, delta }] }),
    })
    const thin = withAxis(standard, 'weight', offsetAxis(-0.2))
    const thick = withAxis(standard, 'weight', offsetAxis(0.4))
    expect(thin.name).toBe(thick.name)
    expect(pathData(draw({ icon: bell, set: thin, weight: 500 })))
      .not
      .toEqual(pathData(draw({ icon: bell, set: thick, weight: 500 })))
  })

  it('reads a glyph\'s own value axes from the model and announces the value', () => {
    const house: TopoiconGlyph = topoiconGlyphs(fixtureBytes('axes-v4.bin')).house!
    expect(house.axes).toBeDefined()
    // Without axes the glyph stays decorative, as an Icon without a label.
    expect(draw({ icon: house, variant: 'filled' }).get('.astryx-icon').attributes('aria-hidden')).toBe('true')
    expect(draw({ icon: house, variant: 'filled', axes: { level: 0.5 }, label: '' }).get('.astryx-icon').attributes('aria-hidden')).toBe('true')
    // A glyph without an outline draws its first variant by default.
    expect(pathData(draw({ icon: house })).length).toBeGreaterThan(0)
    const valued = draw({ icon: house, variant: 'filled', axes: { level: 0.5 } }).get('.astryx-icon')
    expect(valued.attributes('role')).toBe('img')
    expect(valued.attributes('aria-label')).toBe('House 50%')
    const named = draw({ icon: house, variant: 'filled', axes: { level: 0.5 }, label: 'Home' }).get('.astryx-icon')
    expect(named.attributes('aria-label')).toBe('Home')
  })

  it('ignores axes the set and glyph do not declare, even ones named like render options', () => {
    const plain = pathData(draw({ icon: bell, size: 'lg' }))
    const stray = draw({ icon: bell, size: 'lg', axes: { size: 12, title: 7 } })
    expect(pathData(stray)).toEqual(plain)
    expect(stray.get('.astryx-icon').attributes('aria-hidden')).toBe('true')
  })

  it('tells glyphs from names and components', () => {
    expect(isTopoiconGlyph(bell)).toBe(true)
    expect(isTopoiconGlyph('bell')).toBe(false)
    expect(isTopoiconGlyph(Stub)).toBe(false)
    expect(isTopoiconGlyph({ variants: {} })).toBe(false)
  })

  it('ships the 26 starter glyphs', () => {
    expect(Object.keys(glyphs)).toHaveLength(26)
    expect(Object.keys(glyphs)).toEqual(expect.arrayContaining(['bell', 'house', 'search', 'settings', 'heart']))
  })
})

describe('readSvgMarkup', () => {
  it('keeps the viewBox and nested shapes and drops the title', () => {
    const markup = readSvgMarkup(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20" role="img"><title>Bell</title>'
      + '<g transform="matrix(1 0 0 1 0 0)"><path d="M1 1L2 2Z" fill="currentColor" fill-rule="evenodd"/></g></svg>',
    )
    expect(markup.attributes).toEqual({ viewBox: '0 0 24 24' })
    expect(markup.title).toBe('Bell')
    expect(markup.children).toEqual([{
      tag: 'g',
      attributes: { transform: 'matrix(1 0 0 1 0 0)' },
      children: [{ tag: 'path', attributes: { 'd': 'M1 1L2 2Z', 'fill': 'currentColor', 'fill-rule': 'evenodd' }, children: [] }],
    }])
  })
})
