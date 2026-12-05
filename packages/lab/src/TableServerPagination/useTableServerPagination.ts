/**
 * @file useTableServerPagination.ts
 * @input 取一页编号分页数据和总行数的加载函数
 * @output 当前页的行、请求状态，以及画分页控件和加载状态的 Table 插件
 * @position lab 的 Table 数据适配器，建在 core 的 Pagination 上
 */

import type { TablePlugin } from '@astryx-vue/core'
import type { ComputedRef, MaybeRefOrGetter, Ref } from 'vue'
import type { TableServerPaginationDisplay } from './loadingTablePlugin'
import { computed, onScopeDispose, shallowRef, toValue, watch } from 'vue'
import { useLoadingTablePlugin } from './loadingTablePlugin'
import { createTableDataRequest } from './tableDataRequest'

/** 服务端加载函数返回的一页。 */
export interface TableServerPage<T> {
  rows: T[]
  /** 所有页加起来的行数，也就是 core Pagination 的 totalItems。不是有限数字时这次请求算失败。 */
  totalItems: number
}

/** 每次请求一页时加载函数收到的参数。 */
export interface TableServerPageRequest {
  /** 请求的页，从 1 计。 */
  page: number
  pageSize: number
  /** 有更新的请求、重置或卸载取代这一次时中止。 */
  signal: AbortSignal
}

export interface UseTableServerPaginationConfig<T extends Record<string, unknown>> {
  loadPage: (request: TableServerPageRequest) => Promise<TableServerPage<T>>
  /**
   * 这个值变了就回到第 1 页，例如排序或筛选变了之后。按 `Object.is` 比较，
   * 所以传字符串或稳定的对象，不要每次都传一个新数组。
   */
  resetKey?: unknown
  /**
   * 每页行数。变了也回到第 1 页。
   * @default 10
   */
  pageSize?: number
  /** 分页控件的显示选项。 */
  pagination?: TableServerPaginationDisplay
  /** 一页开始加载时读屏礼貌地念出的话，例如 `page => \`Loading page ${page}\``。 */
  formatLoadingLabel: (page: number) => string
}

export interface UseTableServerPaginationResult<T extends Record<string, unknown>> {
  /** 显示着的那一页的行。加载别的页时它们留在原地。 */
  data: ComputedRef<T[]>
  plugin: TablePlugin<T>
  /** 显示着的页，从 1 计。 */
  page: ComputedRef<number>
  /** 显示着的那一页报告的总行数，第一页加载之前是 0。 */
  totalItems: ComputedRef<number>
  isLoading: Readonly<Ref<boolean>>
  /** 最近一次请求为什么失败，没失败是 null。下一次请求开始时清掉。 */
  error: Readonly<Ref<Error | null>>
  /** 把最近请求的那一页再请求一次。 */
  retry: () => void
}

interface ShownPage<T> extends TableServerPage<T> {
  page: number
}

/**
 * 从报告总行数的服务端一次加载一页编号分页的数据，画出每一页的分页控件和加载状态。
 *
 * @example
 * ```ts
 * const orders = useTableServerPagination<Order>(() => ({
 *   loadPage: ({ page, pageSize, signal }) => fetchOrders({ page, pageSize, sort: sort.value, signal }),
 *   resetKey: sort.value,
 *   formatLoadingLabel: page => `Loading page ${page}`,
 * }))
 * // <Table :data="orders.data.value" :columns="columns" id-key="id" :plugins="{ pagination: orders.plugin }" />
 * ```
 */
export function useTableServerPagination<T extends Record<string, unknown>>(
  config: MaybeRefOrGetter<UseTableServerPaginationConfig<T>>,
): UseTableServerPaginationResult<T> {
  const pageSize = computed(() => {
    const size = toValue(config).pageSize ?? 10
    return Number.isFinite(size) ? Math.max(1, Math.floor(size)) : 10
  })
  const shown = shallowRef<ShownPage<T>>({ page: 1, rows: [], totalItems: 0 })

  const { request, retry, cancel, isLoading, latest, error } = createTableDataRequest(
    async (page: number, signal: AbortSignal): Promise<ShownPage<T>> => {
      const size = pageSize.value
      // 删掉行之后，请求的页可能落在新的最后一页之后。每一步请求的页都更小，所以循环会结束。
      let target = page
      for (;;) {
        const result = await toValue(config).loadPage({ page: target, pageSize: size, signal })
        if (!Number.isFinite(result.totalItems) || result.totalItems < 0)
          throw new Error('loadPage returned no row count in totalItems.')
        const lastPage = Math.max(1, Math.ceil(result.totalItems / size))
        if (target <= lastPage)
          return { ...result, page: target }
        target = lastPage
      }
    },
    (_page, result) => {
      shown.value = result
    },
    { isInitiallyLoading: true },
  )

  // 换了 resetKey 或每页行数就从第 1 页重新开始；卸载时中止正在跑的请求。
  watch([() => toValue(config).resetKey, pageSize], () => request(1), { immediate: true })
  onScopeDispose(cancel)

  const plugin = useLoadingTablePlugin<T>(() => {
    const current = toValue(config)
    return {
      pagination: current.pagination,
      pageSize: pageSize.value,
      page: shown.value.page,
      onPageChange: request,
      totalItems: shown.value.totalItems,
      isLoading: isLoading.value,
      loadingPage: latest.value ?? 1,
      hasRows: shown.value.rows.length > 0,
      formatLoadingLabel: current.formatLoadingLabel,
    }
  })

  return {
    data: computed(() => shown.value.rows),
    plugin,
    page: computed(() => shown.value.page),
    totalItems: computed(() => shown.value.totalItems),
    isLoading,
    error,
    retry,
  }
}
