/**
 * @file listLayoutKey.ts
 * @input 无
 * @output `LIST_LAYOUT`：`animatedLayout` 句柄带着 List 要用的布局动效函数时用的注册键；`ListLayoutCalls`，这些函数的类型
 * @position core 内部的叶子模块。List/listLayoutUpdates.ts 读这个键，useAnimatedLayout 建句柄时写它。
 *   没给句柄的 List 只加载这个文件，不加载 motion/layout 的布局动效模块。
 */
import type { holdLayoutExit, playLayoutChange, reportLayoutChange } from './layout/index.js'
import { sharedKey } from '../utils/sharedRealm'

export const LIST_LAYOUT = sharedKey('animated-layout/list-layout', 1)

/** 句柄带给 List 的布局动效函数。 */
export interface ListLayoutCalls {
  readonly reportLayoutChange: typeof reportLayoutChange
  readonly playLayoutChange: typeof playLayoutChange
  readonly holdLayoutExit: typeof holdLayoutExit
}
