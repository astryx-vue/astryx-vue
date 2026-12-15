/**
 * @file index.ts
 * @input useTablePrefetch
 * @output useTablePrefetch 和它的类型
 * @position lab 行预取插件的入口，由 packages/lab/src/index.ts 再导出
 */

export type { TablePrefetchRequest, TablePrefetchTrigger } from './prefetchTarget'
export { useTablePrefetch } from './useTablePrefetch'
export type { UseTablePrefetchOptions } from './useTablePrefetch'
