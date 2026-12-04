<script setup lang="ts">
import type { BannerEmits, BannerProps, BannerSlots, BannerStatus } from './types.js'
import { computed, shallowRef, toRaw, useAttrs, useId, useTemplateRef, watch } from 'vue'
import ButtonTooltipInName from '../Button/ButtonTooltipInName.vue'
import FieldIcon from '../Field/FieldIcon.vue'
import IconButton from '../IconButton/IconButton.vue'
import { isRenderable } from '../Indicator/isRenderable.js'
import { useComponentMessages } from '../locale/context.js'
import { bannerMessages } from '../locale/messages/banner.js'
import '../../styles/banner.css'
import '../../styles/field.css'

defineOptions({ name: 'AstryxBanner', inheritAttrs: false })

const props = withDefaults(defineProps<Omit<BannerProps, 'isOpen'>>(), {
  container: 'card',
  elevation: 'none',
  collapsible: true,
})
const emit = defineEmits<BannerEmits>()
const slots = defineSlots<BannerSlots>()
const attrs = useAttrs()
// 紧急警报只罩住作者写的消息（标题和描述），控件、它们的提示和内容区不被当成警报的一部分读出。
// 警报的名字和其他 aria-* 状态跟着 role 一起落在消息元素上。
// attrs 不是响应式的：每次渲染都重新取，不放进 computed。
function splitAttrs(): { frame: Record<string, unknown>, alert: Record<string, unknown> } {
  if (attrs.role !== 'alert')
    return { frame: attrs, alert: {} }
  const frame: Record<string, unknown> = {}
  const alert: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(attrs))
    (key === 'role' || key.startsWith('aria-') ? alert : frame)[key] = value
  return { frame, alert }
}
const messages = useComponentMessages({ banner: bannerMessages })
const openModel = defineModel<boolean | undefined>('isOpen', { default: undefined })
const localOpen = shallowRef(props.defaultIsOpen ?? false)
const dismissed = shallowRef(false)
const expanded = computed(() => !props.collapsible || (openModel.value ?? localOpen.value))
// 每次渲染都重新看插槽画出来的节点。null、false、空字符串、空数组和 v-if 留下的注释都不算出内容。
function hasContent(): boolean {
  return isRenderable(slots.default?.())
}
const icon = computed(() => props.icon ? toRaw(props.icon) : undefined)
const root = useTemplateRef<HTMLDivElement>('root')
const content = useTemplateRef<HTMLDivElement>('content')
const toggleButton = useTemplateRef<InstanceType<typeof IconButton>>('toggleButton')
const titleId = `astryx-banner-${useId()}`
const contentId = `${titleId}-content`
const element = computed(() => root.value ?? null)
defineExpose({ element })

const knownStatuses = new Set<BannerStatus>(['info', 'warning', 'error', 'success'])
const visualStatus = computed(() => knownStatuses.has(props.status) ? props.status : undefined)
const expandText = computed(() => props.expandLabel ?? messages.value.banner.expand)
const collapseText = computed(() => props.collapseLabel ?? messages.value.banner.collapse)
const dismissTooltip = computed(() => props.dismissLabel ?? messages.value.banner.dismiss)
const dismissName = computed(() => {
  if (props.dismissLabel)
    return props.dismissLabel
  return messages.value.banner.dismissTitled(messages.value.banner.dismiss, props.title)
})
const hasEnd = computed(() => !!slots.end)
const centered = computed(() => !props.description && !slots.description && (hasEnd.value || !!props.isDismissable))

let focusOrigin: HTMLElement | null = null

function remember(candidate: EventTarget | null): void {
  if (candidate instanceof HTMLElement && candidate !== root.value?.ownerDocument.body && !root.value?.contains(candidate))
    focusOrigin = candidate
}
function focusin(event: FocusEvent): void {
  remember(event.relatedTarget)
}
function pointerdown(): void {
  remember(root.value?.ownerDocument.activeElement ?? null)
}
function toggle(): void {
  const value = !expanded.value
  localOpen.value = value
  openModel.value = value
}
function dismiss(): void {
  const ownsFocus = root.value?.contains(root.value.ownerDocument.activeElement)
  if (ownsFocus && focusOrigin?.isConnected)
    focusOrigin.focus({ preventScroll: true })
  dismissed.value = true
  emit('dismiss')
}
watch(expanded, (value) => {
  if (!value && content.value?.contains(content.value.ownerDocument.activeElement))
    toggleButton.value?.element?.focus({ preventScroll: true })
}, { flush: 'pre' })
</script>

<template>
  <div
    v-if="!dismissed"
    v-bind="splitAttrs().frame"
    ref="root"
    class="astryx-banner-frame"
    :data-container="container"
    :data-elevation="elevation"
    :data-expanded="hasContent() && expanded || undefined"
    @focusin="focusin"
    @pointerdown.capture="pointerdown"
  >
    <div
      class="astryx-banner astryx-banner-header"
      :data-centered="centered || undefined"
      :data-container="container"
      :data-status="visualStatus"
    >
      <span v-if="$slots.icon || icon || visualStatus" class="astryx-banner-icon" :data-status="visualStatus" aria-hidden="true">
        <slot name="icon">
          <component :is="icon" v-if="icon" />
          <FieldIcon v-else-if="visualStatus" :type="visualStatus" size="md" color="inherit" />
        </slot>
      </span>
      <div v-bind="splitAttrs().alert" class="astryx-banner-message" :data-has-actions="hasEnd || undefined">
        <div :id="titleId" class="astryx-banner-title">
          <slot name="title">
            {{ title }}
          </slot>
        </div>
        <!-- 标题和描述之间留一个空格：弹性容器不画纯空白文本，但文本读法里两段不会粘在一起。 -->
        <template v-if="description || $slots.description">
          {{ ' ' }}
        </template>
        <div v-if="description || $slots.description" class="astryx-banner-description">
          <slot name="description">
            {{ description }}
          </slot>
        </div>
      </div>
      <div v-if="hasEnd || isDismissable || (hasContent() && collapsible)" class="astryx-banner-actions">
        <slot name="end" />
        <IconButton
          v-if="hasContent() && collapsible"
          ref="toggleButton"
          class="astryx-banner-control"
          variant="ghost"
          size="sm"
          :label="expanded ? collapseText : expandText"
          :tooltip="expanded ? collapseText : expandText"
          :aria-expanded="expanded"
          :aria-controls="expanded ? contentId : undefined"
          @click="toggle"
        >
          <svg class="astryx-banner-chevron" :data-expanded="expanded || undefined" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg>
        </IconButton>
        <!-- 名称（「Dismiss {title}」）已经包含提示文字，提示不再挂成描述。 -->
        <ButtonTooltipInName v-if="isDismissable">
          <IconButton
            class="astryx-banner-control astryx-banner-close"
            variant="ghost"
            size="sm"
            :label="dismissName"
            :tooltip="dismissTooltip"
            @click="dismiss"
          >
            <FieldIcon type="clear" />
          </IconButton>
        </ButtonTooltipInName>
      </div>
    </div>
    <div
      v-if="hasContent() && expanded"
      :id="hasContent() && collapsible ? contentId : undefined"
      ref="content"
      class="astryx-banner-content"
      :data-container="container"
      :data-status="visualStatus"
    >
      <slot />
    </div>
  </div>
</template>
