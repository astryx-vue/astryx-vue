/**
 * @file reorderHandleHitArea.ts
 * @input A reorder handle and its rect on screen
 * @output `REORDER_HANDLE_HIT_AREA`: how a handle's finger target grows
 * @position List reorder internals. ListReorderHandle.vue passes it to the
 *   shared touch hit area (composables/internal/useTouchHitArea.ts)
 */
import type { HitInsets, HitRect } from '../../composables/internal/hitArea.js'
import type { WatchHitAreaOptions } from '../../composables/internal/hitAreaWatch.js'
import { growth, inLayout, plainRect, screenScale } from '../../composables/internal/hitArea.js'

/**
 * A finger's target grows toward 44 px, centred on the grip, but it stays
 * inside its list on the block axis. On the first and last rows, a control
 * right against the list's top or bottom edge then keeps its taps, as it does
 * next to the rows' own targets. The insets are the handle's layout px.
 */
export function reorderHandleGrowth(target: HitRect, element: HTMLElement): HitInsets {
  const scale = screenScale(element, target)
  const box = inLayout(target, target, scale)
  const full = growth(box)
  const list = element.closest('ul, ol')
  if (list == null)
    return full
  const bounds = inLayout(plainRect(list), target, scale)
  return {
    ...full,
    top: Math.max(0, Math.min(full.top, box.top - bounds.top)),
    bottom: Math.max(0, Math.min(full.bottom, bounds.bottom - box.bottom)),
  }
}

export const REORDER_HANDLE_HIT_AREA: WatchHitAreaOptions = { growth: reorderHandleGrowth }
