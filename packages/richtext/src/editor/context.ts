import type { LexicalEditor } from 'lexical'
import type { ComputedRef, InjectionKey } from 'vue'
import { computed, inject } from 'vue'

/** 编辑器根组件把 Lexical 编辑器挂在这个键上，工具栏和插件组件从它取。 */
export const editorKey: InjectionKey<LexicalEditor | (() => LexicalEditor | null)> = Symbol('astryx-richtext-editor')

/** 内置链接插件是否启用的上下文键；通过 `plugins={{ link: h(Fragment) }}` 关闭时为 false。 */
export const linkPluginOnKey: InjectionKey<ComputedRef<boolean>> = Symbol('astryx-richtext-link-plugin-on')

/** 读当前的 Lexical 编辑器。只能在 `<RichTextEditor>` 或 `<RichTextView>` 里面用。 */
export function useLexicalEditor(): LexicalEditor {
  const provided = inject(editorKey, null)
  // 编辑器根组件提供的是编辑器本身；只读视图提供的是一个 getter（出错再恢复时编辑器会换）。
  const editor = typeof provided === 'function' ? provided() : provided
  if (editor === null)
    throw new Error('useLexicalEditor() 必须在 <RichTextEditor> 或 <RichTextView> 里调用，并且编辑器已经建好')
  return editor
}

/** 读取编辑器的内置 link 插件是否启用，未注入时默认开启。 */
export function useLinkPluginOn(): ComputedRef<boolean> {
  return inject(linkPluginOnKey, computed(() => true))
}
