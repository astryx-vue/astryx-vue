/**
 * 锚定菜单浮层的内联样式：位置、块方向上限和宽度规则。
 */
import { clampInlineSize, isIntrinsicInlineSize, LAYER_MAX_INLINE_SIZE } from '../layer/inlineSize.js'

const DEFAULT_MAX_WIDTH = 320
const DEFAULT_MAX_HEIGHT = '300px'

export interface MenuSurfaceStyleInput {
  top: number
  left: number
  anchorWidth: number
  menuWidth?: number | string
  menuMaxHeight?: number
}

export function menuSurfaceStyle({ top, left, anchorWidth, menuWidth, menuMaxHeight }: MenuSurfaceStyleInput): Record<string, string> {
  const style: Record<string, string> = {
    'top': `${top}px`,
    'left': `${left}px`,
    '--_dropdown-menu-max-block': `min(${menuMaxHeight == null ? DEFAULT_MAX_HEIGHT : `${menuMaxHeight}px`}, calc(100dvh - 16px))`,
    // Whatever width the menu prefers, the viewport keeps the last word.
    'maxWidth': menuWidth == null ? clampInlineSize(`${DEFAULT_MAX_WIDTH}px`) : LAYER_MAX_INLINE_SIZE,
  }

  if (menuWidth == null) {
    style.minWidth = `min(${anchorWidth}px, ${DEFAULT_MAX_WIDTH}px)`
    return style
  }

  const width = (typeof menuWidth === 'number' ? `${menuWidth}px` : menuWidth).trim()
  if (isIntrinsicInlineSize(width))
    style.width = width
  else
    style.minWidth = clampInlineSize(width)

  return style
}
