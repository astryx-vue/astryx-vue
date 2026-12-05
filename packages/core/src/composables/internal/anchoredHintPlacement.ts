import { resolveLayerGutter } from '../../layer/gutter.js'

/** 提示和锚点之间的距离，等于 `--astryx-spacing-2`。 */
export const ANCHORED_HINT_GAP = 8

export interface AnchoredHintPosition {
  top: number
  /** 从视口起始边（左到右时是左边，右到左时是右边）量起的距离。 */
  insetInlineStart: number
}

/**
 * 锚定提示（键盘提示、List 重排提示）的位置：总在锚点下方，起始边和锚点对齐，离视口两侧至少留出浮层空隙。
 * 起始边对齐放不下时往回挪进视口，不改成末端对齐，也不翻到锚点上方。
 */
export function placeAnchoredHint(
  anchorRect: Pick<DOMRect, 'left' | 'right' | 'bottom'>,
  hintWidth: number,
  viewportWidth: number,
  isRtl: boolean,
): AnchoredHintPosition {
  const gutter = resolveLayerGutter()
  const edge = Math.max(gutter.inlineStart, gutter.inlineEnd)
  const anchorStart = isRtl ? viewportWidth - anchorRect.right : anchorRect.left
  return {
    top: anchorRect.bottom + ANCHORED_HINT_GAP,
    insetInlineStart: Math.max(edge, Math.min(anchorStart, viewportWidth - hintWidth - edge)),
  }
}
