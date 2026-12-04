/**
 * @file keyedLoads.ts
 * @input 行键和按键取值的加载函数
 * @output createKeyedLoads：每个键最多跑一个加载、报告每个键状态的仓库
 * @position lab 内部，Table 的展开详情和树形子行两个数据源共用。不从 lab 入口导出。
 */

import type { Ref } from 'vue'
import { shallowRef } from 'vue'

export type KeyedLoad<D>
  = | { readonly status: 'loading' }
    | { readonly status: 'loaded', readonly value: D }
    | { readonly status: 'failed', readonly error: unknown }

export interface KeyedLoads<D> {
  /** 一个键的状态。状态不变时是同一个对象。读它会跟踪 `version`。 */
  get: (key: string) => KeyedLoad<D> | undefined
  /** 每次有键的状态变了就加一。 */
  version: Readonly<Ref<number>>
  /**
   * 这个键没有在跑的加载、也没有已经加载好的值时，开始加载。失败过的键会重新加载。
   * 返回 Promise 之前就抛错的加载函数，和返回被拒绝的 Promise 一样算失败。
   */
  load: (key: string, run: (signal: AbortSignal) => Promise<D>) => void
  /** 中止并忘掉这个键正在跑的加载。已经加载好的值或者失败的结果留着。 */
  release: (key: string) => void
}

type Entry<D>
  = | { readonly status: 'loading', readonly controller: AbortController }
    | Exclude<KeyedLoad<D>, { status: 'loading' }>

export function createKeyedLoads<D>(): KeyedLoads<D> {
  const entries = new Map<string, Entry<D>>()
  const version = shallowRef(0)

  function set(key: string, entry: Entry<D> | null): void {
    if (entry == null)
      entries.delete(key)
    else
      entries.set(key, entry)
    version.value += 1
  }

  function load(key: string, run: (signal: AbortSignal) => Promise<D>): void {
    const status = entries.get(key)?.status
    if (status === 'loading' || status === 'loaded')
      return
    const controller = new AbortController()
    const entry = { status: 'loading', controller } as const
    set(key, entry)
    const isCurrent = (): boolean => entries.get(key) === entry
    let pending: Promise<D>
    try {
      pending = run(controller.signal)
    }
    catch (error) {
      pending = Promise.reject(error)
    }
    pending.then(
      (value) => {
        if (isCurrent())
          set(key, { status: 'loaded', value })
      },
      (error: unknown) => {
        if (isCurrent())
          set(key, { status: 'failed', error })
      },
    )
  }

  return {
    get(key) {
      void version.value
      return entries.get(key)
    },
    version,
    load,
    release(key) {
      const entry = entries.get(key)
      if (entry?.status === 'loading') {
        entry.controller.abort()
        set(key, null)
      }
    },
  }
}
