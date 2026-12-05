<script setup lang="ts">
import type { TargetRect, TourEmits, TourProps } from './types.js'
import type { TourFlow } from './useTourFlow.js'
import { Button, Heading, HStack, IconButton, Text, tourMessages, useAnnounce, useComponentMessages, useDismiss, useLayer, useResolvedLayerTeleport, VStack } from '@astryx-vue/core'
import { computed, defineComponent, nextTick, onBeforeUnmount, shallowRef, useId, watch } from 'vue'
import TourHighlight from './TourHighlight.vue'
import { useTourFlow } from './useTourFlow.js'
import '../../styles/tour.css'

/**
 * 产品导览：一个说明框在各步的锚点之间移动，锚点外面套一圈高亮，可选压暗页面。
 * 步骤是数据（`steps`），当前一步由应用管（`v-model:activeId`），文字也由应用给。
 */
defineOptions({ name: 'AstryxTour' })
const props = withDefaults(defineProps<TourProps>(), {
  missingAnchorBehavior: 'center',
  hasScrollIntoView: true,
  hasStepCount: false,
  hasSkipButton: false,
  hasBackdrop: false,
  nextLabel: undefined,
  doneLabel: undefined,
  skipLabel: undefined,
})
const emit = defineEmits<TourEmits>()

const messages = useComponentMessages({ tour: tourMessages })
/** 按钮和进度的内置文字，跟着 provider 的语言。 */
const text = computed(() => messages.value.tour)
const announce = useAnnounce()
const uid = useId()
const titleId = `astryx-tour-title-${uid}`
const bodyId = `astryx-tour-body-${uid}`

const region = shallowRef<HTMLElement | null>(null)
const highlight = shallowRef<HTMLElement | null>(null)

// 焦点在导览上：在说明框里、在正显示的锚点上，或者哪儿都不在。
// 步骤流转在建立时就会读它，所以先声明 flow。

let flow: TourFlow | undefined
function holdsFocus(): boolean {
  if (typeof document === 'undefined')
    return false
  const active = document.activeElement
  const anchor = flow?.shown.value?.anchor
  return active == null
    || active === document.body
    || (region.value?.contains(active) ?? false)
    || (anchor?.contains(active) ?? false)
}

flow = useTourFlow(props, emit, { holdsFocus })
const { shown, shownStep, shownIndex, isPending, next, back, end } = flow
const stepsList = flow.steps
const stepCount = computed(() => stepsList.value.length)
const isFirst = computed(() => shownIndex.value <= 0)
const isLast = computed(() => shownIndex.value === stepCount.value - 1)
const anchor = computed(() => shown.value?.anchor ?? null)
const isCentered = computed(() => anchor.value == null)
const isOpen = computed(() => shown.value != null)
const hasBody = computed(() => {
  const body = shownStep.value?.body
  return body != null && body !== ''
})

const StepBody = defineComponent({
  name: 'AstryxTourBody',
  setup: () => () => {
    const body = shownStep.value?.body
    return typeof body === 'function' ? body() : body
  },
})

const rect = shallowRef<TargetRect | null>(null)
const isPlaced = shallowRef(false)
const teleportTarget = useResolvedLayerTeleport(anchor)

// 非模态、不响应点击外部的锚定浮层：没有遮罩时按页面或锚点不会结束导览；有遮罩时由遮罩接住那一下按压。
const layer = useLayer({
  mode: 'context',
  anchor: highlight,
  placement: () => shownStep.value?.placement ?? 'below',
  alignment: () => shownStep.value?.alignment ?? 'start',
  // 比默认空隙多留 8px，高亮环（比锚点大一圈）不会被说明框盖住。
  gap: 12,
  isDefaultOpen: true,
})

useDismiss({
  container: region,
  isEnabled: computed(() => isOpen.value && !isPending.value),
  dismissOnPointerOutside: false,
  onDismiss: () => end('escape'),
})

function measure(): void {
  const element = anchor.value
  if (element == null || !element.isConnected) {
    rect.value = null
    return
  }
  const box = element.getBoundingClientRect()
  rect.value = {
    top: box.top,
    left: box.left,
    width: box.width,
    height: box.height,
    radius: getComputedStyle(element).borderRadius || '0px',
  }
}

function stopMeasuring(): void {
  if (typeof window === 'undefined')
    return
  window.removeEventListener('scroll', measure, true)
  window.removeEventListener('resize', measure)
}

function isOutOfView(element: HTMLElement): boolean {
  const box = element.getBoundingClientRect()
  const view = element.ownerDocument.defaultView
  if (view == null)
    return false
  return box.bottom < 0 || box.top > view.innerHeight || box.right < 0 || box.left > view.innerWidth
}

// 每一步开始：把锚点滚进视口，量出高亮框，说明框对齐它，然后把焦点移到标题或者播报标题。
watch([() => shown.value?.start, isPending], async () => {
  stopMeasuring()
  isPlaced.value = false
  const current = shown.value
  if (current == null || isPending.value) {
    rect.value = null
    return
  }
  const element = current.anchor
  if (element != null && props.hasScrollIntoView && isOutOfView(element))
    element.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  await nextTick()
  measure()
  await nextTick()
  if (element != null)
    layer.reposition()
  isPlaced.value = element == null || rect.value != null
  if (element != null) {
    window.addEventListener('scroll', measure, true)
    window.addEventListener('resize', measure)
  }
  if (shown.value !== current)
    return
  if (current.movesFocus)
    region.value?.querySelector<HTMLElement>(`#${titleId}`)?.focus({ preventScroll: true })
  else if (shownStep.value != null)
    announce(shownStep.value.title, 'polite')
}, { flush: 'post' })

// 开始导览时有焦点的元素。导览在一个拿不了焦点的锚点上结束时，焦点还给它。
let opener: HTMLElement | null = null
let lastAnchor: HTMLElement | null = null
watch(() => props.activeId != null, (running) => {
  if (!running || typeof document === 'undefined')
    return
  const active = document.activeElement
  opener = active instanceof HTMLElement && active !== document.body ? active : null
}, { immediate: true, flush: 'sync' })
watch(anchor, (element) => {
  if (element != null)
    lastAnchor = element
})

function isFocusable(element: HTMLElement | null): element is HTMLElement {
  return element != null && element.isConnected && element.tabIndex >= 0 && !element.hasAttribute('disabled')
}

// 导览结束时焦点还在说明框里或者已经丢了，就还给最后一步的锚点；锚点拿不了焦点，就还给开始导览时有焦点的元素。
// 用户自己把焦点移到页面别处的，不去动它。
watch(isOpen, (open, wasOpen) => {
  if (open || !wasOpen || typeof document === 'undefined')
    return
  const active = document.activeElement
  const held = active == null || active === document.body || (region.value?.contains(active) ?? false)
  if (!held)
    return
  const destination = isFocusable(lastAnchor) ? lastAnchor : opener
  void nextTick(() => {
    const now = document.activeElement
    if (now == null || now === document.body || !now.isConnected)
      destination?.focus()
  })
}, { flush: 'pre' })

// 有遮罩的一步是模态的：Tab 在说明框里循环。
function onCalloutKeydown(event: KeyboardEvent): void {
  if (event.key !== 'Tab' || !props.hasBackdrop || region.value == null)
    return
  const focusables = [...region.value.querySelectorAll<HTMLElement>('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')]
    .filter(element => !element.hasAttribute('disabled'))
  if (focusables.length === 0) {
    event.preventDefault()
    return
  }
  const first = focusables[0]!
  const last = focusables.at(-1)!
  const active = document.activeElement
  const title = region.value.querySelector(`#${titleId}`)
  if (event.shiftKey && (active === first || active === title || active === region.value)) {
    event.preventDefault()
    last.focus()
  }
  else if (!event.shiftKey && active === last) {
    event.preventDefault()
    first.focus()
  }
}

watch(region, (element, previous) => {
  previous?.removeEventListener('keydown', onCalloutKeydown)
  element?.addEventListener('keydown', onCalloutKeydown)
})

onBeforeUnmount(stopMeasuring)
</script>

<template>
  <template v-if="shown && shownStep">
    <!-- 高亮和遮罩跟说明框挂到同一处，排在说明框前面；留在原地的话，页面外层的层叠上下文会盖在遮罩上面。 -->
    <Teleport :to="teleportTarget">
      <TourHighlight
        :highlight-ref="(element: HTMLElement | null) => { highlight = element }"
        :rect="isPending ? null : rect"
        :has-backdrop="hasBackdrop"
        @backdrop-click="end('backdrop')"
      />
    </Teleport>
    <Teleport :to="teleportTarget">
      <section
        :id="layer.id"
        ref="region"
        class="astryx-tour-callout"
        :class="{ 'is-placing': !isPlaced || isPending, 'is-centered': isCentered }"
        role="dialog"
        :aria-modal="hasBackdrop || undefined"
        :aria-labelledby="titleId"
        :aria-describedby="hasBody ? bodyId : undefined"
        :data-placement="isCentered ? undefined : layer.resolvedPlacement.value"
        :data-step="shown.id"
        :style="isCentered ? undefined : layer.contentStyle.value"
      >
        <div class="astryx-tour-step">
          <VStack :gap="1">
            <HStack class="astryx-tour-step__header" :gap="2">
              <Heading :id="titleId" :level="4" tabindex="-1" class="astryx-tour-step__title">
                {{ shownStep.title }}
              </Heading>
              <IconButton class="astryx-tour-step__close" variant="ghost" size="sm" :label="text.close" @click="end('close')">
                <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true" focusable="false">
                  <path d="M5 5l10 10M15 5L5 15" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
                </svg>
              </IconButton>
            </HStack>
            <Text v-if="hasBody" :id="bodyId" type="body">
              <StepBody />
            </Text>
          </VStack>
          <HStack class="astryx-tour-step__footer" :class="{ 'astryx-tour-step__footer--no-count': !hasStepCount }" :gap="2" wrap="wrap">
            <Text v-if="hasStepCount" type="supporting" color="secondary">
              {{ text.stepCount(shownIndex + 1, stepCount) }}
            </Text>
            <HStack :gap="2" wrap="wrap">
              <Button v-if="hasSkipButton" variant="ghost" size="sm" :label="skipLabel ?? text.skip" @click="end('skip')" />
              <Button v-if="!isFirst" variant="ghost" size="sm" :label="text.back" :aria-disabled="isPending || undefined" @click="back" />
              <Button variant="primary" size="sm" :label="isLast ? (doneLabel ?? text.done) : (nextLabel ?? text.next)" :aria-disabled="isPending || undefined" @click="next" />
            </HStack>
          </HStack>
        </div>
      </section>
    </Teleport>
  </template>
</template>
