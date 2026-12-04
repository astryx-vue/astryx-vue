/**
 * @file useTableRowExpansionDataSource.ts
 * @input 取一行详情内容的加载函数
 * @output 给 useTableRowExpansion 的 renderExpanded：行展开时加载内容，显示加载中和失败状态
 * @position lab 的 Table 数据适配器，建在 core 的 useTableRowExpansion 上
 */

import type { MaybeRefOrGetter, PropType, VNodeChild } from 'vue'
import type { KeyedLoads } from '../internal/keyedLoads'
import { Banner, Button } from '@astryx-vue/core'
import { computed, defineComponent, h, onBeforeUnmount, onMounted, shallowRef, toValue, watch } from 'vue'
import { createKeyedLoads } from '../internal/keyedLoads'
import { loadingMessage } from '../internal/loadingMessage'
import { useStatusAnnouncement } from '../internal/statusAnnouncement'
import '../../styles/table-data-source.css'

export interface UseTableRowExpansionDataSourceConfig<T extends Record<string, unknown>, D> {
  /** useTableRowExpansion 给这一行用的键。 */
  getRowKey: (item: T) => string
  /** 取这一行的详情内容。行收起、resetKey 变了或表格卸载时，signal 中止。 */
  loadContent: (item: T, options: { signal: AbortSignal }) => Promise<D>
  /** 在详情面板里渲染加载好的内容。 */
  renderContent: (content: D, item: T) => VNodeChild
  /**
   * 这个值变了就忘掉加载好的内容，打开着的行重新加载。按 `Object.is` 比较，
   * 所以传字符串或稳定的对象，不要每次都传一个新数组。
   */
  resetKey?: unknown
  /** 加载时显示并播报的文字。 */
  loadingLabel: string
  /** 加载失败时显示并播报的文字。 */
  errorLabel: string
  /** 失败后重新加载的按钮名字。 */
  retryLabel: string
}

export interface UseTableRowExpansionDataSourceResult<T extends Record<string, unknown>> {
  /** 交给 useTableRowExpansion 的 renderExpanded。 */
  renderExpanded: (item: T) => VNodeChild
}

type AnyConfig = UseTableRowExpansionDataSourceConfig<Record<string, unknown>, unknown>

const DetailPanel = defineComponent({
  name: 'AstryxTableRowDetailPanel',
  props: {
    loads: { type: Object as PropType<KeyedLoads<unknown>>, required: true },
    rowKey: { type: String, required: true },
    item: { type: Object as PropType<Record<string, unknown>>, required: true },
    config: { type: Function as PropType<() => AnyConfig>, required: true },
  },
  setup(props) {
    const panel = shallowRef<HTMLElement | null>(null)
    // 面板打开之前就失败过的加载会马上重新加载，所以这时显示成加载中。
    const entryAtOpen = props.loads.get(props.rowKey)
    const state = computed(() => {
      const entry = props.loads.get(props.rowKey)
      return entry?.status === 'failed' && entry === entryAtOpen ? undefined : entry
    })
    const isLoading = computed(() => state.value == null || state.value.status === 'loading')
    const isFailed = computed(() => state.value?.status === 'failed')

    function load(): void {
      props.loads.load(props.rowKey, signal => props.config().loadContent(props.item, { signal }))
    }

    // 打开的面板加载一次内容，关上时中止还在跑的加载。
    onMounted(load)
    onBeforeUnmount(() => props.loads.release(props.rowKey))
    watch(() => props.loads, (_, previous) => {
      previous.release(props.rowKey)
      load()
    })

    useStatusAnnouncement(
      () => (isLoading.value ? props.config().loadingLabel : isFailed.value ? props.config().errorLabel : null),
      () => (isFailed.value ? 'assertive' : 'polite'),
    )

    function retry(): void {
      // 重试按钮会卸载，焦点先挪到面板上。
      panel.value?.focus()
      load()
    }

    return () => {
      const config = props.config()
      const current = state.value
      let content: VNodeChild
      if (current?.status === 'loaded') {
        content = config.renderContent(current.value, props.item)
      }
      else if (isFailed.value) {
        content = h(Banner, { status: 'error', title: config.errorLabel }, {
          end: () => [h(Button, { label: config.retryLabel, size: 'sm', onClick: retry })],
        })
      }
      else {
        content = loadingMessage(config.loadingLabel, 'sm')
      }
      return h('div', {
        'ref': panel,
        'tabindex': -1,
        'class': 'astryx-table-row-detail',
        'aria-busy': isLoading.value ? 'true' : undefined,
      }, [content])
    }
  },
})

/**
 * 行的详情面板打开时加载它的内容。加载时面板显示加载提示；失败时显示错误和重试按钮。
 * 加载好的内容一直留到 resetKey 变，所以再次打开的行直接显示，不再请求。
 *
 * @example
 * ```ts
 * const details = useTableRowExpansionDataSource<Order, OrderDetail>({
 *   getRowKey: order => order.id,
 *   loadContent: (order, { signal }) => fetchOrderDetail(order.id, { signal }),
 *   renderContent: detail => h(OrderDetailView, { detail }),
 *   loadingLabel: 'Loading order details',
 *   errorLabel: 'Order details did not load',
 *   retryLabel: 'Try again',
 * })
 * const expansion = useTableRowExpansion<Order>(() => ({
 *   expandedKeys: expandedKeys.value,
 *   onToggle,
 *   getRowKey: order => order.id,
 *   renderExpanded: details.renderExpanded,
 * }))
 * ```
 */
export function useTableRowExpansionDataSource<T extends Record<string, unknown>, D>(
  config: MaybeRefOrGetter<UseTableRowExpansionDataSourceConfig<T, D>>,
): UseTableRowExpansionDataSourceResult<T> {
  // 换了 resetKey 就换一个新仓库，打开着的面板重新加载。
  const loads = shallowRef(createKeyedLoads<D>())
  watch(() => toValue(config).resetKey, () => {
    loads.value = createKeyedLoads<D>()
  })
  const read = (): AnyConfig => toValue(config) as unknown as AnyConfig

  return {
    renderExpanded(item) {
      return h(DetailPanel, {
        loads: loads.value as KeyedLoads<unknown>,
        rowKey: toValue(config).getRowKey(item),
        item,
        config: read,
      })
    },
  }
}
