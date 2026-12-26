/**
 * @file linkShortcuts.ts
 * @input Lexical 编辑器与键盘事件
 * @output 导出 isPrimaryModifier、isInsertLink、isAltF10、isComposingKey、registerAltF10Entry
 * @position @astryx-vue/richtext 内部工具，供 RichTextEditorToolbar、LinkPopoverPlugin 与 SelectionToolbar 复用
 */

import type { LexicalEditor } from 'lexical'
import {
  COMMAND_PRIORITY_HIGH,
  IS_APPLE,
  isExactShortcutMatch,
  KEY_DOWN_COMMAND,
} from 'lexical'

const CONTROL_OR_META = { ctrlKey: !IS_APPLE, metaKey: IS_APPLE }

/** 判断是否按下了当前平台的主修饰键（Apple 为 Cmd，其余平台为 Ctrl）。 */
export function isPrimaryModifier(event: { metaKey: boolean, ctrlKey: boolean }): boolean {
  return IS_APPLE ? event.metaKey : event.ctrlKey
}

/** 判断是否为 Cmd/Ctrl+K（不带 Shift/Alt 等额外修饰键）。 */
export function isInsertLink(event: KeyboardEvent): boolean {
  return isExactShortcutMatch(event, 'k', CONTROL_OR_META)
}

/** 判断是否为 Alt+F10（Mac 上为 Option+F10），不带其他修饰键。 */
export function isAltF10(event: KeyboardEvent): boolean {
  return (
    event.key === 'F10'
    && event.altKey
    && !event.ctrlKey
    && !event.metaKey
    && !event.shiftKey
  )
}

/** 判断按键事件是否处于输入法拼字组合中。 */
export function isComposingKey(event: KeyboardEvent): boolean {
  return event.isComposing || event.keyCode === 229 || event.key === 'Process'
}

/**
 * 在编辑区内注册 Alt+F10 快捷键：执行 `onEnter`，把焦点移动到 `firstControl()` 返回的控件并请求显示焦点环。
 * 如果没有可聚焦控件，则不拦截该按键。
 */
export function registerAltF10Entry(
  editor: LexicalEditor,
  firstControl: () => HTMLElement | null,
  onEnter?: () => void,
): () => void {
  return editor.registerCommand(
    KEY_DOWN_COMMAND,
    (event) => {
      if (!isAltF10(event))
        return false
      const control = firstControl()
      if (control == null)
        return false
      onEnter?.()
      event.preventDefault()
      // 携带 Alt 的快捷键在 Chromium 下不会被启发式判为键盘导航，显式请求焦点环。
      control.focus({ focusVisible: true } as FocusOptions)
      return true
    },
    COMMAND_PRIORITY_HIGH,
  )
}
