import { watch } from 'vue'

/**
 * F6：跳到通知。这是桌面应用里「在页面各大区域之间切换」的标准键。
 *
 * 只在有提示时才在 document 上挂键盘监听，提示清空或视口卸载时摘掉。提示不是模态的，
 * 这个键只负责把焦点送进去；出去靠 Tab 和 Shift+Tab。`enter` 真的把焦点送进去了，
 * 才拦下浏览器对 F6 的默认处理。
 */
export function useToastHotkey(hasToasts: () => boolean, enter: () => boolean): void {
  function onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'F6' && enter())
      event.preventDefault()
  }

  watch(hasToasts, (active, _previous, onCleanup) => {
    if (!active || typeof document === 'undefined')
      return
    document.addEventListener('keydown', onKeyDown)
    onCleanup(() => document.removeEventListener('keydown', onKeyDown))
  }, { immediate: true })
}
