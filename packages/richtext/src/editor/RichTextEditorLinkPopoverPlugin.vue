<script setup lang="ts">
import type { ComponentPublicInstance } from 'vue'
import type { CaretLink, LinkTarget } from './linkPopoverHelpers.js'
import { HStack, Icon, IconButton, Link, StackItem, Text, useDismiss, useLayer, useLayerTeleportTarget } from '@astryx-vue/core'
import { mergeRegister } from '@lexical/utils'
import { COMMAND_PRIORITY_HIGH, KEY_DOWN_COMMAND } from 'lexical'
import { computed, onBeforeUnmount, shallowRef, useAttrs, watch } from 'vue'
import { isOpenableUrl } from '../linkUtils.js'
import { CARET_LINE_MARKER_STYLE, isAnchorOutOfView, useCaretLineMarker } from './caretLineMarker.js'
import { useLexicalEditor } from './context.js'
import { displayUrl, openLinkInNewTab, removeLinkAt, setLinkUrlAt } from './linkEditing.js'
import LinkForm from './LinkForm.vue'
import {
  caretLineBox,
  EDIT_LINK_PATH,
  followLinkClicks,
  REMOVE_LINK_PATH,
  useCaretLinkFacts,
} from './linkPopoverHelpers.js'
import { isInsertLink, registerAltF10Entry } from './linkShortcuts.js'
import { useRichTextMessages } from './messages.js'
import { useEditorFocusAndDrag } from './useEditorFocusAndDrag.js'
import '../../styles/richtext-link-popover.css'

export interface RichTextEditorLinkPopoverPluginProps {
  /**
   * 通过浮层编辑后的链接是否在新标签页打开（写入 `target="_blank"` 与 `rel="noopener noreferrer"`）。
   * 关闭时移除这两个属性。
   * @default true
   */
  hasNewTabLinks?: boolean
}

defineOptions({ name: 'AstryxRichTextEditorLinkPopoverPlugin', inheritAttrs: false })

const props = withDefaults(defineProps<RichTextEditorLinkPopoverPluginProps>(), {
  hasNewTabLinks: true,
})

const attrs = useAttrs()
const editor = useLexicalEditor()
const t = useRichTextMessages()
const facts = useCaretLinkFacts(editor)
const popoverRef = shallowRef<HTMLDivElement | null>(null)
const focus = useEditorFocusAndDrag(editor, popoverRef)
const teleportTarget = useLayerTeleportTarget()

interface EditingState extends LinkTarget {
  readonly visit: object
  readonly focusEntry: object
}

const dismissed = shallowRef<object | null>(null)
const editing = shallowRef<EditingState | null>(null)
const draftUrl = shallowRef('')
const draftError = shallowRef('')

const editingTarget = computed<EditingState | null>(() => {
  const current = editing.value
  const caret = facts.caret.value
  if (
    current != null
    && facts.isEditable.value
    && caret?.visit === current.visit
    && focus.focusEntry.value === current.focusEntry
  ) {
    return current
  }
  return null
})

const caretTarget = computed<CaretLink | null>(() => {
  const caret = facts.caret.value
  if (
    facts.isEditable.value
    && focus.isFocusWithin.value
    && !focus.isDragging.value
    && caret != null
    && caret.visit !== dismissed.value
  ) {
    return caret
  }
  return null
})

const target = computed<LinkTarget | null>(() => editingTarget.value ?? caretTarget.value)
const isEditing = computed(() => editingTarget.value != null)
const container = computed(() => facts.root.value?.parentElement ?? null)
const isOpenable = computed(() => target.value != null && isOpenableUrl(target.value.url))

const openLabel = computed(() => t('linkPopover.openInNewTab'))
const editLabel = computed(() => t('linkPopover.edit'))
const removeLabel = computed(() => t('link.remove'))

const forwardedAttrs = computed(() => {
  const { role: _role, 'aria-label': _label, ...rest } = attrs
  return rest
})

function beginEdit(caret: CaretLink, entry: object): void {
  draftUrl.value = caret.url
  draftError.value = ''
  editing.value = { ...caret, focusEntry: entry }
}

function editCaretLink(): boolean {
  const caret = facts.caret.value
  const entry = focus.focusEntry.value
  if (!facts.isEditable.value || caret == null || entry == null)
    return false
  beginEdit(caret, entry)
  return true
}

function startEditFromButton(): void {
  const caret = facts.caret.value
  const entry = focus.focusEntry.value
  if (caret != null && entry != null)
    beginEdit(caret, entry)
}

function returnToEditor(): void {
  editor.getRootElement()?.focus({ preventScroll: true })
  editor.focus()
}

function finishEdit(): void {
  editing.value = null
  draftError.value = ''
  returnToEditor()
}

function close(): void {
  if (editingTarget.value != null) {
    editing.value = null
    draftError.value = ''
  }
  else if (facts.caret.value != null) {
    dismissed.value = facts.caret.value.visit
  }
  returnToEditor()
}

function applyEdit(): boolean {
  const current = editingTarget.value
  if (current == null)
    return false
  if (!setLinkUrlAt(editor, current.key, draftUrl.value, { hasNewTabLinks: props.hasNewTabLinks })) {
    draftError.value = t('link.invalidUrl')
    return false
  }
  finishEdit()
  return true
}

function onDraftUrlChange(next: string): void {
  draftUrl.value = next
  draftError.value = ''
}

function removeCurrent(): void {
  const current = target.value
  if (current == null)
    return
  removeLinkAt(editor, current.key)
  editing.value = null
  draftError.value = ''
  returnToEditor()
}

function onSurfaceMouseDown(event: MouseEvent): void {
  if (!(event.target instanceof HTMLInputElement))
    event.preventDefault()
}

// 始终挂载 Cmd/Ctrl+点击 与 Cmd/Ctrl+K：浮层收起或被 Escape 抑制时依然生效。
let detachClick: (() => void) | null = null
const stopShortcuts = mergeRegister(
  editor.registerRootListener((root) => {
    detachClick?.()
    detachClick = root == null ? null : followLinkClicks(editor, root)
  }),
  () => {
    detachClick?.()
    detachClick = null
  },
  editor.registerCommand(
    KEY_DOWN_COMMAND,
    (event) => {
      if (!isInsertLink(event) || !editCaretLink())
        return false
      event.preventDefault()
      return true
    },
    COMMAND_PRIORITY_HIGH,
  ),
)
onBeforeUnmount(stopShortcuts)

const layer = useLayer({
  mode: 'context',
  placement: 'below',
  alignment: 'start',
  gap: 4,
})

const isOutOfView = shallowRef(false)
function updateVisibility(): void {
  isOutOfView.value = isAnchorOutOfView(layer.anchorRef.value)
}

const markerRef = useCaretLineMarker(
  editor,
  () => {
    const current = target.value
    return current == null ? null : caretLineBox(editor, current.key)
  },
  (el) => {
    layer.anchorRef.value = el
  },
  () => {
    updateVisibility()
    layer.reposition()
  },
)

function setPopoverRef(el: Element | ComponentPublicInstance | null): void {
  const node = el instanceof HTMLDivElement ? el : null
  popoverRef.value = node
  layer.contentRef.value = node
}

let stopAltF10: (() => void) | null = null
let stopScroll: (() => void) | null = null
watch(popoverRef, (surface) => {
  stopAltF10?.()
  stopAltF10 = null
  stopScroll?.()
  stopScroll = null
  if (surface == null) {
    isOutOfView.value = false
    layer.hide()
    return
  }
  layer.show()
  updateVisibility()
  if (typeof window !== 'undefined') {
    window.addEventListener('scroll', updateVisibility, true)
    stopScroll = () => window.removeEventListener('scroll', updateVisibility, true)
  }
  stopAltF10 = registerAltF10Entry(editor, () =>
    surface.querySelector<HTMLElement>('a[href], button:not([disabled]), input'))
})
onBeforeUnmount(() => {
  stopAltF10?.()
  stopAltF10 = null
  stopScroll?.()
  stopScroll = null
  layer.hide()
})

// 仅接管 Escape，不接管指针点外：点编辑器正文时选区变化会自动关闭浮层，点链接自身不应先闪关再开。
useDismiss({
  container: popoverRef,
  isEnabled: computed(() => target.value != null),
  dismissOnPointerOutside: false,
  onDismiss: close,
})
</script>

<template>
  <Teleport v-if="target != null && container != null" :to="container">
    <span :ref="markerRef" aria-hidden="true" :style="CARET_LINE_MARKER_STYLE" />
  </Teleport>
  <Teleport v-if="target != null && container != null" :to="teleportTarget">
    <!-- eslint-disable-next-line vue-a11y/no-static-element-interactions -- mousedown 仅用于阻止编辑区失焦与保留选区 -->
    <div
      v-show="!isOutOfView"
      :ref="setPopoverRef"
      role="group"
      :aria-label="t('linkPopover.label')"
      aria-keyshortcuts="Alt+F10"
      class="astryx-richtext-link-popover"
      :data-editing="isEditing ? '' : undefined"
      :style="layer.contentStyle.value"
      v-bind="forwardedAttrs"
      @mousedown="onSurfaceMouseDown"
    >
      <LinkForm
        v-if="isEditing"
        :key="target.key"
        :url="draftUrl"
        :error="draftError"
        is-editing
        has-auto-focus
        size="sm"
        :on-apply="applyEdit"
        @update:url="onDraftUrlChange"
        @remove="removeCurrent"
        @cancel="finishEdit"
      />
      <HStack v-else :gap="1" align="center">
        <StackItem size="fill">
          <Link
            v-if="isOpenable"
            :href="target.url"
            target="_blank"
            rel="noopener noreferrer"
            :tooltip="target.url"
            is-standalone
            class="astryx-richtext-link-popover__address"
            @click.prevent="openLinkInNewTab(target.url)"
          >
            {{ displayUrl(target.url) }}
          </Link>
          <Text v-else :max-lines="1">
            {{ target.url }}
          </Text>
        </StackItem>
        <IconButton
          v-if="isOpenable"
          :label="openLabel"
          variant="ghost"
          size="sm"
          :tooltip="openLabel"
          @click="openLinkInNewTab(target.url)"
        >
          <Icon icon="externalLink" />
        </IconButton>
        <IconButton
          :label="editLabel"
          variant="ghost"
          size="sm"
          :tooltip="editLabel"
          @click="startEditFromButton"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path :d="EDIT_LINK_PATH" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </IconButton>
        <IconButton
          :label="removeLabel"
          variant="ghost"
          size="sm"
          :tooltip="removeLabel"
          @click="removeCurrent"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path :d="REMOVE_LINK_PATH" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </IconButton>
      </HStack>
    </div>
  </Teleport>
</template>
