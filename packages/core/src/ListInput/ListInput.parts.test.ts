import type { Component, VNodeChild } from 'vue'
import type { ListInputColumn } from './types.js'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'
import { FormLayout } from '../FormLayout/index.js'
import ListInput from './ListInput.vue'

enableAutoUnmount(afterEach)
afterEach(() => vi.restoreAllMocks())

interface Guest {
  id: string
  name: string
}

const ListComponent = ListInput as unknown as Component
const column: ListInputColumn<Guest> = {
  key: 'name',
  header: 'Name',
  renderInput: ({ item, label }) => h('input', { 'aria-label': label, 'value': item.name, 'readonly': true }) as VNodeChild,
}
const baseProps = {
  label: 'Guests',
  itemName: 'guest',
  modelValue: [{ id: 'ada', name: 'Ada' }],
  getItemKey: (item: Guest) => item.id,
  createItem: () => ({ id: 'new', name: '' }),
  columns: [column],
}

describe('listInput 样式分层', () => {
  it('外壳吃 container 和根上的 class、style，role="group" 吃 control 和其余属性', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const wrapper = mount(ListComponent, {
      props: {
        ...baseProps,
        containerClass: 'box-a',
        containerStyle: { marginTop: '7px' },
        controlClass: 'ctl-a',
        controlStyle: { marginBottom: '9px' },
      },
      attrs: {
        'id': 'guest-list',
        'class': 'root-a',
        'style': 'margin-left: 4px',
        'data-testid': 'guests',
        'aria-details': 'details-id',
        'aria-labelledby': 'heading',
        'aria-describedby': 'hint',
      },
    })
    const field = wrapper.get('.astryx-field')
    const group = wrapper.get('[role="group"]')
    expect(field.classes()).toEqual(expect.arrayContaining(['box-a', 'root-a']))
    expect(field.classes()).not.toContain('ctl-a')
    expect((field.element as HTMLElement).style.marginTop).toBe('7px')
    expect((field.element as HTMLElement).style.marginLeft).toBe('4px')
    expect(field.attributes('data-testid')).toBeUndefined()

    expect(group.classes()).toEqual(expect.arrayContaining(['astryx-list-input', 'ctl-a']))
    expect(group.classes()).not.toContain('box-a')
    expect(group.classes()).not.toContain('root-a')
    expect((group.element as HTMLElement).style.marginBottom).toBe('9px')
    expect((group.element as HTMLElement).style.marginLeft).toBe('')
    expect(group.attributes('id')).toBe('guest-list')
    expect(group.attributes('data-testid')).toBe('guests')
    expect(group.attributes('aria-details')).toBe('details-id')
    expect(group.attributes('aria-labelledby')!.split(' ')).toEqual([expect.stringContaining('-label'), 'heading'])
    expect(group.attributes('aria-describedby')).toContain('hint')
    expect(wrapper.get('input').classes()).not.toContain('ctl-a')
    expect(warn).not.toHaveBeenCalled()
  })

  it('横向标签的表单里 container 不生效，并警告一次', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const Host = defineComponent({
      setup: () => () => h(FormLayout, { direction: 'horizontal-labels' }, {
        default: () => h(ListComponent, { ...baseProps, containerClass: 'box-a', controlClass: 'ctl-a' }),
      }),
    })
    const wrapper = mount(Host)
    expect(wrapper.find('.box-a').exists()).toBe(false)
    expect(wrapper.get('[role="group"]').classes()).toContain('ctl-a')
    const warnings = warn.mock.calls.filter(call => String(call[0]).startsWith('ListInput:') && String(call[0]).includes('no Field box renders'))
    expect(warnings).toHaveLength(1)
  })
})
