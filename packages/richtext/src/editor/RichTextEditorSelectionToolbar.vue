<script setup lang="ts">
import type { BaseSelection, RangeSelection } from 'lexical'
import type { ComponentPublicInstance } from 'vue'
import type { InlineFormat, LinkContext, ToolbarState } from './useToolbarState.js'
import { HStack, ToggleButton, Toolbar, useLayer, useLayerTeleportTarget } from '@astryx-vue/core'
import { mergeRegister } from '@lexical/utils'
import {
  $getSelection,
  $isRangeSelection,
  $setSelection,
  COMMAND_PRIORITY_LOW,
  FORMAT_TEXT_COMMAND,
  KEY_DOWN_COMMAND,
} from 'lexical'
import { computed, onBeforeUnmount, shallowRef, useAttrs, watch } from 'vue'
import { CARET_LINE_MARKER_STYLE, isAnchorOutOfView, useCaretLineMarker } from './caretLineMarker.js'
import { useLexicalEditor, useLinkPluginOn } from './context.js'
import { $linkOf } from './linkEditing.js'
import { isComposingKey, isInsertLink, registerAltF10Entry } from './linkShortcuts.js'
import { useRichTextMessages } from './messages.js'
import { anchorBoxOf, measureSelection, useSelectionFacts } from './selectionToolbarHelpers.js'
import ToolbarIcon from './ToolbarIcon.vue'
import ToolbarLinkPopover from './ToolbarLinkPopover.vue'
import { useEditorFocusAndDrag } from './useEditorFocusAndDrag.js'
import { useToolbarLink } from './useToolbarLink.js'
import { INLINE_FORMATS } from './useToolbarState.js'
import '../../styles/richtext-selection-toolbar.css'

export interface RichTextEditorSelectionToolbarProps {
  /**
   * 通过本工具栏新建的链接是否在新标签页打开（写入 `target="_blank"` 与 `rel="noopener noreferrer"`）。
   * 建议与 `RichTextEditorToolbar` 的同名属性保持一致。
   * @default true
   */
  hasNewTabLinks?: boolean
}

defineOptions({ name: 'AstryxRichTextEditorSelectionToolbar', inheritAttrs: false })

const props = withDefaults(defineProps<RichTextEditorSelectionToolbarProps>(), {
  hasNewTabLinks: true,
})

const attrs = useAttrs()
const editor = useLexicalEditor()
const t = useRichTextMessages()
const isLinkOn = useLinkPluginOn()
const factsState = useSelectionFacts(editor)
const surfaceRef = shallowRef<HTMLDivElement | null>(null)
const linkAnchor = shallowRef<HTMLElement | null>(null)
const focus = useEditorFocusAndDrag(editor, surfaceRef)
const teleportTarget = useLayerTeleportTarget()
const placement = shallowRef<'above' | 'below'>('above')
const heldSelection = shallowRef<BaseSelection | null>(null)

const savedSelection = shallowRef<RangeSelection | null>(null)
const lastLinkContext = shallowRef<LinkContext>({ selectedText: '', url: '', isLink: false })
const linkStateAdapter = {
  savedSelection,
  lastLinkContext,
  readLinkContext(): LinkContext {
    editor.getEditorState().read(() => {
      const selection = $getSelection()
      if (!$isRangeSelection(selection))
        return
      const link = $linkOf(selection.anchor.getNode())
      savedSelection.value = selection.clone()
      lastLinkContext.value = {
        selectedText: selection.getTextContent(),
        url: link?.getURL() ?? '',
        isLink: link !== null,
      }
    })
    return lastLinkContext.value
  },
} as ToolbarState

const link = useToolbarLink({
  editor,
  state: linkStateAdapter,
  t,
  hasNewTabLinks: () => props.hasNewTabLinks,
  promptForUrl: () => undefined,
  getAnchor: () => linkAnchor.value,
})

const isShown = computed(() =>
  factsState.isEditable.value
  && factsState.facts.value != null
  && !focus.isDragging.value
  && (focus.isFocusWithin.value || link.isOpen.value),
)

const isTable = computed(() => factsState.facts.value?.isTable === true)
const hasLink = computed(() => isLinkOn.value && !isTable.value)
const container = computed(() => editor.getRootElement()?.parentElement ?? null)
const toolbarLabel = computed(() => t('selectionToolbar.label'))

const inlineLabels = computed<Record<InlineFormat, string>>(() => ({
  bold: t('toolbar.bold'),
  italic: t('toolbar.italic'),
  underline: t('toolbar.underline'),
  strikethrough: t('toolbar.strikethrough'),
  code: t('toolbar.inlineCode'),
}))

const forwardedAttrs = computed(() => {
  const { label: _label, ...rest } = attrs
  return rest
})

const layer = useLayer({
  mode: 'context',
  placement,
  alignment: 'center',
  gap: 8,
})

const isOutOfView = shallowRef(false)
function updateVisibility(): void {
  isOutOfView.value = isAnchorOutOfView(layer.anchorRef.value)
}

const markerRef = useCaretLineMarker(
  editor,
  () => {
    const current = factsState.facts.value
    const root = editor.getRootElement()
    if (current == null || root == null)
      return null
    const measured = measureSelection(editor, root, current)
    if (measured == null)
      return null
    const { box, placement: side } = anchorBoxOf(measured)
    placement.value = side
    return box
  },
  (el) => {
    layer.anchorRef.value = el
  },
  () => {
    updateVisibility()
    layer.reposition()
  },
)

function setSurfaceRef(el: Element | ComponentPublicInstance | null): void {
  const node = el instanceof HTMLDivElement ? el : null
  surfaceRef.value = node
  layer.contentRef.value = node
}

function captureSelection(): void {
  heldSelection.value = editor.getEditorState().read(() => $getSelection()?.clone() ?? null)
}

function returnToEditor(): void {
  const held = heldSelection.value
  heldSelection.value = null
  if (held != null) {
    editor.update(() => {
      $setSelection(held.clone())
    })
  }
  editor.getRootElement()?.focus({ preventScroll: true })
  editor.focus()
}

function onSurfaceFocus(event: FocusEvent): void {
  const from = event.relatedTarget
  if (from instanceof Node && editor.getRootElement()?.contains(from) === true)
    captureSelection()
}

function onSurfaceMouseDown(event: MouseEvent): void {
  if (!(event.target instanceof HTMLInputElement))
    event.preventDefault()
}

function onSurfaceKeydown(event: KeyboardEvent): void {
  if (event.key !== 'Escape' || event.defaultPrevented || isComposingKey(event))
    return
  event.preventDefault()
  returnToEditor()
}

function toggleInline(format: InlineFormat): void {
  editor.dispatchCommand(FORMAT_TEXT_COMMAND, format)
}

let stopKeys: (() => void) | null = null
let stopScroll: (() => void) | null = null
watch(surfaceRef, (surface) => {
  stopKeys?.()
  stopKeys = null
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
  stopKeys = mergeRegister(
    registerAltF10Entry(
      editor,
      () => {
        const toolbar = surface.querySelector('[role="toolbar"]')
        return (
          toolbar?.querySelector<HTMLElement>('[tabindex="0"]')
          ?? toolbar?.querySelector<HTMLElement>('button:not([disabled])')
          ?? null
        )
      },
      captureSelection,
    ),
    // Cmd/Ctrl+K 以低优先级注册：顶部工具栏与 LinkPopoverPlugin 优先响应。
    editor.registerCommand(
      KEY_DOWN_COMMAND,
      (event) => {
        if (!isLinkOn.value || factsState.facts.value?.isTable !== false || !isInsertLink(event))
          return false
        event.preventDefault()
        link.toggle()
        return true
      },
      COMMAND_PRIORITY_LOW,
    ),
  )
})
onBeforeUnmount(() => {
  stopKeys?.()
  stopKeys = null
  stopScroll?.()
  stopScroll = null
  layer.hide()
})
</script>

<template>
  <Teleport v-if="isShown && container != null" :to="container">
    <span :ref="markerRef" aria-hidden="true" :style="CARET_LINE_MARKER_STYLE" />
  </Teleport>
  <Teleport v-if="isShown && container != null" :to="teleportTarget">
    <!-- eslint-disable-next-line vue-a11y/no-static-element-interactions -- 处理选区工具栏的焦点保存、Escape 回退与防止编辑区失焦 -->
    <div
      v-show="!isOutOfView"
      :ref="setSurfaceRef"
      class="astryx-richtext-selection-toolbar"
      :style="layer.contentStyle.value"
      @focusin="onSurfaceFocus"
      @mousedown="onSurfaceMouseDown"
      @keydown="onSurfaceKeydown"
    >
      <Toolbar
        :label="toolbarLabel"
        size="sm"
        aria-keyshortcuts="Alt+F10"
        v-bind="forwardedAttrs"
      >
        <template #start>
          <HStack :gap="1" align="center">
            <ToggleButton
              v-for="format in INLINE_FORMATS"
              :key="format"
              :label="inlineLabels[format]"
              size="sm"
              is-icon-only
              :is-pressed="factsState.facts.value?.formats.has(format) ?? false"
              @pressed-change="toggleInline(format)"
            >
              <template #icon>
                <ToolbarIcon :name="format" />
              </template>
            </ToggleButton>
            <span v-if="hasLink" ref="linkAnchor" class="astryx-richtext-toolbar__link-anchor">
              <ToggleButton
                :label="t('toolbar.link')"
                size="sm"
                is-icon-only
                :is-pressed="factsState.facts.value?.isLink === true || link.isOpen.value"
                @pressed-change="link.toggle()"
              >
                <template #icon>
                  <ToolbarIcon name="link" />
                </template>
              </ToggleButton>
            </span>
          </HStack>
        </template>
      </Toolbar>
      <!-- 作为 Toolbar 的兄弟节点：避免被工具栏单一 roving tabindex 挡在 Tab 顺序外。 -->
      <ToolbarLinkPopover v-if="hasLink" :link="link" :anchor="linkAnchor" size="sm" />
    </div>
  </Teleport>
</template>
