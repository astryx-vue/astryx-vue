<script setup lang="ts">
import type { DropdownMenuOption, OverflowListCollapsedItem, OverflowListItem } from '@astryx-vue/core'
import type { Component } from 'vue'
import type { CommentActionId } from './commentActionLookup.js'
import type { CommentReactionOption } from './types.js'
import type { AnyComment } from './utils.js'
import {
  Button,
  commentsMessages,
  DropdownMenu,
  HStack,
  Icon,
  IconButton,
  OverflowList,
  Popover,
  Text,
  Tooltip,
  useClipboard,
  useComponentMessages,
} from '@astryx-vue/core'
import { useFocusAcrossSwap } from '@astryx-vue/core/internal/touch'
import { computed, h, nextTick, ref } from 'vue'
import { commentMoreMenuTrigger, CommentOverflowItem, visibleCommentAction } from './commentActionLookup.js'
import { reactionDescription } from './i18n.js'
import { CommentIcon } from './icons.js'
import { commentAnchorId, toElement } from './utils.js'

defineOptions({ name: 'AstryxCommentActions' })

const props = defineProps<{
  canCopyLink: boolean
  canReact: boolean
  canReply: boolean
  comment: AnyComment
  isBusy: boolean
  menuItems: readonly DropdownMenuOption[]
  menuLabel: string
  options: readonly CommentReactionOption[]
  resolveAction?: ResolveAction
}>()

const emit = defineEmits<{
  openChange: [isOpen: boolean]
  react: [comment: AnyComment, key: string, option?: CommentReactionOption]
  reply: []
}>()

export interface ResolveAction { kind: 'resolve' | 'reopen', onClick: () => void }

const messages = useComponentMessages({ comments: commentsMessages })
const { copy: copyToClipboard, isCopied: isLinkCopied, isFailed: isLinkFailed } = useClipboard({
  announceFailure: () => messages.value.comments.linkCopyFailed,
})
const isLinkTooltipOpen = ref(false)
const isPickerOpen = ref(false)
const cluster = ref<HTMLElement | null>(null)
/** 头部放不下、收进更多菜单的操作。 */
const collapsed = ref<ReadonlySet<CommentActionId>>(new Set())

function setClusterRef(el: unknown): void {
  cluster.value = toElement(el)
}

function hasFocus(element: HTMLElement): boolean {
  return (element.getRootNode() as Document | ShadowRoot).activeElement === element
}

function visibleResolveControl(): HTMLElement | null {
  return visibleCommentAction(cluster.value, 'resolve') ?? visibleCommentAction(cluster.value, 'reopen')
}

// 宿主的更新把「标记为已解决」换成「重新打开」，反过来也一样；头部变窄变宽时它们也会收进或移出更多菜单。
// 按下的控件有焦点时，替换上来的头部按钮接着拿焦点。更多菜单的按钮拿着焦点（从菜单里选了一项）
// 而菜单空了离开页面时，同样交给头部替换上来的按钮。没有按钮接手时（替换项进了已在页面上的更多菜单），
// 交给头部里放着这个操作的控件。
useFocusAcrossSwap(
  () => {
    const trigger = commentMoreMenuTrigger(cluster.value)
    return trigger != null && hasFocus(trigger) ? trigger : visibleResolveControl()
  },
  null,
  () => `${props.resolveAction?.kind ?? ''}|${[...collapsed.value].join(',')}`,
  { getFallbackTarget: () => visibleResolveControl() ?? commentMoreMenuTrigger(cluster.value) },
)
const href = computed(() => `#${commentAnchorId(props.comment.id)}`)
const linkLabel = computed(() => {
  if (isLinkFailed.value)
    return messages.value.comments.linkCopyFailed
  return isLinkCopied.value ? messages.value.comments.linkCopied : messages.value.comments.copyLink
})
const isLinkInMenu = computed(() => props.menuItems.length > 0)
const resolveLabel = computed(() => messages.value.comments.resolve)
const reopenLabel = computed(() => messages.value.comments.reopen)
const replyLabel = computed(() => messages.value.comments.reply)
const addReactionLabel = computed(() => messages.value.comments.addReaction)

async function copyCommentLink(): Promise<void> {
  await copyToClipboard(new URL(href.value, window.location.href).href)
}

function changePicker(isOpen: boolean): void {
  isPickerOpen.value = isOpen
  emit('openChange', isOpen)
}

async function pickReaction(option: CommentReactionOption): Promise<void> {
  emit('react', props.comment, option.key, option)
  changePicker(false)
  await nextTick()
  const root = cluster.value
  ;(visibleCommentAction(root, 'react') ?? commentMoreMenuTrigger(root))?.focus()
}

/** 头部的操作按顺序排；放不下时从末尾收起，复制链接最先，标记为已解决或重新打开最后。 */
const overflowItems = computed<OverflowListItem[]>(() => {
  const items: OverflowListItem[] = []
  const resolve = props.resolveAction
  if (resolve != null)
    items.push({ id: resolve.kind, label: resolve.kind === 'resolve' ? resolveLabel.value : reopenLabel.value })
  if (props.canReact)
    items.push({ id: 'react', label: addReactionLabel.value })
  if (props.canReply)
    items.push({ id: 'reply', label: replyLabel.value })
  if (props.canCopyLink && !isLinkInMenu.value)
    items.push({ id: 'link', label: linkLabel.value })
  return items
})

function changeOverflow(entries: OverflowListCollapsedItem[]): void {
  const next = new Set(entries.map(entry => entry.item.id as CommentActionId))
  collapsed.value = next
  if (next.has('react') && isPickerOpen.value)
    changePicker(false)
}

function iconOf(render: () => unknown): Component {
  return render as Component
}

const linkIcon = computed(() => iconOf(() => isLinkFailed.value
  ? h(Icon, { icon: 'close', color: 'secondary' })
  : isLinkCopied.value
    ? h(Icon, { icon: 'check', color: 'secondary' })
    : h(CommentIcon, { name: 'copyLink' })))

const menuOptions = computed<DropdownMenuOption[]>(() => {
  const isCollapsed = (action: CommentActionId) => collapsed.value.has(action)
  const collapsedItems: DropdownMenuOption[] = []
  const resolve = props.resolveAction
  if (resolve != null && isCollapsed(resolve.kind)) {
    collapsedItems.push({
      id: resolve.kind,
      label: resolve.kind === 'resolve' ? resolveLabel.value : reopenLabel.value,
      icon: resolve.kind === 'resolve' ? iconOf(() => h(CommentIcon, { name: 'resolve' })) : undefined,
      isDisabled: props.isBusy,
      onClick: resolve.onClick,
    })
  }
  if (props.canReply && isCollapsed('reply')) {
    collapsedItems.push({
      id: 'reply',
      label: replyLabel.value,
      icon: iconOf(() => h(CommentIcon, { name: 'reply' })),
      isDisabled: props.isBusy,
      onClick: () => emit('reply'),
    })
  }
  const copyLinkItem: DropdownMenuOption = {
    id: 'copy-link',
    label: linkLabel.value,
    icon: linkIcon.value,
    onClick: () => { void copyCommentLink() },
  }
  // 已经有更多菜单的评论把复制链接放在菜单里；其余评论里它是头部按钮，头部放不下时才收进菜单。
  if (props.canCopyLink && !isLinkInMenu.value && isCollapsed('link'))
    collapsedItems.push(copyLinkItem)
  if (props.canReact && isCollapsed('react')) {
    collapsedItems.push({
      type: 'section',
      id: 'react',
      title: addReactionLabel.value,
      items: props.options.map(option => ({
        id: `react-${option.key}`,
        label: reactionDescription(messages.value.comments, option),
        icon: iconOf(() => h(Text, { as: 'span', type: 'body' }, () => option.label)),
        isDisabled: props.isBusy,
        onClick: () => emit('react', props.comment, option.key, option),
      })),
    })
  }
  const ownItems: DropdownMenuOption[] = [
    ...(props.canCopyLink && isLinkInMenu.value ? [copyLinkItem] : []),
    ...props.menuItems,
  ]
  return [
    ...collapsedItems,
    ...(collapsedItems.length > 0 && ownItems.length > 0 ? [{ type: 'divider' as const }] : []),
    ...ownItems,
  ]
})

const moreButton = computed(() => ({
  label: props.menuLabel,
  variant: 'ghost' as const,
  size: 'sm' as const,
  isIconOnly: true,
  icon: 'moreHorizontal',
  isDisabled: props.isBusy,
  tooltip: props.menuLabel,
}))
</script>

<template>
  <HStack
    :ref="setClusterRef"
    :gap="0.5"
    align="center"
    width="100%"
    data-comment-actions="header"
  >
    <OverflowList
      :items="overflowItems"
      :gap="0.5"
      collapse-from="end"
      class="astryx-comment-actions-list"
      data-comment-actions-list="true"
      @overflow-change="changeOverflow"
    >
      <template #item="{ item }">
        <CommentOverflowItem v-slot="{ isMeasureCopy }">
          <IconButton
            v-if="item.id === 'resolve'"
            :label="resolveLabel"
            :tooltip="resolveLabel"
            variant="ghost"
            size="sm"
            data-comment-action="resolve"
            :is-disabled="isBusy"
            @click="resolveAction?.onClick()"
          >
            <CommentIcon name="resolve" />
          </IconButton>
          <Button
            v-else-if="item.id === 'reopen'"
            :label="reopenLabel"
            variant="ghost"
            size="sm"
            data-comment-action="reopen"
            :is-disabled="isBusy"
            @click="resolveAction?.onClick()"
          />
          <IconButton
            v-else-if="item.id === 'react' && isMeasureCopy"
            :label="addReactionLabel"
            variant="ghost"
            size="sm"
            data-comment-action="react"
          >
            <CommentIcon name="addReaction" />
          </IconButton>
          <Popover
            v-else-if="item.id === 'react'"
            :is-open="isPickerOpen"
            placement="above"
            alignment="end"
            :label="messages.comments.chooseReaction"
            width="fit-content"
            :has-close-button="false"
            @open-change="changePicker"
          >
            <IconButton
              :label="addReactionLabel"
              :tooltip="isPickerOpen ? undefined : addReactionLabel"
              variant="ghost"
              size="sm"
              data-comment-action="react"
              aria-haspopup="dialog"
              :aria-expanded="isPickerOpen"
              :is-disabled="isBusy"
            >
              <CommentIcon name="addReaction" />
            </IconButton>
            <template v-if="isPickerOpen" #content>
              <HStack :gap="0.5" align="center" data-reaction-picker="true">
                <IconButton
                  v-for="option in options"
                  :key="option.key"
                  :label="reactionDescription(messages.comments, option)"
                  :tooltip="reactionDescription(messages.comments, option)"
                  variant="ghost"
                  :data-reaction-option="option.key"
                  :is-disabled="isBusy"
                  @click="pickReaction(option)"
                >
                  <Text as="span" type="large">
                    {{ option.label }}
                  </Text>
                </IconButton>
              </HStack>
            </template>
          </Popover>
          <IconButton
            v-else-if="item.id === 'reply'"
            :label="replyLabel"
            :tooltip="replyLabel"
            variant="ghost"
            size="sm"
            data-comment-action="reply"
            :is-disabled="isBusy"
            @click="emit('reply')"
          >
            <CommentIcon name="reply" />
          </IconButton>
          <Tooltip
            v-else-if="item.id === 'link'"
            :content="linkLabel"
            :is-open="!isMeasureCopy && (isLinkCopied || isLinkFailed || isLinkTooltipOpen)"
            @open-change="isLinkTooltipOpen = $event"
          >
            <IconButton
              :label="linkLabel"
              variant="ghost"
              size="sm"
              data-comment-action="link"
              :data-link-copied="isLinkCopied ? 'true' : undefined"
              :data-link-failed="isLinkFailed ? 'true' : undefined"
              @click="copyCommentLink"
            >
              <Icon v-if="isLinkFailed" icon="close" color="secondary" />
              <Icon v-else-if="isLinkCopied" icon="check" color="secondary" />
              <CommentIcon v-else name="copyLink" />
            </IconButton>
          </Tooltip>
        </CommentOverflowItem>
      </template>
      <!-- 收起的操作进下面的更多菜单，列表自己不画「更多」指示器。 -->
      <template #overflow>
        <span hidden />
      </template>
    </OverflowList>
    <slot name="additionalActions" />
    <HStack v-if="menuOptions.length > 0" data-comment-more-menu="true">
      <DropdownMenu
        :items="menuOptions"
        menu-width="calc(var(--astryx-spacing-8, 32px) * 5)"
        alignment="end"
        presentation="adaptive"
        :has-chevron="false"
        :button="moreButton"
        @open-change="emit('openChange', $event)"
      />
    </HStack>
  </HStack>
</template>
