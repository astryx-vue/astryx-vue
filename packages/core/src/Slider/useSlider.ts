import type { ComputedRef, ShallowRef } from 'vue'
import type { SliderProps, SliderValue } from './types.js'
import { computed, shallowRef, watch } from 'vue'
import { getInteractionModality, trackInteractionModality } from '../composables/internal/interactionModality.js'
import { clamp, multiply, offsetBySteps, siblingLimit, snap, THUMB_SIZE } from './sliderMath.js'

interface SliderOptions {
  props: Omit<SliderProps, 'modelValue'>
  model: () => SliderValue
  track: Readonly<ShallowRef<HTMLDivElement | null>>
  change: (value: SliderValue) => void
  end: (value: SliderValue) => void
}
interface SliderControl {
  min: ComputedRef<number>
  max: ComputedRef<number>
  values: ComputedRef<number[]>
  gap: ComputedRef<number>
  bounds: (index: number) => [number, number]
  dragging: ShallowRef<number | null>
  keyboardFocus: ShallowRef<number | null>
  pointerDown: (event: PointerEvent) => void
  pointerMove: (event: PointerEvent) => void
  pointerEnd: (event: PointerEvent) => void
  keydown: (index: number, event: KeyboardEvent) => void
  thumbFocus: (index: number) => void
  thumbBlur: () => void
  /** The values the slider shows now: the last one reported, before the owner renders it. */
  current: () => number[]
  /** What thumb `index` becomes for `raw`: snapped, clamped, kept apart. */
  constrain: (index: number, raw: number) => number
  /** The range thumb `index` may cover, from the values shown now. */
  currentBounds: (index: number) => [number, number]
  /** Reports thumb `index` at `value`, from `base` (the values shown now by default). */
  setValue: (index: number, value: number, base?: readonly number[]) => void
  /** Thumb `index` is held by a gesture (pressed paint, focus, tooltip), or none. */
  hold: (index: number | null) => void
  /** `changeEnd` with the values shown now. */
  reportEnd: () => void
  /** The value a press at client point (`x`, `y`) means: a mark's own, else the point along the travel. */
  valueAt: (x: number, y: number) => number
  /** The thumb a track press at `value` moves. */
  thumbFor: (value: number) => number
}

export function useSlider(options: SliderOptions): SliderControl {
  const p = options.props
  const min = computed(() => Number.isFinite(p.min) ? p.min! : 0)
  const max = computed(() => Math.max(min.value, Number.isFinite(p.max) ? p.max! : 100))
  const step = computed(() => Number.isFinite(p.step) && p.step! > 0 ? p.step! : 1)
  const minSteps = computed(() => Math.max(0, Number.isFinite(p.minStepsBetweenThumbs) ? p.minStepsBetweenThumbs! : 0))
  const gap = computed(() => Math.min(max.value - min.value, multiply(minSteps.value, step.value)))
  const values = computed(() => {
    const model = options.model()
    if (!Array.isArray(model))
      return [clamp(model, min.value, max.value)]
    const [low, high] = model.map(value => clamp(value, min.value, max.value)).sort((a, b) => a - b)
    const upper = Math.min(max.value, Math.max(high!, offsetBySteps(min.value, minSteps.value, step.value)))
    return [Math.max(min.value, Math.min(low!, offsetBySteps(upper, -minSteps.value, step.value))), upper]
  })
  const dragging = shallowRef<number | null>(null)
  const keyboardFocus = shallowRef<number | null>(null)
  if (typeof document !== 'undefined')
    trackInteractionModality()
  let pointerId: number | null = null
  let latest: SliderValue | undefined
  // 在两个重合的滑块上按下后、还没移动时，指针当时的取值；第一次移动的方向决定哪个滑块走。
  let coincidentPress: number | null = null
  // 这次拖动是不是从两个重合的滑块上开始的：这样的拖动随时都能跟着指针，
  // 被拖的滑块顶住另一个、指针越过它时，由另一个接手。
  let coincidentOrigin = false
  function resetDrag(): void {
    dragging.value = null
    pointerId = null
    latest = undefined
    coincidentPress = null
    coincidentOrigin = false
  }
  watch([() => p.isDisabled, () => p.orientation, () => Array.isArray(options.model())], resetDrag)
  watch(values, () => {
    latest = undefined
  })

  function boundsFor(index: number, base: readonly number[]): [number, number] {
    if (base.length !== 2)
      return [min.value, max.value]
    const limit = clamp(siblingLimit(base, index, minSteps.value, step.value), min.value, max.value)
    return index === 0 ? [min.value, limit] : [limit, max.value]
  }

  function bounds(index: number): [number, number] {
    return boundsFor(index, values.value)
  }

  // 同一个事件里要动两个滑块时（拖动从一个重合的滑块交给另一个），从 base 这组值开始算。
  function update(index: number, raw: number, shouldSnap = true, base: readonly number[] = values.value): SliderValue {
    const next = [...base]
    const [lower, upper] = boundsFor(index, base)
    const stepped = shouldSnap ? snap(raw, min.value, step.value) : raw
    next[index] = clamp(stepped, lower, upper)
    const value: SliderValue = next.length === 2 ? [next[0]!, next[1]!] : next[0]!
    latest = value
    if (next.some((v, i) => v !== values.value[i]))
      options.change(value)
    return value
  }

  function current(): number[] {
    if (latest === undefined)
      return values.value
    return Array.isArray(latest) ? [...latest] : [latest]
  }

  function constrain(index: number, raw: number): number {
    const [lower, upper] = boundsFor(index, current())
    const stepped = raw >= max.value ? max.value : snap(raw, min.value, step.value)
    return clamp(stepped, lower, upper)
  }

  function thumbFor(value: number): number {
    const [low, high] = values.value
    if (low === undefined || high === undefined)
      return 0
    if (low === high)
      return value > low ? 1 : 0
    return Math.abs(value - high) < Math.abs(value - low) ? 1 : 0
  }

  function focusThumb(index: number): void {
    options.track.value?.querySelectorAll<HTMLElement>('[role="slider"]')[index]?.focus({ preventScroll: true })
    keyboardFocus.value = null
  }

  function hold(index: number | null): void {
    // 拖动交给另一个滑块时，焦点在这个滑块组里就跟着过去。
    const active = options.track.value?.ownerDocument.activeElement
    if (index !== null && index !== dragging.value && active != null && options.track.value?.contains(active))
      focusThumb(index)
    dragging.value = index
  }

  function valueAt(x: number, y: number): number {
    const mark = options.track.value?.ownerDocument.elementFromPoint?.(x, y)?.closest<HTMLElement>('[data-mark-value]')
    return mark ? Number(mark.dataset.markValue) : pointerValue(x, y)
  }

  function pointerValue(clientX: number, clientY: number): number {
    const track = options.track.value!
    const rect = track.getBoundingClientRect()
    const vertical = p.orientation === 'vertical'
    const size = vertical ? rect.height : rect.width
    const offset = vertical ? rect.bottom - clientY : getComputedStyle(track).direction === 'rtl' ? rect.right - clientX : clientX - rect.left
    const fraction = size > THUMB_SIZE ? (offset - THUMB_SIZE / 2) / (size - THUMB_SIZE) : size > 0 ? offset / size : 0
    const clamped = clamp(fraction, 0, 1)
    return clamped === 1 ? max.value : min.value + clamped * (max.value - min.value)
  }

  function pointerDown(event: PointerEvent): void {
    if (p.isDisabled || event.defaultPrevented || event.button !== 0 || pointerId !== null || !options.track.value)
      return
    const target = event.target as HTMLElement
    // 按在滑块上的拖动归滑块的手势（useSliderTouch），任何指针都一样；这里只让它拿到焦点。
    // 手指和触控笔点轨道，抬起时才设值。所以接着往下走的只有鼠标按在轨道上。
    const thumb = target.closest<HTMLElement>('[data-thumb-index]')
    if (thumb) {
      thumb.focus({ preventScroll: true })
      keyboardFocus.value = null
      return
    }
    if (event.pointerType === 'touch' || event.pointerType === 'pen')
      return
    const mark = target.closest<HTMLElement>('[data-mark-value]')
    const raw = mark ? Number(mark.dataset.markValue) : pointerValue(event.clientX, event.clientY)
    const isCoincident = values.value.length === 2 && values.value[0] === values.value[1]
    // 两个滑块在同一个值上时，只有一个能朝指针去的方向走：
    // 按在它们共同的值上（比如那个刻度的文字）什么都不动，由第一次移动的方向选滑块，停着时由盖在上面的滑块（下标 1）扛着；
    // 按在旁边的轨道上，直接选那一侧的滑块。
    const parks = isCoincident && raw === values.value[0]
    const index = parks ? 1 : thumbFor(raw)
    event.preventDefault()
    dragging.value = index
    pointerId = event.pointerId
    // 第一次移动从指针自己量起，不是从按下的刻度量起（宽文字离它的刻度有一段距离）。
    coincidentPress = parks ? pointerValue(event.clientX, event.clientY) : null
    coincidentOrigin = parks
    focusThumb(index)
    const next = parks ? values.value[index]! : raw
    update(index, next, next !== max.value)
    options.track.value.setPointerCapture?.(event.pointerId)
  }

  function handTo(index: number): void {
    if (index === dragging.value)
      return
    dragging.value = index
    focusThumb(index)
  }

  function pointerMove(event: PointerEvent): void {
    if (p.isDisabled || pointerId !== event.pointerId || dragging.value === null)
      return
    const value = pointerValue(event.clientX, event.clientY)
    if (coincidentPress !== null) {
      if (value === coincidentPress)
        return
      // 重合的滑块上按下后的第一次移动，把拖动交给能朝那个方向走的滑块。
      const origin = coincidentPress
      coincidentPress = null
      handTo(value > origin ? 1 : 0)
    }
    else if (coincidentOrigin) {
      const current = values.value
      const held = dragging.value
      const other = held === 0 ? 1 : 0
      if ((held === 0 && value > current[1]!) || (held === 1 && value < current[0]!)) {
        // 被拖的滑块停在另一个旁边，就像它一路跟着指针到了那里，另一个接着跟。
        const base = [...current]
        base[held] = current[other]!
        handTo(other)
        update(other, value, value !== max.value, base)
        return
      }
    }
    update(dragging.value, value, value !== max.value)
  }

  function pointerEnd(event: PointerEvent): void {
    if (pointerId !== event.pointerId || dragging.value === null)
      return
    const value = shown()
    resetDrag()
    if (options.track.value?.hasPointerCapture?.(event.pointerId))
      options.track.value.releasePointerCapture(event.pointerId)
    if (!p.isDisabled)
      options.end(value)
  }

  function shown(): SliderValue {
    const now = current()
    return now.length === 2 ? [now[0]!, now[1]!] : now[0]!
  }

  function thumbFocus(index: number): void {
    keyboardFocus.value = !p.isDisabled && getInteractionModality() === 'keyboard' ? index : null
  }

  function thumbBlur(): void {
    keyboardFocus.value = null
  }

  function keydown(index: number, event: KeyboardEvent): void {
    if (p.isDisabled || event.defaultPrevented)
      return
    if (event.key !== 'Shift' && !event.altKey && !event.ctrlKey && !event.metaKey && getInteractionModality() === 'keyboard')
      keyboardFocus.value = index
    if (event.altKey || event.ctrlKey || event.metaKey)
      return
    const current = values.value[index]!
    const rtl = p.orientation !== 'vertical' && options.track.value && getComputedStyle(options.track.value).direction === 'rtl'
    const offsets: Record<string, number> = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1, ArrowUp: 1, ArrowDown: -1, PageUp: 10, PageDown: -10 }
    let value: number
    if (event.key === 'Home')
      value = min.value
    else if (event.key === 'End')
      value = max.value
    else if (event.key in offsets)
      value = current + offsets[event.key]! * step.value
    else
      return
    event.preventDefault()
    const toBound = event.key === 'Home' || event.key === 'End'
    options.end(update(index, value, !toBound))
  }

  return {
    min,
    max,
    gap,
    values,
    bounds,
    dragging,
    keyboardFocus,
    pointerDown,
    pointerMove,
    pointerEnd,
    keydown,
    thumbFocus,
    thumbBlur,
    current,
    constrain,
    currentBounds: index => boundsFor(index, current()),
    setValue: (index, value, base = current()) => {
      update(index, value, value !== max.value, base)
    },
    hold,
    reportEnd: () => options.end(shown()),
    valueAt,
    thumbFor,
  }
}
