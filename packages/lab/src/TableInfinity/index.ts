/**
 * @file index.ts
 * @input useTableInfinityVirtualization、useTableInfinityMeasuredRows
 * @output 两个组合式函数和它们的类型
 * @position lab 两轴无限表格的入口，由 packages/lab/src/index.ts 再导出
 */

export { useTableInfinityMeasuredRows } from './useTableInfinityMeasuredRows'
export type { TableInfinityMeasuredRows, UseTableInfinityMeasuredRowsOptions } from './useTableInfinityMeasuredRows'
export { useTableInfinityVirtualization } from './useTableInfinityVirtualization'
export type {
  TableInfinityItemSize,
  TableInfinityOptions,
  TableInfinityTableProps,
  UseTableInfinityVirtualizationResult,
} from './useTableInfinityVirtualization'
