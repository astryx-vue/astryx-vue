<script setup lang="ts">
import type { RatingEmits, RatingProps } from './types.js'
import { useCoarsePointer, useListFocus, useTranslator } from '@astryx-vue/core'
import {
  GROUP_HIT_AREA,
  GROUP_PRESS_POINTERS,
  pressGroupItemProps,
  useActionGroupTracking,
  useTouchHitArea,
} from '@astryx-vue/core/internal/touch'
import { computed, ref, useAttrs, watch } from 'vue'
import {
  CHOICE_KEYS,
  clampRating,
  invokeEventHandler,
  normalizeMax,
  STAR_PATH,
} from './types.js'
import '../../styles/rating.css'

defineOptions({ name: 'AstryxRating', inheritAttrs: false })

const props = withDefaults(defineProps<RatingProps>(), {
  max: 5,
  isReadOnly: false,
  isDisabled: false,
  isClearable: false,
  size: 'md',
  getStarLabel: undefined,
})

const emit = defineEmits<RatingEmits>()
const attrs = useAttrs()
const { t } = useTranslator()

const count = computed(() => normalizeMax(props.max))
const rating = computed(() => clampRating(props.modelValue, count.value, !props.isReadOnly))
const stars = computed(() => Array.from({ length: count.value }, (_, index) => index + 1))
const isEditable = computed(() => !props.isReadOnly && !props.isDisabled)

const isCoarse = useCoarsePointer()
const tracksPress = computed(() => isEditable.value && isCoarse.value)

const groupRef = ref<HTMLElement | null>(null)
const { listRef, handleKeyDown, handleFocus } = useListFocus({
  itemSelector: '[role="radio"]',
  wrap: false,
  orientation: 'both',
})

watch(groupRef, (el) => {
  listRef.value = el
}, { immediate: true })

useActionGroupTracking(groupRef, { isEnabled: tracksPress, growsTargets: true })
useTouchHitArea(groupRef, tracksPress, GROUP_HIT_AREA)

// 只有方向键、Home 或 End 引起的焦点移动才会选中星星；Tab、指针和脚本聚焦不触发选择。
let isNavigating = false
let focusedStar: number | null = null

// 焦点停在组内时由当前聚焦星持有 Tab 停靠点，避免调用方忽略更新时 Tab 多次停留。
const activeStar = ref<number | null>(null)

// 键盘选星后暂时关闭悬停预览，直到指针再次移动才恢复，防止预览画出与当前值不符的星数。
const previewsHover = ref(true)

const tabStop = computed(() => (rating.value >= 1 ? rating.value : 1))
const pressItemAttrs = computed(() => (tracksPress.value ? pressGroupItemProps(GROUP_PRESS_POINTERS) : {}))

const passthroughAttrs = computed(() => {
  const rest: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(attrs)) {
    if (key === 'class' || key === 'style' || key === 'onKeydown' || key === 'onFocus' || key === 'onBlur' || key === 'onPointermove')
      continue
    rest[key] = value
  }
  return rest
})

const readOnlyLabel = computed(() =>
  t('@astryx.rating.readOnlyLabel', {
    label: props.label,
    rating: starLabel(Number(rating.value.toFixed(1))),
  }),
)

function starLabel(star: number): string {
  return props.getStarLabel?.(star, count.value)
    ?? t('@astryx.rating.starLabel', { value: star, max: count.value })
}

function choose(star: number): void {
  if (!isEditable.value)
    return
  if (star !== rating.value)
    emit('update:modelValue', star)
  else if (props.isClearable)
    emit('update:modelValue', null)
}

function starFill(star: number): number {
  return Math.min(1, Math.max(0, rating.value - (star - 1)))
}

function onStarFocus(star: number): void {
  focusedStar = star
  activeStar.value = star
}

function onGroupKeyDown(event: KeyboardEvent): void {
  invokeEventHandler(attrs.onKeydown, event)
  if (event.defaultPrevented || !isEditable.value)
    return
  const isPress = event.key === ' ' || event.key === 'Enter'
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
    if (isPress)
      event.preventDefault()
    return
  }
  if (CHOICE_KEYS.has(event.key))
    previewsHover.value = false
  if (
    event.key === 'Enter'
    && event.target instanceof Element
    && event.target.getAttribute('aria-checked') === 'true'
  ) {
    // Enter 永不清空，已选中星上拦截默认行为。
    event.preventDefault()
    return
  }
  isNavigating = true
  try {
    handleKeyDown(event)
  }
  finally {
    isNavigating = false
  }
}

function onGroupPointerMove(event: PointerEvent): void {
  invokeEventHandler(attrs.onPointermove, event)
  if (!previewsHover.value)
    previewsHover.value = true
}

function onGroupFocusIn(event: FocusEvent): void {
  const star = focusedStar
  focusedStar = null
  invokeEventHandler(attrs.onFocus, event)
  if (event.defaultPrevented)
    return
  handleFocus(event)
  if (!isNavigating || !isEditable.value)
    return
  if (star !== null && star !== rating.value)
    emit('update:modelValue', star)
}

function onGroupFocusOut(event: FocusEvent): void {
  invokeEventHandler(attrs.onBlur, event)
  const next = event.relatedTarget
  const current = event.currentTarget
  if (!(next instanceof Node) || !(current instanceof HTMLElement) || !current.contains(next))
    activeStar.value = null
}

defineExpose({
  el: groupRef,
})
</script>

<template>
  <div
    v-if="isReadOnly"
    ref="groupRef"
    v-bind="attrs"
    role="img"
    class="astryx-rating"
    :class="attrs.class"
    :style="attrs.style as any"
    :aria-label="readOnlyLabel"
    :data-size="size"
  >
    <svg
      v-for="star in stars"
      :key="star"
      aria-hidden="true"
      viewBox="0 0 24 24"
      class="astryx-rating__glyph"
      :class="`astryx-rating__glyph--${size}`"
    >
      <path
        :d="STAR_PATH"
        class="astryx-rating__path astryx-rating__path--empty"
        :class="{
          'astryx-rating__path--filled': starFill(star) === 1,
          'astryx-rating__path--disabled': isDisabled,
        }"
      />
      <path
        v-if="starFill(star) > 0 && starFill(star) < 1"
        :d="STAR_PATH"
        class="astryx-rating__path astryx-rating__path--filled astryx-rating__path--partial"
        :class="{ 'astryx-rating__path--disabled': isDisabled }"
        :style="{ '--_astryx-rating-fill': String(starFill(star)) }"
      />
    </svg>
  </div>
  <!-- eslint-disable-next-line vue-a11y/interactive-supports-focus -->
  <div
    v-else
    ref="groupRef"
    v-bind="passthroughAttrs"
    role="radiogroup"
    class="astryx-rating"
    :class="[attrs.class, { 'astryx-touch-hit-area-below': tracksPress }]"
    :style="attrs.style as any"
    :aria-label="label"
    :aria-disabled="isDisabled || undefined"
    :data-size="size"
    :data-hover-preview="previewsHover ? undefined : 'false'"
    @keydown="onGroupKeyDown"
    @pointermove="onGroupPointerMove"
    @focusin="onGroupFocusIn"
    @focusout="onGroupFocusOut"
  >
    <button
      v-for="star in stars"
      :key="star"
      v-bind="pressItemAttrs"
      type="button"
      role="radio"
      class="astryx-rating__star"
      :class="{ 'astryx-rating__star--selected': star <= rating }"
      :aria-checked="star === rating"
      :aria-label="starLabel(star)"
      :aria-disabled="isDisabled || undefined"
      :tabindex="star === (activeStar ?? tabStop) ? 0 : -1"
      @focus="onStarFocus(star)"
      @click="choose(star)"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        class="astryx-rating__glyph"
        :class="`astryx-rating__glyph--${size}`"
      >
        <path
          :d="STAR_PATH"
          class="astryx-rating__path astryx-rating__path--empty"
          :class="{
            'astryx-rating__path--filled': star <= rating,
            'astryx-rating__path--interactive': isEditable,
            'astryx-rating__path--disabled': isDisabled,
          }"
        />
      </svg>
    </button>
  </div>
</template>
