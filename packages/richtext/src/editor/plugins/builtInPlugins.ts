/**
 * @file builtInPlugins.ts
 * @input RichTextEditor 的内置插件挂载槽
 * @output 对应 `history`、`list`、`link`、`markdownShortcuts`、`tabIndentation` 的无渲染 Vue 插件组件
 * @position @astryx-vue/richtext 内部工具，配合 `plugins` 命名对象实现内置插件按需替换或关闭
 */

import type { Transformer } from '@lexical/markdown'
import type { PropType } from 'vue'
import { namedSignals, registerTabIndentation } from '@lexical/extension'
import { createEmptyHistoryState, registerHistory } from '@lexical/history'
import { registerLink } from '@lexical/link'
import { registerCheckList, registerList } from '@lexical/list'
import { registerMarkdownShortcuts } from '@lexical/markdown'
import { mergeRegister } from '@lexical/utils'
import { CAN_REDO_COMMAND, CAN_UNDO_COMMAND } from 'lexical'
import { defineComponent, onBeforeUnmount, watch } from 'vue'
import { useLexicalEditor } from '../context.js'
import { registerListItemShortcuts } from './listItemShortcuts.js'

const HISTORY_DELAY_MS = 300

export const BuiltInHistoryPlugin = defineComponent({
  name: 'AstryxRichTextBuiltInHistoryPlugin',
  setup() {
    const editor = useLexicalEditor()
    const stop = registerHistory(editor, createEmptyHistoryState(), HISTORY_DELAY_MS)
    onBeforeUnmount(() => {
      stop()
      editor.dispatchCommand(CAN_UNDO_COMMAND, false)
      editor.dispatchCommand(CAN_REDO_COMMAND, false)
    })
    return () => null
  },
})

export const BuiltInListPlugin = defineComponent({
  name: 'AstryxRichTextBuiltInListPlugin',
  setup() {
    const editor = useLexicalEditor()
    const stop = mergeRegister(
      registerList(editor),
      registerCheckList(editor),
    )
    onBeforeUnmount(stop)
    return () => null
  },
})

export const BuiltInLinkPlugin = defineComponent({
  name: 'AstryxRichTextBuiltInLinkPlugin',
  setup() {
    const editor = useLexicalEditor()
    const stop = registerLink(editor, namedSignals({
      attributes: undefined,
      validateUrl: undefined,
    }))
    onBeforeUnmount(stop)
    return () => null
  },
})

export const BuiltInTabIndentationPlugin = defineComponent({
  name: 'AstryxRichTextBuiltInTabIndentationPlugin',
  setup() {
    const editor = useLexicalEditor()
    const stop = registerTabIndentation(editor)
    onBeforeUnmount(stop)
    return () => null
  },
})

export const BuiltInMarkdownShortcutsPlugin = defineComponent({
  name: 'AstryxRichTextBuiltInMarkdownShortcutsPlugin',
  props: {
    transformers: {
      type: Array as PropType<ReadonlyArray<Transformer>>,
      required: true,
    },
  },
  setup(props) {
    const editor = useLexicalEditor()
    let stop: (() => void) | undefined
    watch(
      () => props.transformers,
      (transformers) => {
        stop?.()
        stop = mergeRegister(
          registerMarkdownShortcuts(editor, [...transformers]),
          registerListItemShortcuts(editor, transformers),
        )
      },
      { immediate: true },
    )
    onBeforeUnmount(() => {
      stop?.()
      stop = undefined
    })
    return () => null
  },
})
