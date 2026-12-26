import type { CSSProperties, VNode, VNodeChild } from 'vue'
import type { SectionVariant } from '../Section/types.js'
import type { ToolbarSize } from '../Toolbar/types.js'
import type { TableSelectionState } from './plugins/selection.js'

export type TableDensity = 'compact' | 'balanced' | 'spacious'
export type TableDividers = 'rows' | 'columns' | 'grid' | 'none'
export type TableTextOverflow = 'wrap' | 'truncate'
export type TableVerticalAlign = 'top' | 'middle' | 'bottom'
export type TableColumnAlign = 'start' | 'center' | 'end'
export type TableSortDirection = 'ascending' | 'descending'

export interface ProportionalWidth {
  type: 'proportional'
  value: number
  minWidth?: number
}

export interface PixelWidth {
  type: 'pixel'
  value: number
}

export type ColumnWidth = ProportionalWidth | PixelWidth

export interface TableSortEntry<TSortKey extends string = string> {
  sortKey: TSortKey
  direction: TableSortDirection
}

export type TableSortState<TSortKey extends string = string> = TableSortEntry<TSortKey>[]

export type TableColumnHeader = string | (() => VNodeChild)

/** 调用方放到某一列排序按钮上的 `data-*` 属性。 */
export interface TableSortButtonDataAttributes {
  [key: `data-${string}`]: string | undefined
}

export interface TableSortableColumnConfig<T extends Record<string, unknown> = Record<string, unknown>> {
  /** 缺省用列的 `key`。 */
  sortKey?: string
  compare?: (a: T, b: T) => number
  /**
   * 这一列排序按钮的 `data-*` 属性，例如 `data-testid`。按钮自己的名称、
   * 按压处理、主题属性和 `data-astryx-*` 保留属性不会被覆盖。
   */
  buttonDataAttributes?: TableSortButtonDataAttributes
}

export interface TableColumn<T extends Record<string, unknown> = Record<string, unknown>> {
  key: string
  /**
   * 列头内容。字符串直接显示；函数返回的 VNode 用函数式组件渲染（对应原版收
   * ReactNode）。可访问名称等需要纯文本的地方，函数形式回退到 `key`。
   */
  header?: TableColumnHeader
  width?: ColumnWidth
  align?: TableColumnAlign
  verticalAlign?: TableVerticalAlign
  sortable?: boolean | TableSortableColumnConfig<T>
  /** Field key used by the filtering plugin. */
  filter?: string
  /** 表头只留给读屏，视觉上留空。 */
  headerHidden?: boolean
  /** 为 false 时，列宽拖动不给这一列画把手。 */
  resizable?: boolean
  /**
   * 自定义单元格内容。状态列用 StatusDot 配一段 Text；实心 Badge 只留给少数需要处理的状态，
   * 不要每一行都放一个。不写时单元格显示 `row[key]` 的纯文字。
   */
  renderCell?: (item: T, index: number) => VNodeChild
}

/**
 * 过滤控件的输入类型。
 * - `string`：文本，匹配子串。
 * - `enum`：单选，命中其中一个选项。
 * - `multi-select`：多选，命中其中任意一个选项。
 * - `number`：数字，数值相等才算命中。
 * - `date`：日期，单元格日期晚于选中日期才算命中。
 */
export type TableFilterFieldType = 'string' | 'enum' | 'multi-select' | 'number' | 'date'

export interface TableFilterField {
  key: string
  label: string
  type: TableFilterFieldType
  /** `enum` 和 `multi-select` 的选项。 */
  options?: readonly { value: string, label: string }[]
  /** `number` 字段允许的最小值。 */
  min?: number
  /** `number` 字段允许的最大值。 */
  max?: number
  /** `number` 字段的步进。`isIntegerOnly` 为真时默认 1。 */
  step?: number
  /** `number` 字段只接受整数。 */
  isIntegerOnly?: boolean
}

/** 过滤值。`number` 字段存数字，`multi-select` 存字符串数组，其余存字符串。 */
export type TableFilterValue = string | number | string[]
export type TableFilterState = Record<string, TableFilterValue>

/** 按批加载的状态：还有没有下一批、现在是否正在加载。 */
export interface TableLoadingState {
  hasMore: boolean
  isLoading: boolean
}

export interface TableSortContribution {
  direction: TableSortDirection | null
  rank: number | null
  /**
   * 表头按钮的描述，多列排序时说明这一列排第几（例如「Priority 2 of 3」），否则为 `null`。
   * 按钮的名字就是列标题，方向由表头的 `aria-sort` 表达。
   */
  description: string | null
  /** 下一次按排序按钮会做什么（例如「Sort descending」），挂在按钮描述的最前面。 */
  nextAction?: string
  /** 按排序按钮、点标签或触屏点表头格其他位置时调用。 */
  onClick: (event: MouseEvent) => void
}

/** 过滤控件的摆放方式。`inline-compact` 和 `inline` 同位置，但控件更紧凑。 */
export type TableFilterVariant = 'inline' | 'inline-compact' | 'popover'

export interface TableFilterContribution {
  variant: TableFilterVariant
  field: TableFilterField
  /** 所在列的标题文字；用来拼「筛选 xxx」这类无障碍名称，缺省时用字段名。 */
  header?: string
  value: TableFilterValue | null
  onChange: (value: TableFilterValue | null) => void
}

export interface TableSelectionContribution<T> {
  isAllSelected: () => boolean
  isIndeterminate: () => boolean
  isSelected: (row: T) => boolean
  isSelectable?: (row: T) => boolean
  /** 为 false 时这一行的复选框渲染成禁用状态。 */
  isEnabled?: (row: T) => boolean
  selectAll: (selected: boolean) => void
  selectRow: (row: T, selected: boolean) => void
  rowLabel?: (row: T) => string
  hasRowHighlight?: boolean
}

export interface TableRowMenuItem {
  id: string
  label: string
  icon?: string
  onSelect: () => void
}

export interface TableGroupPatch {
  groupKey: string
  count: number
  collapsed: boolean
  onToggle: () => void
  render?: () => VNodeChild
}

export interface TablePanelPatch {
  variant: 'muted' | 'transparent'
  render: () => VNodeChild
}

/**
 * 直接挂在 `<tr>` 上的事件，用来把整行当成一个悬停或聚焦的靶子（例如整行弹详情卡片）。
 * 多个插件给同一个事件时都会调用。
 */
export interface TableRowListeners {
  /** 指针进入这一行。 */
  onMouseenter?: (event: MouseEvent) => void
  /** 指针离开这一行。 */
  onMouseleave?: (event: MouseEvent) => void
  /** 行内元素获得焦点。焦点事件冒泡，所以绑在行上也能收到。 */
  onFocus?: (event: FocusEvent) => void
  /** 行内元素失去焦点。 */
  onBlur?: (event: FocusEvent) => void
  /** 行或行内控件按下键盘。 */
  onKeydown?: (event: KeyboardEvent) => void
}

/** 一行数据在表格里的身份，表格交给 `rowPatch`。 */
export interface TableRowContext {
  /** 行的键：`idKey` 的值；行没有这个字段时是它在 `data` 里的序号。 */
  key: string
  /**
   * 平铺数据里的一行是 `product`。插件合起来是别的行结构（分组、树、展开面板等，见 `TableRowModel`）时
   * 是 `unknown`：表格分不清数据行和插件加的行。
   */
  kind: 'product' | 'unknown'
}

export interface TableRowPatch {
  attrs?: Record<string, string | undefined>
  class?: string
  onClick?: (event: MouseEvent) => void
  /** 行元素挂上、卸下时回调（卸下时传入 `null`），用来把 `<tr>` 本身交给 `useHoverCard` 这类工具。 */
  ref?: (element: HTMLTableRowElement | null) => void
  /** 挂在 `<tr>` 上的事件。 */
  listeners?: TableRowListeners
  suppressSelection?: boolean
  skipRowIndex?: boolean
  group?: TableGroupPatch
  panel?: TablePanelPatch
  menu?: readonly TableRowMenuItem[]
}

export interface TableCellPatch {
  class?: string
  style?: CSSProperties
  attrs?: Record<string, string | undefined>
}

export interface TableCellPatchInput<T extends Record<string, unknown>> {
  column: TableColumn<T>
  columns: readonly TableColumn<T>[]
  row: T | null
  kind: 'header' | 'body'
}

export interface TableHeaderPatch {
  before?: () => VNodeChild
}

/**
 * 一列参与拖动改宽的方式。`Table` 用它画把手的无障碍属性，并在拖动时算出每一列的新宽度。
 */
export interface TableColumnResizeContribution {
  /** 当前生效的像素宽度。没被拖过时是 `undefined`，按 DOM 实际宽度算。 */
  currentWidth?: number
  /** 这一列能拖到的最窄像素。 */
  minWidth: number
  /** 这一列能拖到的最宽像素。 */
  maxWidth: number
  /** 拖动时把宽度让给这一列的相邻列 key；`null` 表示这一列自己伸缩。 */
  neighborKey: string | null
  /** 是否画把手。最后一列按比例伸缩时不画。 */
  hasHandle: boolean
}

/**
 * 插件改变行结构的方式。`flat` 表示每条数据仍然正好一行；树、分组、展开面板会多出或藏起行。
 * 给了 `rowPatch` 或单元格补丁的插件不声明 `flat` 时按 `custom` 算，行窗口化退回全部渲染。
 */
export type TableRowModel = 'flat' | 'tree' | 'grouped' | 'detail' | 'custom'

/** 表格无障碍模式。未激活模块时为 `'default'`（原生表格）。 */
export type TableAccessibilityMode = 'default' | 'grid' | 'treeGrid'

/**
 * 单个表格无障碍模式模块：由 `Table` 按结构接受的纯对象。
 * `plugin` 为该模式的运行时函数，在 `Table` 初始化时调用并返回插件补丁。
 */
export interface TableAccessibilityModule {
  readonly mode: 'grid' | 'treeGrid'
  readonly plugin: <T extends Record<string, unknown>>() => TablePlugin<T>
}

/** 插件向 `Table` 无障碍插槽提供的信息。 */
export interface TablePluginAccessibility {
  /** 未传 `accessibility` prop 时生效的默认模块。 */
  readonly defaultModule?: TableAccessibilityModule
  /** 该插件的行是否允许多选。 */
  readonly multiselectable?: boolean
}

/** 窗口化插件交给表格的几何意图，数据、列和渲染仍由表格负责。 */
export interface TableVirtualizationContribution {
  /** 行窗口化：行高和首帧视口高度，CSS 像素。 */
  rows?: () => { rowHeight: number, initialViewportHeight: number }
  /** 列窗口化：首帧视口宽度，CSS 像素。 */
  columns?: () => { initialViewportWidth: number }
}

/**
 * 内部扩展点，只给 @astryx-vue/lab 的 TableInfinity 用：表格只渲染调用方给的那一段行和列，
 * 自己不滚动，位置、平移和滚动条都归外部的窗口。不写文档，不在兼容承诺里。
 */
export interface TableExternalWindow {
  /** 窗口里第 `position` 列（从 0 计）格子的 `aria-colindex`，返回 `undefined` 时不写。 */
  ariaColIndex: (position: number) => number | undefined
  /** 写在 `<table>` 上的属性和样式，例如 `aria-colcount`、挂载列的总宽。 */
  table?: { attrs?: Record<string, string | number | undefined>, style?: CSSProperties }
  /** 写在表头行上的属性和样式。 */
  headerRow?: { attrs?: Record<string, string | number | undefined>, style?: CSSProperties }
  /** 窗口里第 `index` 行（从 0 计）的行内样式。 */
  rowStyle?: (index: number) => CSSProperties | undefined
  /** 代替默认滚动区的视口：裁掉窗口外的部分，不滚动。 */
  viewport: { attrs?: Record<string, string | number | undefined>, style?: CSSProperties }
  /** 包住视口的外框，参数渲染视口本身。 */
  frame?: (viewport: () => VNodeChild) => VNodeChild
}

export interface TablePlugin<T extends Record<string, unknown> = Record<string, unknown>> {
  /** 见 `TableRowModel`。 */
  rowModel?: TableRowModel
  /** 插件向无障碍插槽提供的默认模块与多选能力声明。 */
  readonly accessibility?: TablePluginAccessibility
  /** 行、列窗口化插件用。 */
  virtualization?: TableVirtualizationContribution
  /** 固定在两端的列，列窗口化让它们一直挂着。 */
  pinnedColumns?: () => { startKeys: readonly string[], endKeys: readonly string[] }
  transformColumns?: (columns: TableColumn<T>[]) => TableColumn<T>[]
  sortFor?: (column: TableColumn<T>) => TableSortContribution | null
  filterFor?: (column: TableColumn<T>) => TableFilterContribution | null
  selection?: TableSelectionContribution<T>
  widthFor?: (column: TableColumn<T>) => number | undefined
  /**
   * 一列怎么参与拖动改宽。`columns` 是当前表格里的全部列，用来找相邻列和最后一列。
   * 返回 `null` 的列不参与。
   */
  resizeFor?: (column: TableColumn<T>, columns: readonly TableColumn<T>[]) => TableColumnResizeContribution | null
  /** 一次调整结束时调用（松开指针，或按方向键 / Home / End），带上所有宽度变了的列。 */
  onColumnResizeEnd?: (updates: Record<string, number>) => void
  /** 渲染在表格上方的内容，分页这类插件用。 */
  above?: () => VNodeChild
  /** 按批加载的插件报告加载状态；有插件在加载时，表格不显示默认的空状态。 */
  loadingState?: () => TableLoadingState
  below?: () => VNodeChild
  /** 改一行的属性、点击、分组头或展开面板。多个插件的结果会合并。`context` 带着行的键和行结构。 */
  rowPatch?: (row: T, index: number, columnCount: number, context: TableRowContext) => TableRowPatch | null
  /** 改表头或单元格的定位与类名。选择列的 key 是 `__select`。 */
  cellPatch?: (input: TableCellPatchInput<T>) => TableCellPatch | null
  /** 在列表头文字前面加控件，例如树的全部展开。 */
  headerPatch?: (column: TableColumn<T>) => TableHeaderPatch | null
  /** 表格滚动容器挂上或卸下时调用，用来画固定列的滚动阴影。 */
  bindScrollRoot?: (element: HTMLElement | null) => void
  /** 向 `<table>` 元素叠加的无障碍或结构属性（例如 `role="grid"`）。 */
  tableAttrs?: () => Record<string, string | undefined>
  /** 内部扩展点，见 `TableExternalWindow`。 */
  unstable_externalWindow?: () => TableExternalWindow
}

export interface TableProps<T extends Record<string, unknown> = Record<string, unknown>> {
  data?: readonly T[]
  columns?: readonly TableColumn<T>[]
  idKey?: string | ((item: T) => string)
  /**
   * 窗口里第一行数据的行号，从 1 计。
   * 和 `rowCount` 任一设置后，数据行带 `aria-rowindex`。分组头和展开面板不计。
   */
  rowIndexStart?: number
  /**
   * 完整结果集的行数，含当前窗口以外的行。
   * 设置后表格带 `aria-rowcount`。只设置了 `rowIndexStart` 时，行数为未知（-1）。
   */
  rowCount?: number
  density?: TableDensity
  dividers?: TableDividers
  isStriped?: boolean
  hasHover?: boolean
  verticalAlign?: TableVerticalAlign
  /**
   * 单元格放不下时的处理。不传时按 `wrap`；用了行或列窗口化插件时按 `truncate`，行高保持一致。
   */
  textOverflow?: TableTextOverflow
  plugins?: Record<string, TablePlugin<T> | undefined>
  /**
   * 无障碍模式模块，决定表格暴露的 ARIA 模式。
   * 传 `null` 强制保持原生表格并忽略插件默认模块；不传时采用插件默认模块，否则原生表格。
   */
  accessibility?: TableAccessibilityModule | null
  label?: string
}

export interface TableSlots {
  default?: () => VNode[]
  empty?: () => VNode[]
}

export interface TableSectionProps {
  children?: never
}

export interface TableRowProps {
  isHeaderRow?: boolean
}

export interface TableCellProps {
  align?: TableColumnAlign
  colSpan?: number
  rowSpan?: number
  headers?: string
}

export interface TableSelectionToolbarProps {
  /**
   * 选中的行数。`selection` 没给时用它。
   * @default 0
   */
  count?: number
  /**
   * `useTableSelectionState` 返回的 `selectionState`。给了就代替 `count`，
   * 并且一个都没选中时整条不渲染。
   */
  selection?: TableSelectionState
  /**
   * 工具栏的无障碍名称。不传用内置文案。
   */
  label?: string
  /**
   * 清空按钮的文字。不传用内置文案。
   */
  clearLabel?: string
  /**
   * 高度档，同时决定清空按钮的高度。
   * @default 'sm'
   */
  size?: ToolbarSize
  /**
   * 底色。`section` 用表面色，`muted` 用弱化底，`transparent` 不铺底。
   * @default 'muted'
   */
  variant?: SectionVariant
}

export interface TableSelectionToolbarSlots {
  /** 产品自己的操作按钮，排在逻辑起点。 */
  start?: () => VNodeChild
  /** 计数文字的替代渲染，参数里带 `count`。 */
  label?: (props: { count: number }) => VNodeChild
  /** `start` 的旧写法，两者都没给时不用。 */
  default?: () => VNodeChild
}
