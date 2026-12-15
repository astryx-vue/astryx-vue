<script setup lang="ts">
import type { TreeListDensity, TreeListItemData, TreeListVariant } from './types.js'
import { computed, toRaw, useId, useTemplateRef } from 'vue'
import Badge from '../Badge/Badge.vue'
import { useFocusAcrossSwap } from '../composables/internal/focusAcrossSwap.js'
import { hasInteractiveAncestor } from '../composables/useClickableContainer.js'
import { usePressFeedback } from '../composables/usePressFeedback.js'
import { isIconGlyph } from '../Icon/glyphs.js'
import Icon from '../Icon/Icon.vue'
import { useIndicator } from '../Indicator/useIndicator.js'
import { linkRel } from '../Link/linkRel.js'
import { useLinkComponent } from '../LinkProvider/context.js'
import { useComponentMessages } from '../locale/context.js'
import { treeListMessages } from '../locale/messages/tree-list.js'
import { consumeWhileDisabled } from '../utils/disabledInteraction.js'
import { isSafeUrl } from '../utils/safeUrl.js'
import '../../styles/tree-list.css'

defineOptions({ name: 'AstryxTreeListItem' })

const props = defineProps<{
  item: TreeListItemData
  density: TreeListDensity
  variant: TreeListVariant
  nestedLevel: number
  isLast: boolean
  ancestorsIsLast: boolean[]
  expanded: Record<string, boolean>
  exitingIds: ReadonlySet<string>
  /** 这一行在正在播放收起退场的子组里：已经不算树里的行了。 */
  isLeaving?: boolean
  hasExpandableItems: boolean
  tabbableId?: string
  posInSet: number
  setSize: number
}>()

const emit = defineEmits<{ toggle: [id: string] }>()
const rowElement = useTemplateRef<HTMLElement>('row')
useFocusAcrossSwap(() => rowElement.value, '.astryx-tree-list__action', () => props.item.isDisabled === true)
const messages = useComponentMessages({ treeList: treeListMessages })
const linkComponent = useLinkComponent()
const labelId = useId()
const descriptionId = useId()
/** 有链接时用的根组件，没有 provider 时还是 `<a>`。 */
const linkRoot = computed(() => (linkComponent.value == null ? 'a' : toRaw(linkComponent.value)))
const safeHref = computed(() => {
  const href = props.item.href
  return href != null && href !== '' && isSafeUrl(href) ? href : undefined
})
/** 新窗口打开时补上和列表行相同的关系标记。 */
const resolvedRel = computed(() => linkRel(props.item.target, undefined))

const hasChildren = computed(() => (props.item.children?.length ?? 0) > 0)
const isExpanded = computed(() => hasChildren.value && props.expanded[props.item.id] === true)
/** 收起了、子组还在播放退场：子组继续渲染。 */
const isExiting = computed(() => hasChildren.value && !isExpanded.value && props.exitingIds.has(props.item.id))
const reservesChevron = computed(() => !hasChildren.value && props.hasExpandableItems)
const indent = computed(() => reservesChevron.value
  ? `calc(${props.nestedLevel} * var(--tree-list-indent) + var(--astryx-spacing-4, 16px) + var(--astryx-spacing-2, 8px))`
  : `calc(${props.nestedLevel} * var(--tree-list-indent))`)
const childAncestors = computed(() => [...props.ancestorsIsLast, props.isLast])

/** 引导线列的起点：以 16px 箭头的中心为中线，让 20px 的列居中，再加上行 8px 的内边距。 */
const branchMargin = 'calc(var(--astryx-spacing-2, 8px) + var(--astryx-spacing-4, 16px) / 2 - var(--astryx-spacing-5, 20px) / 2)'

function branchOffset(level: number) {
  return `calc(${branchMargin} + ${level} * var(--tree-list-indent))`
}

function onRowClick(event: MouseEvent) {
  if (props.item.isDisabled)
    return
  // 点在行里的控件（行自己的按钮或链接、尾部的按钮、展开摘要、可编辑文字……）上，
  // 或者打开着的 Tooltip、HoverCard 里，点击归它们自己。
  const target = event.target
  const row = event.currentTarget as Element
  if (target instanceof Element && target !== row && hasInteractiveAncestor(target, row))
    return
  if (props.item.onClick)
    props.item.onClick(event)
  else if (hasChildren.value)
    emit('toggle', props.item.id)
  else if (safeHref.value)
    (event.currentTarget as HTMLElement).querySelector<HTMLElement>('.astryx-tree-list__action')?.click()
}

function onToggle(event: MouseEvent) {
  if (consumeWhileDisabled(event, props.item.isDisabled === true))
    return
  event.stopPropagation()
  emit('toggle', props.item.id)
}

function onActionClick(event: MouseEvent) {
  if (consumeWhileDisabled(event, props.item.isDisabled === true))
    return
  props.item.onClick?.(event)
}

function onLinkClick(event: MouseEvent) {
  if (props.item.isDisabled)
    event.preventDefault()
  consumeWhileDisabled(event, props.item.isDisabled === true)
}

// 主题可以用名为 `tree-disclosure` 的指示图形换掉展开箭头；它自己画展开和收起两种状态，所以不再旋转。
const ThemeDisclosure = useIndicator('tree-disclosure')

const press = usePressFeedback({ isContainer: true })
/** 整行点下去是展开收起（没有自己的点击）：这时箭头按钮做的是同一件事，按它也算按这一行。 */
const chevronPress = computed(() => (props.item.onClick == null ? press.pressActionProps : {}))
const rowPress = computed(() => {
  const interactive = props.item.onClick != null || safeHref.value != null || hasChildren.value
  return interactive && props.item.isDisabled !== true ? press.pressableProps : {}
})
</script>

<template>
  <li
    class="astryx-tree-list__item"
    :class="item.className"
    role="treeitem"
    :data-tree-id="item.id"
    :data-tree-disabled="item.isDisabled ? 'true' : undefined"
    :data-tree-exiting="isLeaving ? '' : undefined"
    :style="item.style"
    :aria-level="nestedLevel + 1"
    :aria-posinset="posInSet"
    :aria-setsize="setSize"
    :aria-selected="item.isSelected || undefined"
    :aria-disabled="item.isDisabled || undefined"
    :aria-expanded="hasChildren ? isExpanded : undefined"
    :aria-labelledby="labelId"
    :aria-describedby="item.description ? descriptionId : undefined"
    :tabindex="item.id === tabbableId ? 0 : -1"
  >
    <template v-if="variant === 'lineGuides'">
      <span
        v-for="(ancestorIsLast, level) in ancestorsIsLast"
        v-show="!ancestorIsLast && level !== nestedLevel - 1"
        :key="level"
        class="astryx-tree-list__guide"
        :style="{ insetInlineStart: branchOffset(level) }"
      >
        <span class="astryx-tree-list__guide-line" data-span="full" />
      </span>
      <span
        v-if="nestedLevel > 0"
        class="astryx-tree-list__guide"
        :style="{ insetInlineStart: branchOffset(nestedLevel - 1) }"
      >
        <span class="astryx-tree-list__guide-line" :data-span="isLast ? 'last' : 'full'" />
      </span>
    </template>
    <div ref="row" class="astryx-tree-list__row">
      <!-- eslint-disable-next-line vue-a11y/click-events-have-key-events, vue-a11y/no-static-element-interactions -- 键盘由外层 role="tree" 处理，这一层只接指针点击。 -->
      <div
        class="astryx-tree-list__content"
        :data-density="density"
        :data-selected="item.isSelected || undefined"
        :data-disabled="item.isDisabled || undefined"
        :data-interactive="(item.onClick != null || safeHref != null || hasChildren) || undefined"
        :style="{ '--_tree-indent': indent }"
        v-bind="rowPress"
        @click="onRowClick"
      >
        <div class="astryx-tree-list__indented">
          <button
            v-if="hasChildren"
            type="button"
            class="astryx-tree-list__chevron"
            data-tree-toggle=""
            :data-state="isExpanded ? 'expanded' : 'collapsed'"
            :aria-expanded="isExpanded"
            :aria-label="messages.treeList.toggleChildren"
            :aria-disabled="item.isDisabled || undefined"
            tabindex="-1"
            v-bind="chevronPress"
            @click="onToggle"
            @keydown="consumeWhileDisabled($event, item.isDisabled === true)"
          >
            <component :is="ThemeDisclosure" v-if="ThemeDisclosure" :state="isExpanded ? 'expanded' : 'collapsed'" />
            <Icon v-else icon="chevronRight" size="sm" color="inherit" />
          </button>
          <span v-if="item.startContent" class="astryx-tree-list__start">
            <component :is="item.startContent" />
          </span>
          <span v-else-if="item.icon" class="astryx-tree-list__start">
            <Icon v-if="isIconGlyph(item.icon)" :icon="item.icon" size="sm" />
            <span v-else class="astryx-tree-list__icon">
              <i :class="item.icon" aria-hidden="true" />
            </span>
          </span>
          <component
            :is="item.isDisabled ? 'a' : linkRoot"
            v-if="safeHref"
            class="astryx-tree-list__action"
            v-bind="press.pressActionProps"
            :role="item.isDisabled ? 'link' : undefined"
            :href="item.isDisabled ? undefined : safeHref"
            :to="item.isDisabled || linkRoot === 'a' ? undefined : safeHref"
            :target="item.isDisabled ? undefined : item.target"
            :rel="item.isDisabled ? undefined : resolvedRel"
            :aria-labelledby="labelId"
            :aria-describedby="item.description ? descriptionId : undefined"
            :aria-disabled="item.isDisabled || undefined"
            tabindex="-1"
            @click="onLinkClick"
            @keydown="consumeWhileDisabled($event, item.isDisabled === true)"
          >
            <span :id="labelId" class="astryx-tree-list__label">{{ item.label }}</span>
            <span v-if="item.description" :id="descriptionId" class="astryx-tree-list__description">{{ item.description }}</span>
          </component>
          <button
            v-else-if="item.onClick"
            type="button"
            class="astryx-tree-list__action"
            v-bind="press.pressActionProps"
            :aria-labelledby="labelId"
            :aria-describedby="item.description ? descriptionId : undefined"
            :aria-disabled="item.isDisabled || undefined"
            tabindex="-1"
            @click="onActionClick"
            @keydown="consumeWhileDisabled($event, item.isDisabled === true)"
          >
            <span :id="labelId" class="astryx-tree-list__label">{{ item.label }}</span>
            <span v-if="item.description" :id="descriptionId" class="astryx-tree-list__description">{{ item.description }}</span>
          </button>
          <span v-else class="astryx-tree-list__main">
            <span :id="labelId" class="astryx-tree-list__label">{{ item.label }}</span>
            <span v-if="item.description" :id="descriptionId" class="astryx-tree-list__description">{{ item.description }}</span>
          </span>
          <span v-if="item.endContent" class="astryx-tree-list__end">
            <component :is="item.endContent" />
          </span>
          <span v-else-if="item.badge || item.endIcon" class="astryx-tree-list__end">
            <Badge v-if="item.badge">{{ item.badge }}</Badge>
            <Icon v-else-if="item.endIcon && isIconGlyph(item.endIcon)" :icon="item.endIcon" size="sm" />
            <span v-else-if="item.endIcon" class="astryx-tree-list__icon">
              <i :class="item.endIcon" aria-hidden="true" />
            </span>
          </span>
        </div>
      </div>
    </div>
    <ul v-if="hasChildren && (isExpanded || isExiting)" class="astryx-tree-list__group" role="group">
      <TreeListItem
        v-for="(child, index) in item.children"
        :key="child.id"
        :item="child"
        :density="density"
        :variant="variant"
        :nested-level="nestedLevel + 1"
        :is-last="index === (item.children?.length ?? 1) - 1"
        :ancestors-is-last="childAncestors"
        :expanded="expanded"
        :exiting-ids="exitingIds"
        :is-leaving="isLeaving || isExiting"
        :has-expandable-items="hasExpandableItems"
        :tabbable-id="tabbableId"
        :pos-in-set="index + 1"
        :set-size="item.children?.length ?? 0"
        @toggle="emit('toggle', $event)"
      />
    </ul>
  </li>
</template>
