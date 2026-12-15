import type { InjectionKey } from 'vue'
import { inject, provide } from 'vue'

/**
 * 自定义运算符的编辑器发出 `save` 时通知外面的筛选编辑浮层（上游 CustomEditorSaveContext）。
 * 只有浮层提供：它据此跳过同一次按键里自己的 Enter 保存，筛选条件只保存一次。
 */
const customEditorSaveKey: InjectionKey<() => void> = Symbol('astryx-power-search-custom-editor-save')

export function provideCustomEditorSave(notify: () => void): void {
  provide(customEditorSaveKey, notify)
}

/** 外面提供的通知函数；底部弹层的值那一步没有提供，返回 null。 */
export function injectCustomEditorSave(): (() => void) | null {
  return inject(customEditorSaveKey, null)
}
