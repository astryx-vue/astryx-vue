/**
 * @file useTableTreeDataSource.ts
 * @input 根行和取一行子行的加载函数
 * @output 要显示的行、core 的树形插件，以及在子行加载中或失败的行下面加一行状态的 Table 插件
 * @position lab 的 Table 数据适配器，建在 core 的 useTableTreeState 上
 */

import type { TablePlugin, UseTableTreeStateConfig } from '@astryx-vue/core'
import type { ComputedRef, MaybeRefOrGetter } from 'vue'
import { useTableTreeState } from '@astryx-vue/core'
import { computed, h, nextTick, onScopeDispose, shallowRef, toValue, watch } from 'vue'
import { createKeyedLoads } from '../internal/keyedLoads'
import { ChildrenStatus } from './childrenStatus'
import '../../styles/table-data-source.css'

export interface UseTableTreeDataSourceConfig<T extends Record<string, unknown>> extends Pick<
  UseTableTreeStateConfig<T>,
  'idKey' | 'childrenKey' | 'sortSiblings' | 'indent' | 'treeColumnKey' | 'hasExpandAllControl' | 'hasRowClickExpansion'
> {
  /** 根行。一行可以已经带着子行，放在 `childrenKey` 下。 */
  data: readonly T[]
  /** 还没加载子行的一行要不要显示展开按钮。 */
  isItemExpandable: (item: T) => boolean
  /** 一行展开时取它的子行。行收起、resetKey 变了或调用方卸载时，signal 中止。 */
  loadChildren: (item: T, options: { signal: AbortSignal }) => Promise<T[]>
  /**
   * 这个值变了就忘掉加载好的子行，收起所有行。按 `Object.is` 比较，
   * 所以传字符串或稳定的对象，不要每次都传一个新数组。
   */
  resetKey?: unknown
  /** 显示在加载行里；每次一个看得见的行开始加载时播报。 */
  loadingLabel: string
  /** 显示在错误行里；每次一个看得见的行加载失败时播报。 */
  errorLabel: string
  /** 失败后重新加载子行的按钮名字。 */
  retryLabel: string
}

export interface UseTableTreeDataSourceResult<T extends Record<string, unknown>> {
  /** 要显示的行，交给 Table 的 data。 */
  visibleData: ComputedRef<T[]>
  /** core 的树形插件：缩进、展开按钮和全部展开。 */
  treePlugin: TablePlugin<T>
  /** 放在树形插件后面，画加载行和错误行。 */
  plugin: TablePlugin<T>
}

/**
 * 树形表格的一行展开时加载它的子行。加载时这一行 `aria-busy`，下面跟一行加载提示；
 * 失败时换成错误行和重试按钮。加载好的子行留着，再次展开不再请求。
 *
 * @example
 * ```ts
 * const files = useTableTreeDataSource<FileRow>(() => ({
 *   data: roots.value,
 *   idKey: 'id',
 *   isItemExpandable: file => file.isFolder,
 *   loadChildren: (folder, { signal }) => fetchFolder(folder.id, { signal }),
 *   loadingLabel: 'Loading files',
 *   errorLabel: 'Files did not load',
 *   retryLabel: 'Try again',
 * }))
 * // <Table :data="files.visibleData.value" :columns="columns" id-key="id"
 * //   :plugins="{ tree: files.treePlugin, treeStatus: files.plugin }" />
 * ```
 */
export function useTableTreeDataSource<T extends Record<string, unknown>>(
  config: MaybeRefOrGetter<UseTableTreeDataSourceConfig<T>>,
): UseTableTreeDataSourceResult<T> {
  const loads = shallowRef(createKeyedLoads<T[]>())
  const expandedIds = shallowRef<ReadonlySet<string>>(new Set())
  /** 这一轮开始过加载的 id，重置或卸载时据此中止。 */
  let started = new Set<string>()
  /** 加载中或失败的行的 `<tr>`，重试和空结果时焦点留在里面。 */
  const parentRows = new Map<string, HTMLTableRowElement>()
  /** 空结果会把拿着焦点的展开按钮去掉：记下焦点所在的格子，渲染完再把焦点交给它。 */
  const focusAfterEmpty = new Map<string, { row: HTMLTableRowElement, cellIndex: number }>()

  const childrenKey = (): string => toValue(config).childrenKey ?? 'children'
  function getId(item: T): string {
    const idKey = toValue(config).idKey
    return typeof idKey === 'function' ? String(idKey(item)) : String(item[idKey])
  }
  function childrenOf(item: T): T[] | null {
    const children = item[childrenKey()]
    return Array.isArray(children) ? children as T[] : null
  }

  function releaseAll(): void {
    for (const id of started)
      loads.value.release(id)
  }

  // 换了 resetKey 就从头来：没有加载好的子行，也没有展开的行。
  watch(() => toValue(config).resetKey, () => {
    releaseAll()
    started = new Set()
    loads.value = createKeyedLoads<T[]>()
    expandedIds.value = new Set()
  })
  onScopeDispose(releaseAll)

  function load(id: string, item: T): void {
    started.add(id)
    loads.value.load(id, async (signal) => {
      const children = await toValue(config).loadChildren(item, { signal })
      if (signal.aborted)
        return children
      const row = parentRows.get(id)
      const cell = row?.ownerDocument.activeElement?.closest('td')
      if (children.length === 0 && row != null && cell?.parentElement === row)
        focusAfterEmpty.set(id, { row, cellIndex: cell.cellIndex })
      return children
    })
  }

  // 空结果去掉了拿着焦点的展开按钮时，原来放按钮的格子接过焦点。
  watch(() => loads.value.version.value, async () => {
    if (focusAfterEmpty.size === 0)
      return
    await nextTick()
    focusAfterEmpty.forEach(({ row, cellIndex }, id) => {
      if (loads.value.get(id)?.status !== 'loaded')
        return
      focusAfterEmpty.delete(id)
      const cell = row.isConnected ? row.cells.item(cellIndex) : null
      if (cell == null || row.contains(row.ownerDocument.activeElement))
        return
      if (!cell.hasAttribute('tabindex'))
        cell.tabIndex = -1
      cell.focus()
    })
  })

  const tree = computed(() => {
    const store = loads.value
    const byId = new Map<string, T>()
    // `path` 是当前祖先链上的 id。指回祖先的边不再往下走，core 的树也跳过它。
    const path = new Set<string>()
    const key = childrenKey()
    const attach = (items: readonly T[]): T[] => items.map((item) => {
      const id = getId(item)
      if (path.has(id))
        return item
      const state = store.get(id)
      const children = state?.status === 'loaded' ? state.value : childrenOf(item)
      let row = item
      if (children != null) {
        path.add(id)
        row = { ...item, [key]: attach(children) }
        path.delete(id)
      }
      byId.set(id, row)
      return row
    })
    return { rows: attach(toValue(config).data), byId }
  })

  function onExpandedIdsChange(next: ReadonlySet<string>): void {
    const current = expandedIds.value
    next.forEach((id) => {
      const item = tree.value.byId.get(id)
      if (!current.has(id) && item != null && childrenOf(item) == null)
        load(id, item)
    })
    current.forEach((id) => {
      if (!next.has(id))
        loads.value.release(id)
    })
    expandedIds.value = next
  }

  const state = useTableTreeState<T>(() => {
    const { data: _data, loadChildren: _load, resetKey: _reset, loadingLabel: _l, errorLabel: _e, retryLabel: _r, isItemExpandable, ...options } = toValue(config)
    return {
      ...options,
      data: tree.value.rows,
      expandedIds: expandedIds.value,
      onExpandedIdsChange,
      isItemExpandable(item: T) {
        const children = childrenOf(item)
        return children == null ? isItemExpandable(item) : children.length > 0
      },
    }
  })

  const plugin: TablePlugin<T> = {
    rowModel: 'tree',
    rowPatch(row) {
      const id = getId(row)
      const entry = expandedIds.value.has(id) ? loads.value.get(id) : undefined
      if (entry == null || entry.status === 'loaded')
        return null
      const isLoading = entry.status === 'loading'
      const current = toValue(config)
      return {
        attrs: isLoading ? { 'aria-busy': 'true' } : undefined,
        ref(element) {
          if (element != null)
            parentRows.set(id, element)
          else
            parentRows.delete(id)
        },
        panel: {
          variant: 'transparent',
          render: () => h(ChildrenStatus, {
            isFailed: !isLoading,
            loadingLabel: current.loadingLabel,
            errorLabel: current.errorLabel,
            retryLabel: current.retryLabel,
            parentRow: () => parentRows.get(id) ?? null,
            onRetry: () => load(id, row),
          }),
        },
      }
    },
  }

  return { visibleData: state.visibleData, treePlugin: state.plugin, plugin }
}
