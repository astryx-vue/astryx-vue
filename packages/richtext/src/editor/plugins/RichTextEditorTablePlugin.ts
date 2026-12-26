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
   * 默认为 `true`（打开或粘贴含合并单元格的表格时保留合并状态；设为 `false` 时自动拆分为单格）。
   * @default true
   */
  hasCellMerge?: boolean
}

export const RichTextEditorTablePlugin = defineComponent({
  name: 'AstryxRichTextEditorTablePlugin',
  props: {
    hasCellMerge: {
      type: Boolean,
      default: true,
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
