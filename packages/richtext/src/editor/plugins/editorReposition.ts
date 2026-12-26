/**
 * @file editorReposition.ts
 * @input Lexical 编辑器与测量回调
 * @output 导出 registerEditorReposition 与 EditorReposition
 * @position @astryx-vue/richtext 内部工具。在编辑器更新、根元素尺寸变化、窗口尺寸变化时
 *   每帧最多执行一次测量回调（不监听滚动：锚点标记位于编辑区定位容器内，会随文本一起滚动）。
 */

import type { LexicalEditor } from 'lexical'
import { observeResize } from '@astryx-vue/core'

/** 已注册的重新定位句柄：主动调度一次测量，或解除监听。 */
export interface EditorReposition {
  /** 请求在下一帧执行一次测量。 */
  readonly schedule: () => void
  readonly unregister: () => void
}

/**
 * 在每次布局变化（编辑器更新、根元素缩放、窗口缩放或手动调用 `schedule`）后的下一帧调用 `measure`。
 */
export function registerEditorReposition(
  editor: LexicalEditor,
  measure: () => void,
): EditorReposition {
  let frame = 0
  const hasWindow = typeof window !== 'undefined'
  const run = (): void => {
    frame = 0
    measure()
  }
  const schedule = (): void => {
    if (!hasWindow)
      return
    if (frame === 0)
      frame = window.requestAnimationFrame(run)
  }
  let unobserveRoot: (() => void) | null = null
  const unregisterRoot = editor.registerRootListener((root) => {
    unobserveRoot?.()
    unobserveRoot = root == null ? null : observeResize(root, schedule)
    schedule()
  })
  const unregisterUpdate = editor.registerUpdateListener(schedule)
  if (hasWindow)
    window.addEventListener('resize', schedule)
  schedule()
  return {
    schedule,
    unregister: () => {
      if (hasWindow && frame !== 0)
        window.cancelAnimationFrame(frame)
      frame = 0
      unobserveRoot?.()
      unobserveRoot = null
      unregisterRoot()
      unregisterUpdate()
      if (hasWindow)
        window.removeEventListener('resize', schedule)
    },
  }
}
