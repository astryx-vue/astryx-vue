// 只给 @astryx-vue/lab 的 TableInfinity 用的内部入口：不写进文档，不在兼容承诺里，跟着 core 的版本走（unstable_ 开头的几个）。
export { calculateListWindow as unstable_calculateListWindow } from '../composables/internal/listWindow/listWindow.js'
export { capitalize, cellText, generateColumns, paginateData, pixel, proportional, resolveColumnFloorWidths, resolveColumnWidths, sortRows } from './columnUtils.js'
export { tableAccessibilityGrid } from './plugins/accessibility/index.js'
export {
  columnResizeDirectionSign,
  columnResizeMinWidth,
  columnResizeStep,
  isProportionalColumnWidth,
  resizeColumnWidths,
  useTableColumnResize,
} from './plugins/columnResize.js'
export type {
  ColumnResizePlan,
  ColumnResizeSnapshot,
  UseTableColumnResizeConfig,
} from './plugins/columnResize.js'
export { useTableColumnSettings, useTableColumnSettingsState } from './plugins/columnSettings.js'
export type {
  ColumnSettingsOption,
  TableColumnSettingsState,
  UseTableColumnSettingsConfig,
} from './plugins/columnSettings.js'
export { applyTableFilters, useTableFiltering, useTableFilterState } from './plugins/filtering.js'
export type {
  TableFilterStateHandle,
  UseTableFilteringConfig,
  UseTableFilterStateOptions,
} from './plugins/filtering.js'
export { buildGroupedRows, isTableGroupHeader, useTableGroupedRows } from './plugins/groupedRows.js'
export type { UseTableGroupedRowsConfig } from './plugins/groupedRows.js'
export { useTableInfiniteScroll } from './plugins/infiniteScroll.js'
export type { UseTableInfiniteScrollConfig } from './plugins/infiniteScroll.js'
export { isInteractiveRowClick } from './plugins/interaction.js'
export { paginateData as paginateTableData, useTablePagination } from './plugins/pagination.js'
export type { TablePaginationVariant, UseTablePaginationConfig } from './plugins/pagination.js'
export { useTableRowExpansion } from './plugins/rowExpansion.js'
export type { UseTableRowExpansionConfig } from './plugins/rowExpansion.js'
export { useTableRowIndex } from './plugins/rowIndex.js'
export type { UseTableRowIndexConfig } from './plugins/rowIndex.js'
export { useTableRowStatus } from './plugins/rowStatus.js'
export type { TableCustomRowStatus, TableRowStatus, TableRowStatusColor, TableRowStatusName, TableSemanticRowStatus, UseTableRowStatusConfig } from './plugins/rowStatus.js'
export { useTableSelection, useTableSelectionState } from './plugins/selection.js'
export type {
  TableSelectedKeysSetter,
  TableSelectionState,
  UseTableSelectionConfig,
  UseTableSelectionStateConfig,
} from './plugins/selection.js'
export { useTableSortable, useTableSortableState } from './plugins/sortable.js'
export type { UseTableSortableConfig } from './plugins/sortable.js'
export { resolveStickySide, stickyOffsets, useTableStickyColumns } from './plugins/stickyColumns.js'
export type { StickySide, UseTableStickyColumnsConfig } from './plugins/stickyColumns.js'
export { flattenTree, useTableTreeData, useTableTreeState } from './plugins/tree.js'
export type { TableTreeRowMeta, UseTableTreeDataConfig, UseTableTreeStateConfig } from './plugins/tree.js'
export { useTableColumnsVirtualization, useTableRowsVirtualization } from './plugins/virtualization.js'
export type { UseTableColumnsVirtualizationConfig, UseTableRowsVirtualizationConfig } from './plugins/virtualization.js'
export { default as Table } from './Table.vue'
export { default as TableBody } from './TableBody.vue'
export { default as TableCell } from './TableCell.vue'
export { default as TableFooter } from './TableFooter.vue'
export { default as TableHeader } from './TableHeader.vue'
export { default as TableHeaderCell } from './TableHeaderCell.vue'
export { default as TableRow } from './TableRow.vue'
export { default as TableSelectionToolbar } from './TableSelectionToolbar.vue'
export type {
  ColumnWidth,
  PixelWidth,
  ProportionalWidth,
  TableAccessibilityMode,
  TableAccessibilityModule,
  TableCellPatch,
  TableCellProps,
  TableColumn,
  TableColumnAlign,
  TableColumnResizeContribution,
  TableDensity,
  TableDividers,
  TableFilterField,
  TableFilterFieldType,
  TableFilterState,
  TableFilterValue,
  TableFilterVariant,
  TableGroupPatch,
  TableHeaderPatch,
  TableLoadingState,
  TablePanelPatch,
  TablePlugin,
  TablePluginAccessibility,
  TableProps,
  TableRowContext,
  TableRowListeners,
  TableRowMenuItem,
  TableRowModel,
  TableRowPatch,
  TableRowProps,
  TableSelectionToolbarProps,
  TableSelectionToolbarSlots,
  TableSortableColumnConfig,
  TableSortButtonDataAttributes,
  TableSortDirection,
  TableSortEntry,
  TableSortState,
  TableTextOverflow,
  TableVerticalAlign,
  TableVirtualizationContribution,
} from './types.js'
export type { TableExternalWindow as unstable_TableExternalWindow } from './types.js'
