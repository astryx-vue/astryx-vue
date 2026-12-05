<script setup lang="ts">
import { useLongPress } from '@astryx-vue/core'
import { Badge } from '@astryx-vue/core/Badge'
import { Button } from '@astryx-vue/core/Button'
import { Card } from '@astryx-vue/core/Card'
import { DropdownMenu } from '@astryx-vue/core/DropdownMenu'
import { Heading } from '@astryx-vue/core/Heading'
import { HStack, VStack } from '@astryx-vue/core/Stack'
import { Text } from '@astryx-vue/core/Text'
import { ref, useTemplateRef } from 'vue'

type TriggerSource = 'long press' | 'right-click'

interface MenuPosition {
  x: number
  y: number
  /** 面板打开时画布的高度，CSS 用它把面板留在画布里。 */
  surfaceHeight: number
  source: TriggerSource
}

const MENU_WIDTH = 180

const surface = useTemplateRef<HTMLElement>('surface')
const actionsHost = useTemplateRef<HTMLElement>('actionsHost')
const menu = ref<MenuPosition | null>(null)
const isActionsOpen = ref(false)
const isPinned = ref(false)
const lastAction = ref('Hold on touch, right-click, or use Actions.')
let hasLongPressFired = false

function openMenuAt(point: { x: number, y: number }, source: TriggerSource): void {
  const element = surface.value
  if (!element)
    return
  // 同一时间只开一份操作列表：面板会顶替已打开的 Actions 菜单。
  isActionsOpen.value = false
  const rect = element.getBoundingClientRect()
  menu.value = {
    x: Math.max(0, Math.round(point.x - rect.left)),
    y: Math.max(0, Math.round(point.y - rect.top)),
    surfaceHeight: Math.round(rect.height),
    source,
  }
}

// 只有这四个触摸处理器属于 DOM 元素；start、moveTo、cancel 留给自己写指针状态机的场景。
const { handlers } = useLongPress({
  onLongPress: (point) => {
    hasLongPressFired = true
    openMenuAt(point, 'long press')
  },
})

function onTouchStart(event: TouchEvent): void {
  hasLongPressFired = false
  handlers.onTouchStart(event)
}

// 打开面板的那根手指会抬在面板上。取消这次抬起就不会产生 click，松手不会触发手指下的操作。
function onTouchEnd(event: TouchEvent): void {
  handlers.onTouchEnd(event)
  if (hasLongPressFired && event.cancelable)
    event.preventDefault()
}

function closeMenu(): void {
  menu.value = null
  actionsHost.value?.querySelector('button')?.focus()
}

function onContextMenu(event: MouseEvent): void {
  event.preventDefault()
  // Chromium 长按后会补发一个 pointerType 为 touch 的 contextmenu，保留原来的「long press」来源。
  if ((event as PointerEvent).pointerType === 'touch')
    return
  openMenuAt({ x: event.clientX, y: event.clientY }, 'right-click')
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape' && menu.value)
    closeMenu()
}

function runAction(action: 'copy' | 'pin', via: string): void {
  if (action === 'pin') {
    isPinned.value = !isPinned.value
    lastAction.value = `${isPinned.value ? 'Pinned' : 'Unpinned'} via ${via}.`
  }
  else {
    lastAction.value = `Copied link via ${via}.`
  }
}

function runPanelAction(action: 'copy' | 'pin'): void {
  if (!menu.value)
    return
  runAction(action, `${menu.value.source} (${menu.value.x}, ${menu.value.y})`)
  closeMenu()
}

function onActionsOpenChange(isOpen: boolean): void {
  isActionsOpen.value = isOpen
  if (isOpen)
    menu.value = null
}

function panelStyle(position: MenuPosition): Record<string, string> {
  const { x, y, surfaceHeight } = position
  return {
    position: 'absolute',
    // 点决定面板左上角；clamp 把面板宽度留在画布里。translate 的百分比是面板自身高度，
    // 靠近底部时面板上移刚好放下，且不会越过画布顶部。
    left: `clamp(0px, ${x}px, calc(100% - ${MENU_WIDTH}px))`,
    top: `${y}px`,
    transform: `translateY(min(0px, max(-${y}px, calc(${surfaceHeight - y}px - 100%))))`,
    zIndex: '1',
  }
}
</script>

<template>
  <VStack :gap="3">
    <!-- eslint-disable-next-line vue-a11y/no-static-element-interactions -- 触摸按住和右键是指针之外的补充入口；键盘用户用旁边的 Actions 按钮，Esc 关闭面板。 -->
    <div
      ref="surface"
      class="long-press-surface"
      data-testid="long-press-surface"
      @touchstart="onTouchStart"
      @touchmove="handlers.onTouchMove"
      @touchend="onTouchEnd"
      @touchcancel="handlers.onTouchCancel"
      @contextmenu="onContextMenu"
      @keydown="onKeydown"
    >
      <Card :padding="4" class="long-press-card">
        <VStack :gap="2">
          <HStack :gap="2" h-align="between" align="center" wrap="wrap">
            <HStack :gap="2" align="center" wrap="wrap">
              <Heading :level="3">
                Q3 launch brief.pdf
              </Heading>
              <Badge v-if="isPinned" variant="success" label="Pinned" />
            </HStack>
            <!-- 不用按住就能到达每个操作；有空间时菜单在按钮下方，只放得下上方时在上方。 -->
            <span ref="actionsHost">
              <DropdownMenu
                :is-menu-open="isActionsOpen"
                :button="{ label: 'Actions', variant: 'secondary' }"
                :items="[
                  { label: 'Copy link', onClick: () => runAction('copy', 'the Actions menu') },
                  { label: isPinned ? 'Unpin' : 'Pin draft', onClick: () => runAction('pin', 'the Actions menu') },
                ]"
                @open-change="onActionsOpenChange"
              />
            </span>
          </HStack>
          <Text type="body" color="secondary">
            Touch press-and-hold or right-click anywhere else on this card to open actions under your finger or cursor.
          </Text>
        </VStack>
      </Card>

      <Card
        v-if="menu"
        role="group"
        aria-label="Document actions"
        :padding="2"
        :width="MENU_WIDTH"
        :style="panelStyle(menu)"
      >
        <VStack :gap="1">
          <Text type="supporting" color="secondary">
            Opened by {{ menu.source }} at ({{ menu.x }}, {{ menu.y }})
          </Text>
          <Button label="Copy link" variant="ghost" @click="runPanelAction('copy')" />
          <Button :label="isPinned ? 'Unpin' : 'Pin draft'" variant="ghost" @click="runPanelAction('pin')" />
          <Button label="Dismiss" variant="ghost" @click="closeMenu" />
        </VStack>
      </Card>
    </div>
    <Text type="supporting" color="secondary">
      {{ lastAction }}
    </Text>
  </VStack>
</template>

<style scoped>
.long-press-surface {
  display: flex;
  flex-direction: column;
  position: relative;
  width: 100%;
  max-width: 360px;
  /* 留够面板的说明和三个操作所需的高度，面板才不会跑出画布。 */
  min-height: 216px;
  /* Safari 在长按时会开始选字，只认带前缀的这个属性。 */
  -webkit-user-select: none;
  user-select: none;
}

/* 卡片撑满画布，监听按压的区域就是用户看到的区域。 */
.long-press-card {
  flex-grow: 1;
}
</style>
