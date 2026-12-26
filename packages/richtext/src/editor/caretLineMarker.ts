/**
 * @file caretLineMarker.ts
 * @input Lexical 编辑器、测量回调、浮层锚点 setter 与可选的重新定位通知
 * @output 导出 MarkerBox、placeMarker 与 useCaretLineMarker
 * @position @astryx-vue/richtext 内部工具。在编辑区定位容器内放置 1px 不可见锚点 span，
 *   并在表格横滚容器等场景下直接将锚点切换到目标 HTMLElement。
 */

import type { LexicalEditor } from 'lexical'
import type { CSSProperties } from 'vue'
import { onBeforeUnmount, shallowRef, watch } from 'vue'
import { registerEditorReposition } from './plugins/editorReposition.js'

/** 视口坐标系中的行框位置，用于放置 1px 锚点。 */
export interface MarkerBox {
  readonly top: number
  readonly bottom: number
  /** 锚点的水平位置：行起始边或光标位置。 */
  readonly left: number
}

/** 1px 宽的不可见定位锚点样式：WebKit 会将 0 宽锚点视为被裁切。 */
export const CARET_LINE_MARKER_STYLE: CSSProperties = {
  position: 'absolute',
  width: '1px',
  pointerEvents: 'none',
}

/** 将锚点元素写入其定位父容器内的指定视口行框位置。 */
export function placeMarker(marker: HTMLElement, box: MarkerBox): void {
  const container = marker.parentElement
  if (container == null)
    return
  const frame = container.getBoundingClientRect()
  const originTop = frame.top + container.clientTop - container.scrollTop
  const originLeft = frame.left + container.clientLeft - container.scrollLeft
  marker.style.top = `${box.top - originTop}px`
  marker.style.left = `${box.left - originLeft}px`
  marker.style.height = `${Math.max(box.bottom - box.top, 1)}px`
}

/**
 * 绑定 1px 锚点元素：挂载时立刻测量一次并接入 `registerEditorReposition`，
 * 在编辑器更新、根元素或窗口尺寸变化时自动重新定位并通知浮层。
 * 若 `measure()` 返回 `HTMLElement`（例如表格横向滚动容器内的 `<a>`），则直接锚定该元素。
 */
export function useCaretLineMarker(
  editor: LexicalEditor,
  measure: () => MarkerBox | HTMLElement | null,
  anchorTo: (element: HTMLElement | null) => void,
  onReposition?: () => void,
): (el: Element | { $el?: unknown } | null) => void {
  const markerRef = shallowRef<HTMLSpanElement | null>(null)
  let stopReposition: (() => void) | null = null

  function detach(): void {
    stopReposition?.()
    stopReposition = null
    anchorTo(null)
  }

  watch(markerRef, (marker) => {
    detach()
    if (marker == null)
      return
    let currentAnchor: HTMLElement | null = null
    const anchorAt = (element: HTMLElement): void => {
      if (currentAnchor !== element) {
        currentAnchor = element
        anchorTo(element)
      }
    }
    const place = (): void => {
      const measured = measure()
      if (measured instanceof HTMLElement) {
        anchorAt(measured)
      }
      else if (measured != null) {
        placeMarker(marker, measured)
        anchorAt(marker)
      }
      onReposition?.()
    }
    place()
    if (currentAnchor == null)
      anchorAt(marker)
    const reposition = registerEditorReposition(editor, place)
    stopReposition = () => {
      reposition.unregister()
    }
  })

  onBeforeUnmount(detach)

  return (el) => {
    markerRef.value = el instanceof HTMLSpanElement ? el : null
  }
}

/**
 * 判断锚点是否已滚出视口或所属可滚动祖先容器。
 * 未经过真实布局（如 jsdom/happy-dom 返回全 0 矩形）时返回 `false`，避免误隐藏。
 */
export function isAnchorOutOfView(el: HTMLElement | null): boolean {
  if (el == null || typeof window === 'undefined')
    return false
  const rect = el.getBoundingClientRect()
  if (rect.top === 0 && rect.bottom === 0 && rect.left === 0 && rect.right === 0)
    return false
  if (rect.bottom <= 0 || rect.top >= window.innerHeight || rect.right <= 0 || rect.left >= window.innerWidth)
    return true
  for (let parent = el.parentElement; parent != null; parent = parent.parentElement) {
    const style = getComputedStyle(parent)
    const scrollsX = style.overflowX === 'auto' || style.overflowX === 'scroll' || style.overflowX === 'hidden'
    const scrollsY = style.overflowY === 'auto' || style.overflowY === 'scroll' || style.overflowY === 'hidden'
    if (!scrollsX && !scrollsY)
      continue
    const bounds = parent.getBoundingClientRect()
    if (bounds.width === 0 && bounds.height === 0)
      continue
    if (scrollsX && (rect.right <= bounds.left || rect.left >= bounds.right))
      return true
    if (scrollsY && (rect.bottom <= bounds.top || rect.top >= bounds.bottom))
      return true
  }
  return false
}
