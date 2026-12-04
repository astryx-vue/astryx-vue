/**
 * @file Pagination.totals.test.ts
 * @input vitest (jsdom)、同时给了页数和条目数的 Pagination，圆点变体
 * @output 页数以 totalPages 为准、总数显示仍用条目数；可用的圆点各自带触控热区并被看着
 */
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import Pagination from './Pagination.vue'

const watchHitArea = vi.hoisted(() => vi.fn(() => () => {}))
vi.mock('../composables/internal/hitAreaWatch.js', () => ({ watchHitArea }))

afterEach(() => {
  watchHitArea.mockClear()
  document.body.innerHTML = ''
})

describe('pagination 的页数来源', () => {
  it('totalPages 和 totalItems 都给时，页数按 totalPages，总数显示按条目数', () => {
    const wrapper = mount(Pagination, {
      props: { page: 1, pageSize: 10, totalItems: 200, totalPages: 5, variant: 'input', showTotal: true },
    })
    expect(wrapper.get('.astryx-pagination-input-total').text()).toContain('5')
    expect(wrapper.get('.astryx-pagination-total').text()).toContain('200')
  })

  it('只给 totalItems 时由它算页数', () => {
    const wrapper = mount(Pagination, { props: { page: 1, pageSize: 10, totalItems: 200, variant: 'input' } })
    expect(wrapper.get('.astryx-pagination-input-total').text()).toContain('20')
  })
})

describe('pagination dots 的触控热区', () => {
  it('可用的圆点各自带热区并被看着，禁用后全部停下', async () => {
    const wrapper = mount(Pagination, {
      attachTo: document.body,
      props: { page: 1, totalPages: 4, variant: 'dots' },
    })
    await nextTick()
    const dots = wrapper.findAll('.astryx-pagination-dot')
    expect(dots.every(dot => dot.classes().includes('astryx-touch-hit-area'))).toBe(true)
    const watched = watchHitArea.mock.calls.map(call => (call as unknown[])[0])
    expect(new Set(watched)).toEqual(new Set(dots.map(dot => dot.element)))

    await wrapper.setProps({ isDisabled: true })
    await nextTick()
    expect(wrapper.findAll('.astryx-pagination-dot').some(dot => dot.classes().includes('astryx-touch-hit-area'))).toBe(false)
    wrapper.unmount()
  })
})
