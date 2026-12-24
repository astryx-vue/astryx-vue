<script setup lang="ts">
import type { MobileNavEmits, MobileNavProps, MobileNavSlots } from './types.js'
import { computed, inject, nextTick, onBeforeUnmount, onMounted, provide, ref, useAttrs, useId, useSlots, useTemplateRef, watch } from 'vue'
import { appShellDrawerFocusKey } from '../AppShell/appShellDrawerFocus.js'
import { focusForLastInputTemporarily, isFocusDetached } from '../composables/internal/focusReturn.js'
import { useScrollLock } from '../composables/internal/scrollLock.js'
import { useFocusTrap } from '../composables/useFocusTrap.js'
import { holdEntranceInput } from '../layer/holdEntranceInput.js'
import { provideLayerDepth } from '../layer/layerDepth.js'
import { resetLayerScopedContext } from '../layer/scopedProvide.js'
import { useComponentMessages } from '../locale/context.js'
import { navMessages } from '../locale/messages/nav.js'
import { reducesMotion } from '../motion/reducedMotionMark.js'
import { useScrollbars } from '../Scrollbars/useScrollbars.js'
import { deepActiveElement } from '../utils/flatTree.js'
import { resolveAutoSide } from './autoSide.js'
import { mobileNavCloseKey, mobileNavKey } from './context.js'
import { useMobileNavLayer } from './useMobileNavLayer.js'
import '../../styles/mobile-nav.css'

defineOptions({ name: 'AstryxMobileNav' })

const props = withDefaults(defineProps<Omit<MobileNavProps, 'isOpen'>>(), {
  side: 'auto',
  width: 320,
})

const emit = defineEmits<Omit<MobileNavEmits, 'update:isOpen'>>()
defineSlots<MobileNavSlots>()

const messages = useComponentMessages({ nav: navMessages })

// 抽屉内容是这一层的成员边界：外面组里的尺寸、禁用、选中值都不再算数。
resetLayerScopedContext()
provideLayerDepth()

const isOpen = defineModel<boolean>('isOpen', { default: false })
const dialogRef = ref<HTMLDialogElement | null>(null)
const bodyEl = useTemplateRef<HTMLElement>('body')
useScrollbars(bodyEl)
const resolvedSide = ref<'start' | 'end'>(props.side === 'start' ? 'start' : 'end')
const generatedId = `astryx-mobile-nav-${useId()}`
const dialogId = computed(() => props.id || generatedId)
const labelId = computed(() => `${dialogId.value}-label`)

const attrs = useAttrs()
const slots = useSlots()
const accessibleName = computed(() => props.label || props.header || messages.value.nav.mobileNav)
const closing = ref(false)
const trapEnabled = computed(() => isOpen.value || closing.value)
const hasTitle = computed(() => Boolean(slots.header) || Boolean(props.header))
/** 内容区地标和对话框同名：调用方写的 aria-labelledby 优先，其次是标题，再退回 aria-label。 */
const landmarkLabelledby = computed(() => (attrs['aria-labelledby'] as string | undefined) || (hasTitle.value ? labelId.value : undefined))
const sideIsStart = computed(() => resolvedSide.value === 'start')
const CLOSE_DELAY_MS = 300
let closeTimer: ReturnType<typeof setTimeout> | undefined
// 主指针是手指时，抽屉滑进来之前（最多 CLOSE_DELAY_MS）什么都点不到；关闭不挡。
let releaseEntrance: (() => void) | null = null

function releaseEntranceHold(): void {
  releaseEntrance?.()
  releaseEntrance = null
}

const shellFocus = inject(appShellDrawerFocusKey, null)
let openerEl: HTMLElement | null = null

useScrollLock(isOpen)
useFocusTrap({ container: dialogRef, isEnabled: trapEnabled })
provide(mobileNavKey, true)
provide(mobileNavCloseKey, () => setOpen(false))

function isFocusLostAfterClose(dialog: HTMLDialogElement, doc: Document): boolean {
  const active = doc.activeElement
  return isFocusDetached(doc) || (active != null && dialog.contains(active))
}

/**
 * 关闭抽屉并归还焦点。
 * 触发按钮仍连接且可见时优先还给它；若它被隐藏、禁用、移除，
 * 或在 AppShell 内因隐藏区域导致抽屉变空且没有可聚焦的打开者，则将焦点移至主内容区。
 */
function closeAndRestoreFocus(dialog: HTMLDialogElement): void {
  if (typeof dialog.close === 'function' && dialog.open)
    dialog.close()
  else
    dialog.removeAttribute('open')
  const opener = openerEl
  openerEl = null
  const doc = dialog.ownerDocument
  const isConnected = opener != null && opener !== doc.body && opener.isConnected
  if (
    isConnected
      ? opener.closest('[inert]') == null && opener.checkVisibility?.({ visibilityProperty: true }) !== false
      : shellFocus?.isDrawerEmpty() !== true
  ) {
    if (!isConnected)
      return
    opener.focus()
    if (!isFocusLostAfterClose(dialog, opener.ownerDocument))
      return
  }
  const main = shellFocus?.main() ?? doc.querySelector<HTMLElement>('[role="main"], main')
  if (main != null)
    focusForLastInputTemporarily(main)
}

const layer = useMobileNavLayer({
  getContainer: () => dialogRef.value,
  isOpen,
  onDismiss: () => setOpen(false),
})

/** 显式的 `side` 直接用；`auto` 按打开者的位置和文字方向算。 */
function resolveSide(): 'start' | 'end' {
  if (props.side === 'start' || props.side === 'end')
    return props.side
  return resolveAutoSide(dialogRef.value, dialogId.value)
}

function clearCloseTimer(): void {
  if (closeTimer !== undefined)
    clearTimeout(closeTimer)
  closeTimer = undefined
}

function finishClose(dialog: HTMLDialogElement): void {
  clearCloseTimer()
  closeAndRestoreFocus(dialog)
  closing.value = false
}

function syncDialog(open: boolean): void {
  const dialog = dialogRef.value
  if (!dialog)
    return
  releaseEntranceHold()
  if (open) {
    clearCloseTimer()
    closing.value = false
    if (!dialog.open) {
      openerEl = deepActiveElement(dialog.ownerDocument) as HTMLElement | null
      if (typeof dialog.showModal === 'function')
        dialog.showModal()
      else
        dialog.setAttribute('open', '')
    }
    releaseEntrance = holdEntranceInput(dialog, {
      entrance: dialog.querySelector('.astryx-mobile-nav__drawer'),
      capMs: CLOSE_DELAY_MS,
    })
    return
  }
  if (!dialog.open || reducesMotion(dialog)) {
    finishClose(dialog)
    return
  }
  closing.value = true
  clearCloseTimer()
  closeTimer = setTimeout(finishClose, CLOSE_DELAY_MS, dialog)
}

function setOpen(next: boolean): void {
  if (isOpen.value === next)
    return
  isOpen.value = next
  emit('openChange', next)
}

function onCancel(event: Event): void {
  // 从里面冒上来的 cancel（关掉文件选择器）不是关闭请求；平台自己的关闭请求发给 dialog 本身。
  if (event.target !== event.currentTarget)
    return
  event.preventDefault()
  if (!layer.shouldCloseOnCancel())
    return
  setOpen(false)
}

function onDialogClick(event: MouseEvent): void {
  if (event.target === dialogRef.value)
    setOpen(false)
}

watch(isOpen, (open) => {
  // 打开的那一帧就在对的那条边：在渲染之前、焦点还在打开者身上时算好。
  if (open)
    resolvedSide.value = resolveSide()
  // Keep the modal and its focus boundary alive while the exit animation runs.
  if (!open && dialogRef.value?.open && !reducesMotion(dialogRef.value))
    closing.value = true
  void nextTick(() => syncDialog(open))
}, { flush: 'pre' })

onMounted(() => {
  if (!isOpen.value)
    return
  resolvedSide.value = resolveSide()
  syncDialog(true)
})

onBeforeUnmount(() => {
  releaseEntranceHold()
  clearCloseTimer()
  const dialog = dialogRef.value
  if (dialog?.open)
    closeAndRestoreFocus(dialog)
  closing.value = false
})
</script>

<template>
  <!-- eslint-disable-next-line vue-a11y/click-events-have-key-events, vue-a11y/no-static-element-interactions -- 点在 dialog 自身上等于点遮罩；键盘用户走原生 cancel。 -->
  <dialog
    :id="dialogId"
    ref="dialogRef"
    class="astryx-mobile-nav astryx-layer"
    :class="[
      sideIsStart ? 'astryx-mobile-nav--start' : 'astryx-mobile-nav--end',
      { 'astryx-mobile-nav--closing': closing },
    ]"
    :style="{ '--astryx-mobile-nav-width': `${width}px` }"
    aria-modal="true"
    :aria-labelledby="$slots.header || header ? labelId : undefined"
    :aria-label="$slots.header || header ? undefined : accessibleName"
    @cancel="onCancel"
    @click="onDialogClick"
  >
    <div class="astryx-mobile-nav__drawer astryx-mobile-nav-drawer" :data-side="resolvedSide">
      <div class="astryx-mobile-nav__header" :class="{ 'astryx-mobile-nav__header--end': !$slots.header && !header }">
        <div v-if="$slots.header || header" :id="labelId" class="astryx-mobile-nav__title">
          <slot name="header">
            {{ header }}
          </slot>
        </div>
        <button type="button" class="astryx-mobile-nav__close" :aria-label="messages.nav.close" @click="setOpen(false)">
          <span class="astryx-mobile-nav__close-glyph" aria-hidden="true" />
        </button>
      </div>
      <!-- 模态对话框本身不是地标，抽屉里的内容区是导航地标，和对话框同名。 -->
      <nav
        ref="body"
        class="astryx-mobile-nav__body"
        :aria-labelledby="landmarkLabelledby"
        :aria-label="accessibleName"
      >
        <slot />
      </nav>
    </div>
  </dialog>
</template>
