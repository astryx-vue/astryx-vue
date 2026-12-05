import { describe, expect, it } from 'vitest'
import { ANCHORED_HINT_GAP, placeAnchoredHint } from './anchoredHintPlacement.js'

const anchor = { left: 100, right: 180, bottom: 240 }

describe('placeAnchoredHint', () => {
  it('放在锚点下方，起始边和锚点对齐', () => {
    expect(placeAnchoredHint(anchor, 120, 1000, false)).toEqual({ top: 240 + ANCHORED_HINT_GAP, insetInlineStart: 100 })
  })

  it('右到左时从右边量，和锚点的右边对齐', () => {
    expect(placeAnchoredHint(anchor, 120, 1000, true).insetInlineStart).toBe(1000 - 180)
  })

  it('末端放不下时往回挪进视口，并留出浮层空隙', () => {
    expect(placeAnchoredHint({ left: 900, right: 980, bottom: 40 }, 200, 1000, false).insetInlineStart).toBe(1000 - 200 - 16)
  })

  it('锚点贴着起始边时也留出空隙', () => {
    expect(placeAnchoredHint({ left: 0, right: 40, bottom: 40 }, 100, 1000, false).insetInlineStart).toBe(16)
  })
})
