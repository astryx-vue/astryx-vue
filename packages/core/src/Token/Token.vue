<script setup lang="ts">
import type { ComponentPublicInstance } from 'vue'
import type { TokenEmits, TokenProps, TokenSlots } from './types.js'
import { computed, inject, toRaw, useAttrs, useTemplateRef } from 'vue'
import { hasSlotContent } from '../composables/internal/slotContent.js'
import { hasInteractiveAncestor, useClickableContainer } from '../composables/useClickableContainer.js'
import { useInteractiveRole } from '../composables/useInteractiveRole.js'
import { usePressFeedback } from '../composables/usePressFeedback.js'
import { useResolvedLabelHidden } from '../composables/useResolvedLabelHidden.js'
import { isSafeUrl } from '../Link/safeUrl.js'
import { useLinkComponent } from '../LinkProvider/context.js'
import { useComponentMessages } from '../locale/context.js'
import { tokenMessages } from '../locale/messages/token.js'
import { disabledInteractionProps } from '../utils/disabledInteraction.js'
import { CUT_TEXT_PAGE_ALIGN_CLASS, cutTextDirection } from '../utils/textDirection.js'
import { tokenNamingKey } from './namingContext.js'
import { useTokenFocusHandoff } from './useTokenFocusHandoff.js'
import '../../styles/token.css'
import '../../styles/cut-text.css'
import '../../styles/visually-hidden-utility.css'

defineOptions({ name: 'AstryxToken', inheritAttrs: false })

const props = withDefaults(defineProps<TokenProps>(), {
  size: 'md',
  color: 'default',
  disabled: false,
  labelHidden: false,
  removable: false,
})

const emit = defineEmits<TokenEmits>()
defineSlots<TokenSlots>()

const attrs = useAttrs()
const messages = useComponentMessages({ token: tokenMessages })
/** 正名 isLabelHidden，旧名 labelHidden 任一为真就藏起文字。 */
const hideLabel = useResolvedLabelHidden(() => props.isLabelHidden, () => props.labelHidden)
const linkComponent = useLinkComponent()
/** 删除按钮、尾部插槽里的控件被手指按下时，Token 自己的动作不执行，所以 Token 不亮。 */
const press = usePressFeedback({ isContainer: true })
/** 删除按钮在自己的圆形底上画悬停和按压，按下去看得出落在哪里。 */
const removePress = usePressFeedback({ hasOverlay: false })
/** 有链接时用的根组件，没有 provider 时还是 `<a>`。危险协议退回普通锚点。 */
const safeHref = computed(() => {
  const href = props.href
  return href != null && href !== '' && isSafeUrl(href) ? href : undefined
})
const linkRoot = computed(() => {
  if (safeHref.value == null || linkComponent.value == null)
    return 'a'
  return toRaw(linkComponent.value)
})
const naming = inject(tokenNamingKey, null)
const rootRef = useTemplateRef<Element | ComponentPublicInstance>('root')
// 禁用会把路由链接换成普通 `<a>`，焦点跟到新元素上。
useTokenFocusHandoff(() => rootRef.value, () => props.disabled)
const removeLabel = computed(() => messages.value.token.remove(naming?.value.removeName ?? props.label))
const clickable = computed(() => attrs.onClick != null)
const linked = computed(() => safeHref.value != null)
const interactive = computed(() => clickable.value || linked.value || props.removable)
const rootIsLink = computed(() => linked.value && !props.removable)
/** 删除按钮旁边那个动作元素是什么，由 `useInteractiveRole` 统一排序。 */
const actionRole = useInteractiveRole({
  href: () => (props.removable ? safeHref.value : undefined),
  hasOnClick: () => clickable.value && !linked.value,
})
const actionIsLink = computed(() => actionRole.role.value === 'link')
const actionIsButton = computed(() => actionRole.role.value === 'button')
/** 禁用时不再用原生 disabled，改用可聚焦的 aria-disabled 加共用事件守卫。 */
const disabledInteraction = computed(() => props.disabled ? disabledInteractionProps() : undefined)
/**
 * 标签自己截短，所以只有一种文字的标签用它自己的方向：截短时保留开头，
 * `@alice`、`C++` 在右到左页面上也不会被重排。混排的标签沿用页面方向。
 */
const labelDir = computed(() => cutTextDirection(props.label))
const labelClass = computed(() => ({
  'is-hidden': hideLabel.value,
  [CUT_TEXT_PAGE_ALIGN_CLASS]: labelDir.value != null,
}))

/**
 * 命名、弹层和按下状态这几个属性要落在承担动作的元素上：
 * 可点击 token 落在里面的按钮上，其余结构落在根上。
 */
const ACTION_ARIA = new Set(['aria-label', 'aria-labelledby', 'aria-describedby', 'aria-haspopup', 'aria-expanded', 'aria-pressed'])

function ariaName(key: string): string {
  return /^aria[A-Z]/.test(key) ? key.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`) : key
}

const actionAria = computed(() => {
  if (!actionIsButton.value)
    return {}
  const own = Object.fromEntries(Object.entries(attrs).filter(([key]) => ACTION_ARIA.has(ariaName(key))))
  const actionName = naming?.value.actionName
  const hasCallerLabel = own['aria-label'] != null || own.ariaLabel != null
  const hasCallerLabelledBy = own['aria-labelledby'] != null || own.ariaLabelledby != null
  return !hasCallerLabel && !hasCallerLabelledBy && actionName ? { 'aria-label': actionName, ...own } : own
})

function callListener(listener: unknown, event: Event): void {
  if (typeof listener === 'function')
    listener(event)
  else if (Array.isArray(listener))
    listener.forEach(item => callListener(item, event))
}

/** 有地址的 token 也调用调用方的 click：链接本身就是它的动作。 */
function runLinkClick(event: MouseEvent): void {
  callListener(attrs.onClick, event)
}

function rootElement(): HTMLElement | null {
  const root = rootRef.value
  const element = root instanceof Element ? root : root?.$el
  return element instanceof HTMLElement ? element : null
}

const actionLinkRef = useTemplateRef<Element | ComponentPublicInstance>('actionLink')

/** 又是链接又能删的 token：点表面（图标、空白、尾部插槽里不是控件的地方）等于点里面的链接，中键和 Cmd/Ctrl 点击照样新开标签页。 */
const linkSurface = useClickableContainer({
  containerRef: computed(rootElement),
  interactiveRef: computed(() => {
    const link = actionLinkRef.value
    const element = link instanceof Element ? link : link?.$el
    return element instanceof HTMLElement ? element : null
  }),
  get href() {
    return safeHref.value
  },
  get disabled() {
    return props.disabled
  },
})

/** 可点的 token：点表面也调用 click；点在 token 自己的按钮或尾部插槽里的控件上，归那个控件，和按压的判断一致。 */
function runSurfaceClick(event: MouseEvent): void {
  const target = event.target
  const root = event.currentTarget
  if (props.disabled || !(target instanceof Element) || !(root instanceof Element))
    return
  if (target !== root && hasInteractiveAncestor(target, root))
    return
  callListener(attrs.onClick, event)
}

const rootAttrs = computed(() => {
  const own: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(attrs)) {
    if (key === 'onClick' || (actionIsButton.value && ACTION_ARIA.has(ariaName(key))))
      continue
    if (key === 'onKeydown' && rootIsLink.value && props.disabled)
      continue
    own[key] = value
  }
  if (interactive.value && !props.disabled)
    Object.assign(own, press.pressableProps)
  if (rootIsLink.value) {
    // 禁用的链接仍是可聚焦的链接，只是没有去处；Enter、空格不再触发，其余按键照常交给调用方。
    if (props.disabled)
      Object.assign(own, disabledInteractionProps(event => callListener(attrs.onKeydown, event)))
    else
      own.onClick = runLinkClick
  }
  else if (actionIsButton.value) {
    own.onClick = runSurfaceClick
  }
  else if (actionIsLink.value) {
    own.onClick = linkSurface.onClick
    own.onMouseup = (event: MouseEvent) => {
      callListener(attrs.onMouseup, event)
      linkSurface.onMouseUp(event)
    }
  }
  if (hideLabel.value && !actionIsButton.value && own['aria-label'] == null && own.ariaLabel == null)
    own['aria-label'] = props.label
  return own
})

function runClick(event: MouseEvent): void {
  if (props.disabled) {
    event.preventDefault()
    event.stopPropagation()
    return
  }
  callListener(attrs.onClick, event)
}

function onRemoveClick(event: MouseEvent): void {
  event.stopPropagation()
  if (props.disabled) {
    event.preventDefault()
    return
  }
  emit('remove', event)
}

function onKeydown(event: KeyboardEvent): void {
  if (props.disabled || !props.removable)
    return
  if (event.key !== 'Backspace' && event.key !== 'Delete')
    return
  event.preventDefault()
  event.stopPropagation()
  emit('remove', event)
}
</script>

<template>
  <component
    :is="rootIsLink ? (props.disabled ? 'a' : linkRoot) : 'span'"
    ref="root"
    v-bind="rootAttrs"
    class="astryx-token"
    :class="[`size-${props.size}`, { 'is-interactive': interactive, 'is-disabled': props.disabled }]"
    :data-color="props.color"
    :data-disabled="props.disabled || undefined"
    :href="rootIsLink && !props.disabled ? safeHref : undefined"
    :to="rootIsLink && !props.disabled && linkRoot !== 'a' ? safeHref : undefined"
    :role="rootIsLink && props.disabled ? 'link' : undefined"
    :aria-disabled="rootIsLink && props.disabled ? 'true' : undefined"
    :aria-description="props.description"
    :tabindex="rootIsLink && props.disabled ? 0 : undefined"
    @keydown="onKeydown"
  >
    <span v-if="$slots.icon" class="astryx-token-icon" aria-hidden="true">
      <slot name="icon" />
    </span>
    <component
      :is="props.disabled ? 'a' : linkRoot"
      v-if="actionIsLink"
      ref="actionLink"
      class="astryx-token-action"
      :href="props.disabled ? undefined : safeHref"
      :to="props.disabled || linkRoot === 'a' ? undefined : safeHref"
      :role="props.disabled ? 'link' : undefined"
      :aria-disabled="props.disabled || undefined"
      :tabindex="props.disabled ? 0 : undefined"
      v-bind="{ ...press.pressActionProps, ...(props.disabled ? disabledInteraction : { onClick: runLinkClick }) }"
    >
      <span class="astryx-token-label" :class="labelClass" :dir="labelDir">{{ props.label }}</span>
    </component>
    <button
      v-else-if="actionIsButton"
      type="button"
      class="astryx-token-action"
      v-bind="{ ...actionAria, ...disabledInteraction, ...press.pressActionProps }"
      :aria-disabled="props.disabled || undefined"
      @click="runClick"
    >
      <span class="astryx-token-label" :class="labelClass" :dir="labelDir">{{ props.label }}</span>
    </button>
    <span v-else class="astryx-token-label" :class="labelClass" :dir="labelDir">{{ props.label }}</span>
    <span v-if="hasSlotContent($slots.end) || hasSlotContent($slots.endContent)" class="astryx-token-end">
      <slot name="end">
        <slot name="endContent" />
      </slot>
    </span>
    <button
      v-if="props.removable"
      type="button"
      class="astryx-token-remove"
      :aria-label="removeLabel"
      :aria-disabled="props.disabled || undefined"
      v-bind="{ ...removePress.pressableProps, ...disabledInteraction }"
      @click="onRemoveClick"
    >
      <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M12 4L4 12M4 4L12 12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
      </svg>
    </button>
  </component>
</template>
