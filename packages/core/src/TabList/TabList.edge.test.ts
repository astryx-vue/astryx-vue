import type { TabListProps } from './types.js'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h } from 'vue'
import Tab from './Tab.vue'
import TabList from './TabList.vue'

// happy-dom 不算 calc()、min() 和容器内边距，几何量读样式源码。
const css = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '../../styles/tab-list.css'), 'utf8')
  .replace(/\/\*[\s\S]*?\*\//g, '')

function rule(selector: string): string {
  const at = css.indexOf(`${selector} {`)
  expect(at, selector).toBeGreaterThan(-1)
  return css.slice(at, css.indexOf('}', at))
}

function strip(props: Partial<TabListProps>) {
  return mount(TabList, {
    props: { value: 'a', ...props },
    slots: { default: () => [h(Tab, { value: 'a' }, () => 'A'), h(Tab, { value: 'b' }, () => 'B')] },
  })
}

const EDGE_CLASSES = ['astryx-tab-list--edge-bleed', 'astryx-tab-list--outset-start', 'astryx-tab-list--outset-end']

function edgeClasses(props: Partial<TabListProps>): string[] {
  return strip(props).classes().filter(name => EDGE_CLASSES.includes(name))
}

describe('tabList edge', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('moves neither edge by default and under padded', () => {
    expect(edgeClasses({})).toEqual([])
    expect(edgeClasses({ edge: 'padded' })).toEqual([])
  })

  it('outsets both edges, or only the one asked for', () => {
    expect(edgeClasses({ edge: 'outset' })).toEqual(['astryx-tab-list--outset-start', 'astryx-tab-list--outset-end'])
    expect(edgeClasses({ edge: 'outsetStart' })).toEqual(['astryx-tab-list--outset-start'])
    expect(edgeClasses({ edge: 'outsetEnd' })).toEqual(['astryx-tab-list--outset-end'])
  })

  it('places a fill strip as padded under the outset values, but still bleeds it', () => {
    expect(edgeClasses({ edge: 'outset', layout: 'fill' })).toEqual([])
    expect(edgeClasses({ edge: 'bleed', layout: 'fill' })).toEqual(['astryx-tab-list--edge-bleed'])
  })

  it('reads the deprecated isFullBleed and edgeCompensation as bleed without a warning', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(edgeClasses({ edge: 'bleed' })).toEqual(['astryx-tab-list--edge-bleed'])
    expect(edgeClasses({ isFullBleed: true })).toEqual(['astryx-tab-list--edge-bleed'])
    expect(edgeClasses({ edgeCompensation: 'inline' })).toEqual(['astryx-tab-list--edge-bleed'])
    expect(edgeClasses({ isFullBleed: false })).toEqual([])
    expect(warn).not.toHaveBeenCalled()
  })

  it('lets edge win over a deprecated prop and warns once about the conflict', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(edgeClasses({ edge: 'outsetStart', isFullBleed: true })).toEqual(['astryx-tab-list--outset-start'])
    expect(warn).toHaveBeenCalledTimes(1)
    expect(String(warn.mock.calls[0]?.[0])).toContain('`edge` wins')

    warn.mockClear()
    expect(edgeClasses({ edge: 'padded', isFullBleed: false })).toEqual([])
    expect(warn).toHaveBeenCalledTimes(1)
  })
})

describe('tabList edge geometry', () => {
  it('declares every edge variable on the root, so a nested strip never reads the outer one', () => {
    const root = rule('.astryx-tab-list')
    for (const name of ['--_tab-host-inset-start', '--_tab-host-inset-end', '--_tab-reach-start', '--_tab-reach-end'])
      expect(root).toContain(`${name}: 0px;`)
    expect(root).toContain('--_tab-list-inset-start: var(--_tab-inset-default);')
    expect(root).toContain('--_tab-list-inset-end: var(--_tab-inset-default);')
  })

  it('the root, a tab and a TabMenu trigger share one default inset, so the edge math and the padding never drift apart', () => {
    const shared = rule('.astryx-tab,\n  .astryx-tab-list,\n  .astryx-tab-menu')
    expect(shared).toContain('--_tab-inset-default: var(--astryx-spacing-3, 12px);')
    expect(css.match(/var\(--astryx-spacing-3\b/g)).toHaveLength(1)
  })

  it('outset reaches past the box by the tab inset, capped at the container padding, at each edge on its own', () => {
    const start = rule('.astryx-tab-list--outset-start')
    expect(start).toContain('--_tab-host-inset-start: min(var(--_tab-list-inset-start), var(--container-padding-inline-start, 0px));')
    expect(start).toContain('--_tab-reach-start: var(--_tab-host-inset-start);')
    expect(start).not.toContain('-end')
    expect(start).not.toContain('margin')

    const end = rule('.astryx-tab-list--outset-end')
    expect(end).toContain('--_tab-host-inset-end: min(var(--_tab-list-inset-end), var(--container-padding-inline-end, 0px));')
    expect(end).toContain('--_tab-reach-end: var(--_tab-host-inset-end);')
    expect(end).not.toContain('-start')
  })

  it('bleed stretches the box to the container padding edges and hosts the whole padding', () => {
    const bleed = rule('.astryx-tab-list--edge-bleed')
    expect(bleed).toContain('--_tab-host-inset-start: var(--container-padding-inline-start, 0px);')
    expect(bleed).toContain('--_tab-host-inset-end: var(--container-padding-inline-end, 0px);')
    expect(bleed).toContain('margin-inline-start: calc(-1 * var(--container-padding-inline-start, 0px));')
    expect(bleed).toContain('width: calc(100% + var(--container-padding-inline-start, 0px) + var(--container-padding-inline-end, 0px));')
    expect(bleed).not.toContain('--_tab-reach')
  })

  it('moves nothing inside a toolbar or a banner, but does in a dialog or popover one opens', () => {
    const local = rule(':is([role=\'toolbar\'], .astryx-banner-frame) .astryx-tab-list:is(.astryx-tab-list--outset-start, .astryx-tab-list--outset-end):not(:is([role=\'toolbar\'], .astryx-banner-frame) :is(dialog, [popover]) *)')
    expect(local).toContain('--_tab-host-inset-start: 0px;')
    expect(local).toContain('--_tab-host-inset-end: 0px;')
  })

  it('the strip gives back the padding the tabs do not cover, and reaches out by the reach', () => {
    const base = rule('.astryx-tab-list__strip')
    expect(base).toContain('padding-inline-start: calc(var(--_tab-strip-bleed, 0px) + max(var(--_tab-host-inset-start) - var(--_tab-list-inset-start), 0px));')
    expect(base).toContain('padding-inline-end: calc(var(--_tab-strip-bleed, 0px) + max(var(--_tab-host-inset-end) - var(--_tab-list-inset-end), 0px));')
    expect(base).toContain('margin-inline-start: calc(-1 * (var(--_tab-strip-bleed, 0px) + var(--_tab-reach-start)));')
    expect(base).toContain('margin-inline-end: calc(-1 * (var(--_tab-strip-bleed, 0px) + var(--_tab-reach-end)));')
    // 滚动条只管块方向的血边，行内方向统一由上面这条写。
    expect(rule('.astryx-tab-list__strip--scroll')).not.toMatch(/(?<![\w-])(?:padding|margin)-inline/)
  })

  it('an edge tab steps back by the difference between the strip\'s inset and its own', () => {
    expect(rule(':is(.astryx-tab, .astryx-tab-menu):first-child')).toContain('margin-inline-start: calc(min(var(--_tab-list-inset-start), var(--_tab-host-inset-start)) - min(var(--_tab-inset-inline-start), var(--_tab-host-inset-start)));')
    // TabMenu 的菜单模板跟在触发器后面，最后一个停靠点按 data 属性找。
    expect(rule(':is(.astryx-tab, .astryx-tab-menu):nth-last-child(1 of [data-tab-value], [data-tab-menu])')).toContain('margin-inline-end: calc(min(var(--_tab-list-inset-end), var(--_tab-host-inset-end)) - min(var(--_tab-inset-inline-end), var(--_tab-host-inset-end)));')
  })

  it('the scroll arrows cap the strip\'s own edges', () => {
    expect(rule('.astryx-tab-scroll-button--start')).toContain('inset-inline-start: calc(-1 * var(--_tab-reach-start));')
    expect(rule('.astryx-tab-scroll-button--end')).toContain('inset-inline-end: calc(-1 * var(--_tab-reach-end));')
  })

  it('a tab pads and draws its selected line by the inset of each side, so a themed padding moves both', () => {
    const tab = rule('.astryx-tab,\n  .astryx-tab-menu')
    expect(tab).toContain('--_tab-inset-inline-start: var(--_tab-inset-default);')
    expect(tab).toContain('--_tab-inset-inline-end: var(--_tab-inset-default);')
    expect(tab).toContain('padding-inline: var(--_tab-inset-inline-start) var(--_tab-inset-inline-end);')
    expect(rule('.astryx-tab__indicator')).toContain('inset-inline: var(--_tab-inset-inline-start) var(--_tab-inset-inline-end);')
  })
})
