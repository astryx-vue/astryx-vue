/**
 * @file index.ts
 * @input useTableServerPagination
 * @output useTableServerPagination 和它的类型
 * @position lab 编号分页数据源的入口，由 packages/lab/src/index.ts 再导出
 */

export type { TableServerPaginationDisplay } from './loadingTablePlugin'
export { useTableServerPagination } from './useTableServerPagination'
export type {
  TableServerPage,
  TableServerPageRequest,
  UseTableServerPaginationConfig,
  UseTableServerPaginationResult,
} from './useTableServerPagination'
