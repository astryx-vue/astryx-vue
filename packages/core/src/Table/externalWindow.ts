/**
 * @file externalWindow.ts
 * @input 插件给的外部窗口（`TablePlugin.unstable_externalWindow`）
 * @output 外框、代替滚动区的裁剪视口，以及表格、表头行、数据行和格子要叠加的属性
 * @position 数据表格接外部窗口的内部入口，只给 lab 的 TableInfinity 用
 */

import type { CSSProperties, PropType, VNodeChild } from 'vue'
import type { TableExternalWindow, TablePlugin } from './types.js'
import { defineComponent, h } from 'vue'

/** 第一个给出外部窗口的插件说了算。 */
export function resolveExternalWindow(plugins: readonly TablePlugin[]): TableExternalWindow | undefined {
  for (const plugin of plugins) {
    const window = plugin.unstable_externalWindow?.()
    if (window != null)
      return window
  }
  return undefined
}

/** 有外部窗口时用它的外框包住视口，没有时原样渲染。 */
export const TableExternalFrame = defineComponent({
  name: 'AstryxTableExternalFrame',
  props: {
    external: { type: Object as PropType<TableExternalWindow | undefined>, default: undefined },
  },
  setup(props, { slots }) {
    return (): VNodeChild => {
      const frame = props.external?.frame
      return frame == null ? slots.default?.() : frame(() => slots.default?.())
    }
  },
})

/**
 * 外部窗口的视口：代替 TableScroll，只裁剪、不滚动。和 TableScroll 一样，挂上和卸下时
 * 通过 `viewport` 事件交出元素，插件的 `bindScrollRoot` 照常拿到它。
 */
export const TableExternalViewport = defineComponent({
  name: 'AstryxTableExternalViewport',
  inheritAttrs: false,
  props: {
    external: { type: Object as PropType<TableExternalWindow>, required: true },
  },
  emits: { viewport: (_element: HTMLElement | null) => true },
  setup(props, { attrs, slots, emit }) {
    let current: HTMLElement | null = null
    const bind = (element: unknown): void => {
      const node = element instanceof HTMLElement ? element : null
      if (node === current)
        return
      current = node
      emit('viewport', node)
    }
    return () => h('div', {
      ...props.external.viewport.attrs,
      'ref': bind,
      'class': ['astryx-table-external-viewport', 'astryx-table-scroll-wrapper', attrs.class],
      'style': [attrs.style as CSSProperties | undefined, { overflow: 'clip' }, props.external.viewport.style],
      'data-external-window': '',
    }, slots.default?.())
  },
})
