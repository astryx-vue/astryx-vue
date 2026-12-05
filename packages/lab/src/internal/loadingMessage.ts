/**
 * @file loadingMessage.ts
 * @input 加载文字和 Spinner 尺寸
 * @output loadingMessage：上面一圈不出声的 Spinner、下面一行能读到的加载文字
 * @position lab 内部，自己负责播报加载开始的 Table 数据源共用。不从 lab 入口导出。
 *   圈对辅助技术隐藏，因为调用方自己会播报；文字照常能读到。样式在 styles/table-data-source.css。
 */

import type { SpinnerSize } from '@astryx-vue/core'
import type { VNode } from 'vue'
import { Spinner, Text } from '@astryx-vue/core'
import { h } from 'vue'

export function loadingMessage(label: string, size: SpinnerSize = 'md'): VNode {
  return h('span', { class: 'astryx-table-data-loading' }, [
    h(Spinner, { 'size': size, 'aria-hidden': 'true' }),
    h(Text, { type: 'body', weight: 'bold' }, () => label),
  ])
}
