import type { ComputedRef } from 'vue'
import type { SearchSource } from '../composables/useAsyncSource.js'
import type { PowerSearchLookup } from './config.js'
import type { PowerSearchItem } from './types.js'
import { computed, onScopeDispose, shallowRef, watch } from 'vue'

const MAX_BROWSE_ITEMS = 1000

/** 内容搜索对一个查询的最新列表，以及它还在不在等。 */
interface ContentAnswer {
  readonly query: string
  readonly items: readonly PowerSearchItem[]
  readonly isPending: boolean
}

export interface SheetContentSearchOptions {
  source: () => SearchSource<PowerSearchItem>
  query: () => string
  /** 「添加筛选条件」开着、能操作、有内容搜索时才搜。 */
  isActive: () => boolean
  lookup: () => PowerSearchLookup
  /** 等过搜索源的查询落定、列出了行：只在这时念一次条数。 */
  onSettle: (count: number) => void
}

export interface SheetContentSearch {
  results: ComputedRef<PowerSearchItem[]>
  /** 查询还在等搜索源：搜索框转圈，也不显示「没有结果」。 */
  isPending: ComputedRef<boolean>
}

/**
 * 底部弹层「添加筛选条件」的内容搜索：和行内联想共用数据源，按增量搜索结果显示（上游 FR18）。
 * 流程手里的行马上显示，搜索源的行回来后接在下面；新的查询、换了数据源或流程关上都结束这次查询，
 * 它之后回来的答案丢掉，还在等的搜索源被取消。配置里已经没有的字段或运算符的行不再列出。
 */
export function useSheetContentSearch(options: SheetContentSearchOptions): SheetContentSearch {
  const answer = shallowRef<ContentAnswer | null>(null)
  let request = 0
  let waiting: SearchSource<PowerSearchItem> | null = null

  function listed(items: readonly PowerSearchItem[]): PowerSearchItem[] {
    const lookup = options.lookup()
    return items.filter(({ auxiliaryData: aux }) => aux != null && (aux.operatorKey == null
      ? lookup.getField(aux.fieldKey) != null
      : lookup.getOperator(aux.fieldKey, aux.operatorKey) != null)).slice(0, MAX_BROWSE_ITEMS)
  }

  function end(): void {
    request++
    waiting?.cancel?.()
    waiting = null
  }

  function run(query: string): void {
    end()
    const id = request
    const isCurrent = (): boolean => request === id
    const source = options.source()
    let shown: PowerSearchItem[] = []
    const results = source.search(query, undefined, {
      update: (items) => {
        if (isCurrent() && items.length > 0) {
          shown = items
          answer.value = { query, items, isPending: true }
        }
      },
    })
    if (Array.isArray(results)) {
      answer.value = { query, items: results, isPending: false }
      return
    }
    waiting = source
    answer.value = { query, items: shown, isPending: true }
    const settle = (items: readonly PowerSearchItem[]): void => {
      if (!isCurrent())
        return
      waiting = null
      answer.value = { query, items, isPending: false }
      const count = listed(items).length
      if (count > 0)
        options.onSettle(count)
    }
    void results.then(settle, () => settle(shown))
  }

  watch([options.query, options.source, options.isActive], ([query, , active]) => {
    if (active) {
      run(query)
    }
    else {
      end()
      answer.value = null
    }
  }, { immediate: true })

  onScopeDispose(end)

  const current = computed(() => answer.value?.query === options.query() ? answer.value : null)
  return {
    results: computed(() => current.value == null ? [] : listed(current.value.items)),
    isPending: computed(() => current.value?.isPending === true),
  }
}
