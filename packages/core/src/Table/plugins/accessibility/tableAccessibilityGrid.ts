import type { TableAccessibilityModule, TablePlugin } from '../../types.js'
import { getCurrentInstance, onBeforeUnmount } from 'vue'
import { createGridController } from './gridController.js'
import { cellRingPosition } from './gridDom.js'

function useTableAccessibilityGrid<T extends Record<string, unknown>>(): TablePlugin<T> {
  const controller = createGridController()
  if (getCurrentInstance() != null)
    onBeforeUnmount(() => controller.dispose())

  return {
    rowModel: 'flat',
    tableAttrs: () => controller.tableAttrs(),
    bindScrollRoot: (element) => {
      controller.bindViewport(element)
    },
    cellPatch({ column, columns, kind }) {
      if (kind !== 'body')
        return null
      const columnIndex = columns.indexOf(column)
      if (columnIndex === -1)
        return null
      return {
        attrs: {
          'data-grid-cell': cellRingPosition(columnIndex, columns.length),
        },
      }
    },
    rowPatch(_row, _index, _columnCount, context) {
      if (context.kind !== 'product')
        return null
      return {
        attrs: {
          'tabindex': '-1',
          'data-grid-row': '',
        },
        ref: controller.rowRef(context.key),
        listeners: {
          onKeydown: controller.handleKeyDown,
          onFocus: controller.handleFocus,
        },
      }
    },
  }
}

/**
 * 网格无障碍模块：将平铺数据表格转为支持键盘行聚焦的 ARIA `grid`。
 * 所有数据行共享一个 Tab stop；上下方向键换行，Home/End 跳首末行，PageUp/PageDown
 * 按可见行数翻页；行内结束方向键（LTR 为右，RTL 为左）进入行内控件，起始方向键逐个退回，
 * Escape 直接回到行。`Enter` / `Space` 在行上不阻止默认行为，放行给其他处理器。
 * 搭配 `useTableSelection` 时自动标记 `aria-multiselectable="true"` 与未选中行 `aria-selected="false"`。
 * 缺少唯一 `idKey` 或与树行、分组行、展开行、行虚拟化、自定义 `role` 组合时保持惰性并在开发期告警。
 */
export const tableAccessibilityGrid: TableAccessibilityModule = Object.freeze({
  mode: 'grid',
  plugin: useTableAccessibilityGrid,
})
