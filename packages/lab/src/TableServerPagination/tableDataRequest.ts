/**
 * @file tableDataRequest.ts
 * @input 一个分页加载函数和提交结果的回调
 * @output createTableDataRequest：同一时间只跑一个请求、最新的请求说了算的请求状态
 * @position lab 内部，useTableServerPagination 用。不从 lab 入口导出。
 */

import type { Ref } from 'vue'
import { shallowRef } from 'vue'

export interface TableDataRequest<P> {
  /** 发一个请求，正在跑的请求被中止。 */
  request: (params: P) => void
  /** 把最近一次请求再发一遍。 */
  retry: () => void
  /** 中止正在跑的请求，并清掉错误。 */
  cancel: () => void
  isLoading: Readonly<Ref<boolean>>
  /** 最近一次请求的参数，第一次请求之前是 null。 */
  latest: Readonly<Ref<P | null>>
  /** 最近一次请求为什么失败，没失败是 null。 */
  error: Readonly<Ref<Error | null>>
}

function toError(reason: unknown): Error {
  return reason instanceof Error ? reason : new Error('The request failed.', { cause: reason })
}

/**
 * 同一时间只跑一个请求。新请求或 `cancel` 会中止正在跑的那个，只有最新的请求能提交结果或报错。
 * 返回 Promise 之前就抛错的加载函数，和返回被拒绝的 Promise 一样算失败。
 */
export function createTableDataRequest<P, R>(
  load: (params: P, signal: AbortSignal) => Promise<R>,
  commit: (params: P, result: R) => void,
  options: { isInitiallyLoading: boolean },
): TableDataRequest<P> {
  const isLoading = shallowRef(options.isInitiallyLoading)
  const error = shallowRef<Error | null>(null)
  const latest = shallowRef<P | null>(null) as Ref<P | null>
  let controller: AbortController | null = null
  let latestParams: { params: P } | null = null

  function request(params: P): void {
    controller?.abort()
    const current = new AbortController()
    controller = current
    latestParams = { params }
    latest.value = params
    isLoading.value = true
    error.value = null
    const isCurrent = (): boolean => controller === current
    let pending: Promise<R>
    try {
      pending = load(params, current.signal)
    }
    catch (reason) {
      pending = Promise.reject(reason)
    }
    pending.then(
      (result) => {
        if (!isCurrent())
          return
        controller = null
        commit(params, result)
        isLoading.value = false
      },
      (reason: unknown) => {
        if (!isCurrent())
          return
        controller = null
        error.value = toError(reason)
        isLoading.value = false
      },
    )
  }

  return {
    request,
    retry() {
      if (latestParams != null)
        request(latestParams.params)
    },
    cancel() {
      controller?.abort()
      controller = null
      isLoading.value = false
      error.value = null
    },
    isLoading,
    latest,
    error,
  }
}
