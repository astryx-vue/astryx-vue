/**
 * @file RichTextEditorTablePlugin.ts
 * @input `hasCellMerge` 选项与宿主编辑器的 Lexical 上下文
 * @output 公开导出的 `RichTextEditorTablePlugin` 组件，挂载 Lexical 表格行为
 * @position @astryx-vue/richtext 公开组件，也可作为 `plugins.table` 的替换项
 */

import {
  $isScrollableTablesActive,
  registerTableCellUnmergeTransform,
  registerTablePlugin,
  registerTableSelectionObserver,
  setScrollableTablesActive,
} from '@lexical/table'
import { mergeRegister } from '@lexical/utils'
import { defineComponent, onBeforeUnmount, watch } from 'vue'
import { useLexicalEditor } from '../context.js'

export interface RichTextEditorTablePluginProps {
  /**
   * 是否允许合并单元格（`colspan` / `rowspan`）。
   * 默认为 `false`（GFM 表格不支持合并单元格）。
   * @default false
   */
  hasCellMerge?: boolean
}

export const RichTextEditorTablePlugin = defineComponent({
  name: 'AstryxRichTextEditorTablePlugin',
  props: {
    hasCellMerge: {
      type: Boolean,
      default: false,
    },
  },
  setup(props) {
    const editor = useLexicalEditor()
    let stop: (() => void) | undefined

    function install(hasCellMerge: boolean): void {
      stop?.()
      if (!$isScrollableTablesActive(editor))
        setScrollableTablesActive(editor, true)
      const cleanups: Array<() => void> = [
        registerTablePlugin(editor),
      ]
      let stopObserver: (() => void) | undefined
      cleanups.push(
        editor.registerRootListener((rootElement) => {
          stopObserver?.()
          stopObserver = rootElement != null ? registerTableSelectionObserver(editor, false) : undefined
        }),
        () => {
          stopObserver?.()
          stopObserver = undefined
        },
      )
      if (!hasCellMerge)
        cleanups.push(registerTableCellUnmergeTransform(editor))
      stop = mergeRegister(...cleanups)
    }

    watch(() => props.hasCellMerge, install, { immediate: true })
    onBeforeUnmount(() => {
      stop?.()
      stop = undefined
    })

    return () => null
  },
})
