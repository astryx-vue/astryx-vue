<script setup lang="ts">
import type { AvatarSize } from '../Avatar/types.js'
import type { IconSize } from '../Icon/types.js'
import type { ElementSize } from '../SizeContext/SizeContext.js'
import type { CommentPinEmits, CommentPinProps, CommentUser } from './types.js'
import { computed, ref, useAttrs } from 'vue'
import Avatar from '../Avatar/Avatar.vue'
import AvatarGroup from '../AvatarGroup/AvatarGroup.vue'
import AvatarGroupOverflow from '../AvatarGroup/AvatarGroupOverflow.vue'
import { useDevWarning } from '../composables/useDevWarning.js'
import { usePressFeedback } from '../composables/usePressFeedback.js'
import Icon from '../Icon/Icon.vue'
import StatusDot from '../StatusDot/StatusDot.vue'
import Tooltip from '../Tooltip/Tooltip.vue'
import '../../styles/comment-pin.css'

defineOptions({ name: 'AstryxCommentPin', inheritAttrs: false })

const props = withDefaults(defineProps<CommentPinProps>(), {
  size: 'sm',
  threadCount: 1,
  unreadCount: 0,
  isHighlighted: false,
  isDisabled: false,
})
const emit = defineEmits<CommentPinEmits>()
const attrs = useAttrs()

const rootRef = ref<HTMLElement | null>(null)
const { pressableProps } = usePressFeedback()

/** 禁用的图钉和原生禁用按钮一样不跑调用方的监听，只留聚焦和失焦。 */
function isWithheldListener(key: string): boolean {
  return /^on[A-Z]/.test(key) && !/^on(?:Focus|Blur)/.test(key)
}

const buttonBind = computed(() => {
  const { class: attrClass, ...restAttrs } = attrs as Record<string, unknown>
  const callerAttrs = props.isDisabled
    ? Object.fromEntries(Object.entries(restAttrs).filter(([key]) => !isWithheldListener(key)))
    : restAttrs
  return {
    ...callerAttrs,
    ...pressableProps,
    class: [attrClass, pressableProps.class],
  }
})

function setRootRef(el: unknown): void {
  rootRef.value = el instanceof HTMLElement ? el : null
}

const MAX_GROUP_CIRCLES = 3
/** 各尺寸的参与人圆圈直径，和 comment-pin.css 里的内边距一一对应。 */
const AVATAR_SIZE: Record<ElementSize, AvatarSize> = {
  sm: 20,
  md: 24,
  lg: 28,
}
const OVERFLOW_ICON_SIZE: Record<ElementSize, IconSize> = {
  sm: 'xsm',
  md: 'xsm',
  lg: 'sm',
}

function takeDistinctParticipants(
  participants: readonly CommentUser[],
  limit: number,
): CommentUser[] {
  const result: CommentUser[] = []
  const seen = new Set<string>()
  for (const participant of participants) {
    if (seen.has(participant.id))
      continue
    seen.add(participant.id)
    result.push(participant)
    if (result.length === limit)
      break
  }
  return result
}

function isValidThreadCount(threadCount: number): boolean {
  return Number.isFinite(threadCount) && Number.isInteger(threadCount) && threadCount >= 1
}

function isValidUnreadCount(unreadCount: number): boolean {
  return Number.isFinite(unreadCount) && Number.isInteger(unreadCount) && unreadCount >= 0
}

const resolvedSize = computed<ElementSize>(() =>
  props.size === 'md' || props.size === 'lg' ? props.size : 'sm',
)
const validThreadCount = computed(() => isValidThreadCount(props.threadCount))
const resolvedThreadCount = computed(() => validThreadCount.value ? props.threadCount : 1)
const isGrouped = computed(() => resolvedThreadCount.value > 1)
const validUnreadCount = computed(() => isValidUnreadCount(props.unreadCount))
const resolvedUnreadCount = computed(() =>
  validUnreadCount.value ? Math.min(props.unreadCount, resolvedThreadCount.value) : 0,
)
const hasUnread = computed(() => resolvedUnreadCount.value > 0)
const hasTooltip = computed(() => !props.isDisabled && props.label.trim() !== '')

const distinctParticipants = computed(() =>
  takeDistinctParticipants(props.participants, isGrouped.value ? Number.POSITIVE_INFINITY : 1),
)
const hasOverflow = computed(() => isGrouped.value && distinctParticipants.value.length > MAX_GROUP_CIRCLES)
const visibleParticipants = computed(() =>
  hasOverflow.value
    ? distinctParticipants.value.slice(0, MAX_GROUP_CIRCLES - 1)
    : distinctParticipants.value,
)
const overflowCount = computed(() => distinctParticipants.value.length - visibleParticipants.value.length)
const avatarParticipants = computed(() =>
  visibleParticipants.value.length > 0
    ? visibleParticipants.value
    : [{ id: '__anonymous__', name: '' }],
)
const avatarSize = computed(() => AVATAR_SIZE[resolvedSize.value])

useDevWarning(
  'CommentPin',
  '`participants` should contain at least one participant. Pass the lead participant for a single thread or every distinct participant for a group.',
  () => props.participants.length === 0,
)
useDevWarning(
  'CommentPin',
  '`threadCount` must be a finite positive integer. Invalid values fall back to 1.',
  () => !validThreadCount.value,
)
useDevWarning(
  'CommentPin',
  '`unreadCount` must be a finite non-negative integer no greater than `threadCount`. Invalid values are ignored and larger values are capped.',
  () => !validUnreadCount.value || props.unreadCount > resolvedThreadCount.value,
)
useDevWarning(
  'CommentPin',
  '`label` must be a non-empty accessible action name.',
  () => props.label.trim() === '',
)

function onClick(event: MouseEvent): void {
  if (props.isDisabled) {
    event.preventDefault()
    event.stopPropagation()
    return
  }
  emit('click', event)
}

function onKeyDown(event: KeyboardEvent): void {
  if (props.isDisabled && (event.key === 'Enter' || event.key === ' ')) {
    event.preventDefault()
    event.stopPropagation()
  }
}

defineExpose({ element: rootRef })
</script>

<template>
  <Tooltip
    :content="label"
    placement="above"
    :is-enabled="hasTooltip"
  >
    <button
      v-bind="buttonBind"
      :ref="setRootRef"
      type="button"
      class="astryx-comment-pin"
      :aria-label="label"
      :aria-disabled="isDisabled ? 'true' : undefined"
      :data-size="resolvedSize"
      :data-grouped="isGrouped ? 'grouped' : undefined"
      :data-unread="hasUnread ? 'unread' : undefined"
      :data-highlighted="isHighlighted ? 'highlighted' : undefined"
      :data-disabled="isDisabled ? 'disabled' : undefined"
      @click="onClick"
      @keydown="onKeyDown"
    >
      <span
        class="astryx-comment-pin__avatar-rail"
        :class="{ 'astryx-comment-pin__avatar-rail--grouped': isGrouped }"
        aria-hidden="true"
      >
        <AvatarGroup v-if="isGrouped" :size="avatarSize">
          <Avatar
            v-for="participant in avatarParticipants"
            :key="participant.id"
            :name="participant.name"
            :src="participant.src"
            :tooltip="false"
          />
          <AvatarGroupOverflow
            v-if="overflowCount > 0"
            :count="overflowCount"
            class="astryx-comment-pin__overflow"
          >
            <Icon icon="moreHorizontal" :size="OVERFLOW_ICON_SIZE[resolvedSize]" />
          </AvatarGroupOverflow>
        </AvatarGroup>
        <template v-else>
          <Avatar
            v-for="participant in avatarParticipants"
            :key="participant.id"
            :name="participant.name"
            :src="participant.src"
            :size="avatarSize"
            :tooltip="false"
          />
        </template>
      </span>
      <span
        v-if="hasUnread || isGrouped"
        class="astryx-comment-pin__trailing"
        aria-hidden="true"
      >
        <span v-if="isGrouped" class="astryx-comment-pin__count">{{ resolvedThreadCount }}</span>
        <span v-if="hasUnread" class="astryx-comment-pin__unread">
          <StatusDot variant="accent" label="" />
        </span>
      </span>
    </button>
  </Tooltip>
</template>
