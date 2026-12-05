import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import process from 'node:process'
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import MetadataList from './MetadataList.vue'
import MetadataListItem from './MetadataListItem.vue'

describe('metadata list', () => {
  it('renders a single-column definition list with the label beside the value', () => {
    const wrapper = mount(MetadataList, {
      slots: {
        default: `
          <metadata-list-item label="Name">MetadataList</metadata-list-item>
          <metadata-list-item label="Status">Active</metadata-list-item>
        `,
      },
      global: {
        components: { MetadataListItem },
      },
    })

    const list = wrapper.get('dl')
    expect(list.attributes('data-layout')).toBe('single')
    expect(wrapper.findAll('dt').map(node => node.text())).toEqual(['Name', 'Status'])
    expect(wrapper.findAll('dd').map(node => node.text())).toEqual(['MetadataList', 'Active'])
    expect(wrapper.find('button').exists()).toBe(false)
  })

  it('collapses items past the limit and expands them again', async () => {
    const wrapper = mount(MetadataList, {
      props: { maxNumOfItems: 1 },
      slots: {
        default: `
          <metadata-list-item label="Name">MetadataList</metadata-list-item>
          <metadata-list-item label="Owner">Joey</metadata-list-item>
        `,
      },
      global: { components: { MetadataListItem } },
    })

    expect(wrapper.findAll('dt')).toHaveLength(1)
    const button = wrapper.get('button')
    expect(button.text()).toBe('Show more')
    expect(button.attributes('aria-expanded')).toBe('false')
    await button.trigger('click')
    expect(wrapper.findAll('dt')).toHaveLength(2)
    expect(wrapper.get('button').text()).toBe('Show less')
  })

  it('stacks a horizontal list and ignores the item limit', () => {
    const wrapper = mount(MetadataList, {
      props: { orientation: 'horizontal', maxNumOfItems: 1 },
      slots: {
        default: `
          <metadata-list-item label="Status">Active</metadata-list-item>
          <metadata-list-item label="Owner">Joey</metadata-list-item>
        `,
      },
      global: { components: { MetadataListItem } },
    })

    expect(wrapper.get('dl').attributes('data-layout')).toBe('horizontal')
    expect(wrapper.findAll('.astryx-metadata-list__item')).toHaveLength(2)
    expect(wrapper.find('button').exists()).toBe(false)
  })

  it('透传属性落在根元素上（名字落在 dl 上），组件自己管的 data-columns 优先', async () => {
    const onClick = vi.fn()
    const wrapper = mount(MetadataList, {
      attrs: { 'aria-label': 'Details', 'id': 'details', 'data-testid': 'metadata', 'data-columns': 'x', 'onClick': onClick },
    })
    expect(wrapper.get('dl').attributes('aria-label')).toBe('Details')
    expect(wrapper.attributes('id')).toBe('details')
    expect(wrapper.attributes('data-testid')).toBe('metadata')
    expect(wrapper.attributes('data-columns')).toBe('single')
    await wrapper.trigger('click')
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('preserves a width-only label config with single-column side labels', () => {
    const wrapper = mount(MetadataList, {
      props: { label: { width: 120 } },
      slots: { default: '<metadata-list-item label="Name">Ada</metadata-list-item>' },
      global: { components: { MetadataListItem } },
    })
    expect(wrapper.get('dl').attributes('style')).toContain('120px minmax(0, 1fr)')
    expect(wrapper.get('dt').element.parentElement).toBe(wrapper.get('dl').element)
    expect(wrapper.get('dd').element.parentElement).toBe(wrapper.get('dl').element)
  })

  it('keeps top labels as the default for numeric multi-column width-only config', () => {
    const wrapper = mount(MetadataList, {
      props: { columns: 2, label: { width: 260 } },
      slots: { default: '<metadata-list-item label="Name">Ada</metadata-list-item>' },
      global: { components: { MetadataListItem } },
    })
    expect(wrapper.get('dl').attributes('style')).toContain('repeat(2, 1fr)')
    expect(wrapper.get('.astryx-metadata-list__item').element.contains(wrapper.get('dd').element)).toBe(true)
  })

  it('lands item pass-through props on the dt beside the value', () => {
    const wrapper = mount(MetadataListItem, {
      props: { label: 'Name' },
      attrs: { 'id': 'name', 'data-testid': 'field' },
      slots: { default: 'Ada' },
    })
    const label = wrapper.get('dt')
    expect(label.attributes('id')).toBe('name')
    expect(label.attributes('data-testid')).toBe('field')
    expect(wrapper.get('dd').attributes('id')).toBeUndefined()
  })

  it('lands item pass-through props on the stacked wrapper', () => {
    const wrapper = mount(MetadataList, {
      props: { label: { position: 'top' } },
      slots: {
        default: '<metadata-list-item id="name" data-testid="field" label="Name">Ada</metadata-list-item>',
      },
      global: { components: { MetadataListItem } },
    })
    const item = wrapper.get('.astryx-metadata-list__item')
    expect(item.attributes('id')).toBe('name')
    expect(item.attributes('data-testid')).toBe('field')
    expect(item.get('dt').attributes('id')).toBeUndefined()
  })
})

describe('metadata list value wrapping', () => {
  const css = readFileSync(resolve(process.cwd(), 'packages/core/styles/metadata-list.css'), 'utf8')

  it('wraps a value only when a word is longer than its line, keeping its narrowest width', () => {
    const shared = css.slice(css.indexOf('.astryx-metadata-list__label,\n  .astryx-metadata-list__value,'), css.indexOf('}', css.indexOf('.astryx-metadata-list__label,\n  .astryx-metadata-list__value,')))
    expect(shared).toContain('overflow-wrap: break-word')
    expect(shared).not.toContain('word-break')
    const labels = css.slice(css.indexOf('.astryx-metadata-list__label,\n  .astryx-metadata-list__item-label {'))
    expect(labels.slice(0, labels.indexOf('}'))).toContain('word-break: break-word')
  })
})

describe('metadataList naming', () => {
  it('puts aria-label, aria-labelledby and aria-describedby on the dl, not the wrapper', () => {
    const wrapper = mount(MetadataList, {
      attrs: { 'aria-label': 'Order details', 'aria-labelledby': 'heading', 'aria-describedby': 'hint', 'data-testid': 'root' },
      slots: { default: () => [] },
    })
    const dl = wrapper.get('dl')
    expect(dl.attributes('aria-label')).toBe('Order details')
    expect(dl.attributes('aria-labelledby')).toBe('heading')
    expect(dl.attributes('aria-describedby')).toBe('hint')
    const root = wrapper.get('.astryx-metadata-list')
    expect(root.attributes('aria-label')).toBeUndefined()
    expect(root.attributes('aria-labelledby')).toBeUndefined()
    expect(root.attributes('aria-describedby')).toBeUndefined()
    expect(root.attributes('data-testid')).toBe('root')
  })
})
