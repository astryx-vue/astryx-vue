import type { MaybeRefOrGetter } from 'vue'
import type { HitInsets } from './hitArea.js'
import type { WatchHitAreaOptions } from './hitAreaWatch.js'
import { onScopeDispose, toValue, watch } from 'vue'
import { measureActions } from './actionGroupTracker.js'
import { clearHitInsets, groupGrowth, writeHitInsets } from './hitArea.js'
import { watchHitArea } from './hitAreaWatch.js'
import '../../../styles/touch-hit-area.css'

/**
 * @file useTouchHitArea.ts
 * @input 一个元素、它此刻是否接受点按，以及（可选）它怎么长
 * @output `useTouchHitArea`：粗指针下把元素的热区写成 `--astryx-hit-inset-*`，
 *   给 touch-hit-area.css 的热区伪元素读；`useTouchHitAreas`：同样看着一组元素；
 *   `GROUP_HIT_AREA`：组的长法
 * @position 内部组合式函数。Button 的热区画在内容包裹层的 `::after` 上，
 *   ButtonGroup 和 ToggleButtonGroup 的热区画在组根的 `::before` 上（压在成员下面）。
 */

/**
 * 组的热区：每一边和贴着那条边的成员长得一样远。组在按下时自己读成员位置，把落在热区上的触摸
 * 交给最近的成员，所以不用按下时的复查。
 */
export const GROUP_HIT_AREA: WatchHitAreaOptions = {
  // 隐藏的成员没有盒子，不撑大组的热区。
  growth: (box, group): HitInsets => groupGrowth(
    box,
    measureActions(group, 'touch').filter(rect => rect.right > rect.left && rect.bottom > rect.top),
  ),
  checkAtPress: false,
}

/**
 * 在 `enabled` 为真（元素接受点按）期间看着 `element` 的热区。元素换了、关掉或卸载时停下并清掉写过的值。
 * 细指针下共用的测量什么都不观察，热区保持 0。
 */
export function useTouchHitArea(
  element: MaybeRefOrGetter<HTMLElement | null | undefined>,
  enabled: MaybeRefOrGetter<boolean>,
  options?: WatchHitAreaOptions,
): void {
  watch(
    () => (toValue(enabled) ? toValue(element) ?? null : null),
    (target, _previous, onCleanup) => {
      if (target == null)
        return
      let hasWritten = false
      const stop = watchHitArea(target, (insets) => {
        hasWritten = true
        writeHitInsets(target, insets)
      }, options)
      onCleanup(() => {
        stop()
        if (hasWritten)
          clearHitInsets(target)
      })
    },
    { immediate: true, flush: 'post' },
  )
}

/**
 * 同时看着一组元素（例如 Pagination 的每个圆点）。每个元素各自往 44px 长，碰到邻居时收在一半间距处。
 * 元素离开这一组、`enabled` 变假或卸载时，停下它并清掉写过的值。
 */
export function useTouchHitAreas(
  elements: MaybeRefOrGetter<readonly HTMLElement[] | null | undefined>,
  enabled: MaybeRefOrGetter<boolean>,
  options?: WatchHitAreaOptions,
): void {
  const watched = new Map<HTMLElement, () => void>()

  function sync(): void {
    const next = new Set(toValue(enabled) ? toValue(elements) ?? [] : [])
    for (const [element, stop] of watched) {
      if (!next.has(element)) {
        stop()
        watched.delete(element)
      }
    }
    for (const element of next) {
      if (watched.has(element))
        continue
      let hasWritten = false
      const stop = watchHitArea(element, (insets) => {
        hasWritten = true
        writeHitInsets(element, insets)
      }, options)
      watched.set(element, () => {
        stop()
        if (hasWritten)
          clearHitInsets(element)
      })
    }
  }

  watch(() => [toValue(enabled), ...(toValue(elements) ?? [])], sync, { immediate: true, flush: 'post' })
  onScopeDispose(() => {
    for (const stop of watched.values())
      stop()
    watched.clear()
  })
}
