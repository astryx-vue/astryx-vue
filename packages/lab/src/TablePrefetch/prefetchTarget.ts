/**
 * @file prefetchTarget.ts
 * @input 事件落在表格里的元素、登记过的行
 * @output 事件对应的行或单元格（预取目标），以及判断“省流量”和触屏抬起位置的小工具
 * @position useTablePrefetch 的纯 DOM 部分，不碰 Vue 响应式
 */

/** 什么表现出了打开的意图：停住的指针、停住的焦点，或者按下。 */
export type TablePrefetchTrigger = 'hover' | 'focus' | 'press'

/** 一次“想打开这一行（或这一格）”的报告。 */
export interface TablePrefetchRequest<T> {
  /** 这一行的数据。 */
  readonly item: T
  /** 这一行的键：Table `idKey` 的值，行没有这个字段时是它在 `data` 里的序号。 */
  readonly rowKey: string
  /** 单元格所在列的 key。`scope` 是 `'cell'` 时才有。 */
  readonly columnKey?: string
  /** 什么表现出了意图。 */
  readonly trigger: TablePrefetchTrigger
}

/** Table 渲染一行时登记的数据。 */
export interface PrefetchRow<T> {
  readonly item: T
  readonly rowKey: string
}

/** 事件落到的预取目标。`id` 区分行和格子，`unit` 是“报告过”记录里的单位（行是空串，格子是列 key）。 */
export interface PrefetchTarget<T> {
  readonly id: string
  readonly item: T
  readonly unit: string
  readonly row: Element
  readonly request: Omit<TablePrefetchRequest<T>, 'trigger'>
}

function isElement(value: unknown): value is Element {
  return typeof value === 'object' && value !== null && (value as Node).nodeType === 1
}

/**
 * 从事件目标往上找到登记过的行，找到表格的滚动区为止。按格子报告时还要找到行的直接子格子，
 * 列 key 读格子上的 `data-column`；行本身、窗口化的占位格子没有列 key，不报告。
 */
export function resolvePrefetchTarget<T>(
  node: EventTarget | null,
  root: Element,
  rows: WeakMap<Element, PrefetchRow<T>>,
  scope: 'row' | 'cell',
): PrefetchTarget<T> | null {
  let child: Element | null = null
  let element = isElement(node) ? node : null
  while (element != null && element !== root) {
    const entry = rows.get(element)
    if (entry != null) {
      const columnKey = scope === 'cell' && child != null ? child.getAttribute('data-column') ?? undefined : undefined
      if (scope === 'cell' && columnKey == null)
        return null
      const rowId = `row:${entry.rowKey}`
      return {
        id: columnKey == null ? rowId : `${rowId}\u0000${columnKey}`,
        item: entry.item,
        unit: columnKey ?? '',
        row: element,
        request: columnKey == null
          ? { item: entry.item, rowKey: entry.rowKey }
          : { item: entry.item, rowKey: entry.rowKey, columnKey },
      }
    }
    child = element
    element = element.parentElement
  }
  return null
}

/** 用户要求省流量（Save-Data 或 `prefers-reduced-data`）时只有按下才报告。 */
export function prefersReducedData(element: Element): boolean {
  const view = element.ownerDocument.defaultView
  if (view == null)
    return false
  const connection = (view.navigator as Navigator & { connection?: { saveData?: boolean } }).connection
  if (connection?.saveData === true)
    return true
  return view.matchMedia?.('(prefers-reduced-data: reduce)').matches === true
}

/**
 * 在表格自己所在的树里做命中测试：表格在 shadow root 里时，document 只会答出宿主元素。
 * 浏览器不支持命中测试时返回 null。
 */
export function elementAtPoint(root: Element, x: number, y: number): Element | null | undefined {
  const tree = root.getRootNode()
  if (tree !== root.ownerDocument && typeof (tree as ShadowRoot).elementFromPoint === 'function')
    return (tree as ShadowRoot).elementFromPoint(x, y)
  const doc = root.ownerDocument
  return typeof doc.elementFromPoint === 'function' ? doc.elementFromPoint(x, y) : undefined
}
