import { isDevBuild } from '../composables/internal/devBuild.js'
import { createDevWarnings } from '../composables/internal/devWarnings.js'
import { INTERACTIVE_SELECTORS } from '../composables/useClickableContainer.js'

/** 标题里嵌着的控件：core 认定的可交互元素，或者进 Tab 顺序的元素。 */
const HEADER_CONTROL_SELECTOR = `${INTERACTIVE_SELECTORS},[tabindex]:not([tabindex="-1"])`

/**
 * 可排序列的整个标题包在排序按钮里，标题里自带的控件就嵌在按钮里，读屏和别的辅助技术操作不到
 * （WCAG 4.1.2）。Table 还没有排序按钮以外放表头控件的位置，所以开发构建里每列警告一次。
 * 返回给排序标题用的 ref 回调。
 */
export function createSortHeaderControlCheck(): (label: unknown, columnKey: string) => void {
  const warn = createDevWarnings()
  return (label, columnKey) => {
    if (!isDevBuild() || !(label instanceof Element) || label.querySelector(HEADER_CONTROL_SELECTOR) == null)
      return
    warn(
      'useTableSortable',
      `the header of sortable column "${columnKey}" holds its own control. `
      + 'Its control nests in the Sort button, which assistive technology cannot operate; '
      + 'this column cannot hold a header control while it is sortable.',
      columnKey,
    )
  }
}
