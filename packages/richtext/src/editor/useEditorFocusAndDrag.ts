/**
 * @file useEditorFocusAndDrag.ts
 * @input Lexical 编辑器
 * @output 导出 useEditorFocusAndDrag 与 EditorFocusAndDrag
 * @position @astryx-vue/richtext 内部 composable，供 LinkPopoverPlugin 与 SelectionToolbar 共享
 */

import type { LexicalEditor } from 'lexical'
import type { Ref, ShallowRef } from 'vue'
import { onBeforeUnmount, shallowRef, watch } from 'vue'

export interface EditorFocusAndDrag {
  /** 焦点是否在编辑区、其周边定位框（`root.parentElement`）或关联浮层内。 */
  readonly isFocusWithin: ShallowRef<boolean>
  /** 主按键是否在编辑区内按下且尚未抬起。 */
  readonly isDragging: ShallowRef<boolean>
  /**
   * 焦点每次进入编辑器框时生成新对象，离开时为 `null`。
   * 用于识别「同一段聚焦停留」，焦点离开再回来后也会换新对象。
   */
  readonly focusEntry: ShallowRef<object | null>
}

/**
 * 追踪焦点是否在编辑器框（及可选的关联浮层 `surfaceRef`）内、主指针是否在编辑区内拖拽，
 * 以及当前聚焦停留令牌。
 */
export function useEditorFocusAndDrag(
  editor: LexicalEditor,
  surfaceRef?: Ref<HTMLElement | null>,
): EditorFocusAndDrag {
  const isFocusWithin = shallowRef(false)
  const isDragging = shallowRef(false)
  const focusEntry = shallowRef<object | null>(null)
  let currentFrame: HTMLElement | null = null

  function write(nextFocus: boolean, nextDragging: boolean): void {
    if (nextFocus === isFocusWithin.value && nextDragging === isDragging.value)
      return
    isFocusWithin.value = nextFocus
    isDragging.value = nextDragging
    focusEntry.value = !nextFocus ? null : (focusEntry.value ?? {})
  }

  function containsNode(node: EventTarget | null): boolean {
    if (!(node instanceof Node))
      return false
    return (
      (currentFrame?.contains(node) ?? false)
      || (surfaceRef?.value?.contains(node) ?? false)
    )
  }

  const onFocusIn = (): void => write(true, isDragging.value)
  // 使用 relatedTarget 判断焦点去向：切换瞬间 document.activeElement 可能落在 body 上。
  const onFocusOut = (event: FocusEvent): void => {
    write(containsNode(event.relatedTarget), isDragging.value)
  }

  function watchRoot(root: HTMLElement): () => void {
    const frame = root.parentElement ?? root
    currentFrame = frame
    const onPointerDown = (event: PointerEvent): void => {
      if (event.button === 0)
        write(isFocusWithin.value, true)
    }
    const onPointerEnd = (): void => write(isFocusWithin.value, false)

    frame.addEventListener('focusin', onFocusIn)
    frame.addEventListener('focusout', onFocusOut)
    root.addEventListener('pointerdown', onPointerDown)
    const view = root.ownerDocument.defaultView ?? window
    view.addEventListener('pointerup', onPointerEnd)
    view.addEventListener('pointercancel', onPointerEnd)

    // 挂载监听器时焦点可能已在编辑器内。
    const active = frame.ownerDocument.activeElement
    write(containsNode(active), false)

    return () => {
      frame.removeEventListener('focusin', onFocusIn)
      frame.removeEventListener('focusout', onFocusOut)
      root.removeEventListener('pointerdown', onPointerDown)
      view.removeEventListener('pointerup', onPointerEnd)
      view.removeEventListener('pointercancel', onPointerEnd)
      if (currentFrame === frame)
        currentFrame = null
    }
  }

  let unwatchSurface: (() => void) | null = null
  if (surfaceRef != null) {
    watch(surfaceRef, (surface) => {
      unwatchSurface?.()
      unwatchSurface = null
      if (surface == null)
        return
      surface.addEventListener('focusin', onFocusIn)
      surface.addEventListener('focusout', onFocusOut)
      unwatchSurface = () => {
        surface.removeEventListener('focusin', onFocusIn)
        surface.removeEventListener('focusout', onFocusOut)
      }
    }, { immediate: true })
  }

  let unwatch: (() => void) | null = null
  const unregister = editor.registerRootListener((root) => {
    unwatch?.()
    unwatch = root == null ? null : watchRoot(root)
    if (root == null)
      write(false, false)
  })

  onBeforeUnmount(() => {
    unregister()
    unwatch?.()
    unwatch = null
    unwatchSurface?.()
    unwatchSurface = null
  })

  return { isFocusWithin, isDragging, focusEntry }
}
