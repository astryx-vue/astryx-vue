/**
 * @file loadingTablePlugin.ts
 * @input 分页数据源当前显示的页、正在加载的页和加载状态
 * @output useLoadingTablePlugin：画分页控件和加载状态的 Table 插件
 * @position lab 内部，useTableServerPagination 用。不从 lab 入口导出。
 *   样式在 styles/table-data-source.css。
 */

import type { TablePlugin, UseTablePaginationConfig } from '@astryx-vue/core'
import type { VNodeChild } from 'vue'
import { Pagination, Skeleton, Spinner, tableMessages, useComponentMessages } from '@astryx-vue/core'
import { h, onScopeDispose, watchEffect } from 'vue'
import { useStatusAnnouncement } from '../internal/statusAnnouncement'
import '../../styles/table-data-source.css'

/** 首次加载最多画几行占位。 */
const MAX_PLACEHOLDER_ROWS = 5

/** 分页控件的显示选项。页码、页数、每页条数由数据源给。 */
export type TableServerPaginationDisplay = Omit<
  UseTablePaginationConfig,
  'page' | 'onPageChange' | 'totalItems' | 'totalPages' | 'hasMore' | 'pageSize'
>

export interface LoadingTablePluginState {
  pagination?: TableServerPaginationDisplay
  /** 显示着的页，从 1 计。 */
  page: number
  onPageChange: (page: number) => void
  pageSize: number
  totalItems?: number
  totalPages?: number
  hasMore?: boolean
  isLoading: boolean
  /** isLoading 为 true 时表格在等的那一页。 */
  loadingPage: number
  /** 表格里有行。 */
  hasRows: boolean
  /** 说明哪一页在加载的文字，例如 “Loading page 3”。 */
  formatLoadingLabel: (page: number) => string
}

/**
 * 画分页表格的分页控件和加载状态。加载一页时表格 `aria-busy`，行变淡并且 inert；
 * 控件停用，旁边转一个小圈。开始加载时礼貌地念一次 `formatLoadingLabel(loadingPage)`，
 * 换成同一页的新请求不再重复念。首次加载还没有行时，画最多五行占位。
 */
export function useLoadingTablePlugin<T extends Record<string, unknown>>(
  state: () => LoadingTablePluginState,
): TablePlugin<T> {
  const messages = useComponentMessages({ table: tableMessages })
  // 选了每页条数之后，Pagination 紧接着报一次回到第 1 页；换每页条数本来就回到第 1 页，这次不用再请求。
  let isPageSizeChanging = false

  useStatusAnnouncement(
    () => (state().isLoading ? state().formatLoadingLabel(state().loadingPage) : null),
    () => 'polite',
  )

  let stopBusy: (() => void) | null = null
  onScopeDispose(() => stopBusy?.())

  function totalPagesOf(current: LoadingTablePluginState): number | undefined {
    return current.totalPages ?? (current.totalItems == null ? undefined : Math.ceil(current.totalItems / current.pageSize))
  }

  function controls(place: 'above' | 'below'): VNodeChild {
    const current = state()
    const display = current.pagination ?? {}
    const position = display.position ?? 'below'
    if (position !== place && position !== 'both')
      return null
    const totalPages = totalPagesOf(current)
    if (totalPages === 1 && current.hasMore !== true)
      return null
    const align = display.align ?? 'center'
    const label = display.label ?? messages.value.table.paginationLabel
    // 上下各有一组控件时名字要区分开，否则读屏会把两个导航区当成同一个。
    const name = position === 'both'
      ? (place === 'above' ? messages.value.table.paginationLabelAbove(label) : messages.value.table.paginationLabelBelow(label))
      : label
    // 控件两侧各留一个放小圈的位置，平时藏着，所以小圈出现时控件不挪动；居中的控件两边都留，仍然居中。
    const spinnerPlace = (side: 'before' | 'after', isShown: boolean): VNodeChild => h('span', {
      'class': 'astryx-table-data-pager__spinner',
      'data-side': side,
      'data-hidden': isShown ? undefined : '',
    }, [h(Spinner, { 'size': 'sm', 'aria-hidden': 'true' })])
    return h('div', {
      'class': 'astryx-table__pagination',
      'data-align': align,
      'data-place': place,
    }, [
      h('div', { class: 'astryx-table-data-pager' }, [
        align === 'start' ? null : spinnerPlace('before', align === 'end' && current.isLoading),
        h(Pagination, {
          'page': current.page,
          'pageSize': current.pageSize,
          'total': current.totalItems ?? 0,
          'totalPages': totalPages,
          'hasMore': current.hasMore,
          'variant': display.variant ?? 'pages',
          'size': display.size ?? 'md',
          'showSizeChanger': display.pageSizeOptions != null && display.onPageSizeChange != null,
          'pageSizeOptions': display.pageSizeOptions,
          'label': name,
          'isDisabled': current.isLoading,
          'onUpdate:page': (page: number) => {
            if (!isPageSizeChanging)
              state().onPageChange(page)
          },
          'onUpdate:pageSize': (size: number) => {
            isPageSizeChanging = true
            queueMicrotask(() => {
              isPageSizeChanging = false
            })
            state().pagination?.onPageSizeChange?.(size)
          },
        }),
        align === 'end' ? null : spinnerPlace('after', current.isLoading),
      ]),
    ])
  }

  function placeholders(): VNodeChild {
    const current = state()
    if (!current.isLoading || current.hasRows)
      return null
    const count = Math.min(current.pageSize, MAX_PLACEHOLDER_ROWS)
    return h('div', { 'class': 'astryx-table-data-placeholders', 'aria-hidden': 'true' }, Array.from({ length: count }, (_, index) =>
      h('div', { key: index, class: 'astryx-table-data-placeholders__row' }, [h(Skeleton, { height: 16, index })])))
  }

  return {
    // 只把行变淡，不改行结构，表格照样认它的加载状态和窗口化。
    rowModel: 'flat',
    loadingState: () => ({ isLoading: state().isLoading, hasMore: false }),
    rowPatch: () => (state().isLoading ? { attrs: { inert: '' }, class: 'astryx-table-data-dimmed' } : null),
    bindScrollRoot(element) {
      stopBusy?.()
      stopBusy = null
      if (element == null)
        return
      stopBusy = watchEffect(() => {
        const table = element.querySelector('table')
        if (state().isLoading)
          table?.setAttribute('aria-busy', 'true')
        else
          table?.removeAttribute('aria-busy')
      })
    },
    above: () => controls('above'),
    below: () => [placeholders(), controls('below')],
  }
}
