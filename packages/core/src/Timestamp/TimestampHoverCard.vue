<script setup lang="ts">
import type { TimestampTooltipLine } from './tooltipEntries.js'
import { computed, ref } from 'vue'
import { writeClipboardText } from '../composables/internal/clipboardWrite.js'
import { useAnnounce } from '../composables/useAnnounce.js'
import HoverCard from '../HoverCard/HoverCard.vue'
import ComponentIcon from '../Icon/ComponentIcon.vue'
import IconButton from '../IconButton/IconButton.vue'
import { useComponentMessages } from '../locale/context.js'
import { timestampMessages } from '../locale/messages/timestamp.js'
import '../../styles/timestamp.css'

const props = defineProps<{
  /** 卡片的各行。卡片第一次显示时才读，一直没打开的卡片什么都不格式化。 */
  getLines: () => readonly TimestampTooltipLine[]
  label: string
  /** 链接是否正因触屏/笔轻点而获得焦点；为真时不因焦点自动打开卡片。 */
  isLinkTap?: boolean
}>()

const messages = useComponentMessages({ timestamp: timestampMessages })
const announce = useAnnounce()
const copiedKey = ref<string>()
const failedKey = ref<string>()
let resetTimer: ReturnType<typeof setTimeout> | undefined
// 卡片显示过以后各行才渲染；之后保留着，收起的淡出里内容不会突然变空。
const hasShown = ref(false)
const lines = computed(() => hasShown.value ? props.getLines() : [])

const hasLabel = computed(() => lines.value.some(line => line.label != null && line.label !== ''))
const hasAction = computed(() => lines.value.some(line => line.isCopyable))
const columns = computed(() => {
  if (hasLabel.value && hasAction.value)
    return 'label-value-action'
  if (hasLabel.value)
    return 'label-value'
  if (hasAction.value)
    return 'value-action'
  return 'value'
})

async function copy(value: string, key: string) {
  clearTimeout(resetTimer)
  try {
    await writeClipboardText(value)
  }
  catch {
    // 失败也要说：按钮换成叉，名字换成失败的话，并走更紧迫的播报，因为失败是错误。
    copiedKey.value = undefined
    failedKey.value = key
    announce(messages.value.timestamp.copyFailed, 'assertive')
    resetTimer = setTimeout(() => {
      if (failedKey.value === key)
        failedKey.value = undefined
    }, 1500)
    return
  }
  failedKey.value = undefined
  copiedKey.value = key
  resetTimer = setTimeout(() => {
    if (copiedKey.value === key)
      copiedKey.value = undefined
  }, 1500)
}

function copyLabel(line: TimestampTooltipLine, key: string): string {
  if (failedKey.value === key)
    return messages.value.timestamp.copyFailed
  return copiedKey.value === key ? messages.value.timestamp.copied : messages.value.timestamp.copyValue(line.value)
}

function copyIcon(key: string): 'check' | 'close' | 'copy' {
  if (failedKey.value === key)
    return 'close'
  return copiedKey.value === key ? 'check' : 'copy'
}
</script>

<template>
  <HoverCard
    :label="label"
    :focus-trigger="isLinkTap ? 'never' : 'always'"
    :has-hover-indication="true"
    placement="above"
    @open-change="(open: boolean) => { if (open) hasShown = true }"
  >
    <slot />
    <template #content>
      <dl v-if="hasShown" class="astryx-timestamp__card" :data-columns="columns" :aria-label="label">
        <div v-for="(line, index) in lines" :key="index" class="astryx-timestamp__row">
          <dt v-if="hasLabel" class="astryx-timestamp__label">
            {{ line.label ?? '' }}
          </dt>
          <!-- 没有标签的行靠时区全名在描述列表里有名字：它不显示出来，卡片看起来不变。 -->
          <dt v-else class="astryx-timestamp__zone-name">
            {{ line.zoneName }}
          </dt>
          <dd class="astryx-timestamp__value">
            <span class="astryx-timestamp__text" :dir="line.dir">{{ line.value }}</span>
            <IconButton
              v-if="line.isCopyable"
              class="astryx-timestamp__action"
              variant="ghost"
              size="sm"
              :label="copyLabel(line, String(index))"
              @click="copy(line.value, String(index))"
            >
              <ComponentIcon
                icon-slot="timestamp-copy"
                :state="{ copied: copiedKey === String(index) }"
                :fallback="{ icon: copyIcon(String(index)), size: 'sm' }"
              />
            </IconButton>
          </dd>
        </div>
      </dl>
    </template>
  </HoverCard>
</template>
