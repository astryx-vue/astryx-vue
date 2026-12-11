<script setup lang="ts">
import type { ChatSendButtonEmits, ChatSendButtonProps, ChatSendButtonSlots } from './types.js'
import { computed } from 'vue'
import Button from '../Button/Button.vue'
import ComponentIcon from '../Icon/ComponentIcon.vue'
import Icon from '../Icon/Icon.vue'
import { useComponentMessages } from '../locale/context.js'
import { chatMessages } from '../locale/messages/chat.js'
import { useChatComposerContext } from './context.js'
import { hasEmitListener, wasPropPassed } from './events.js'
import '../../styles/chat.css'

defineOptions({ name: 'AstryxChatSendButton', inheritAttrs: false })

const props = withDefaults(defineProps<ChatSendButtonProps>(), {
  size: 'md',
})
const emit = defineEmits<ChatSendButtonEmits>()
const slots = defineSlots<ChatSendButtonSlots>()

const messages = useComponentMessages({ chat: chatMessages })
const composer = useChatComposerContext()
const sendListened = hasEmitListener('send')
const stopListened = hasEmitListener('stop')
const stopPassed = wasPropPassed('isStopShown')
const disabledPassed = wasPropPassed('isDisabled')

const stopShown = computed(() => stopPassed ? Boolean(props.isStopShown) : (composer?.isStopShown.value ?? false))
const sendDisabled = computed(() => disabledPassed ? Boolean(props.isDisabled) : !(composer?.canSend.value ?? false))
const label = computed(() => stopShown.value ? messages.value.chat.stop : messages.value.chat.send)
/** 没写尺寸：主题映射的图标跟其他按钮图标一样，取 Button 上下文给的尺寸。 */
const SEND_FALLBACK = { icon: 'arrowUp' } as const

function onClick(event: MouseEvent): void {
  if (stopShown.value) {
    emit('stop')
    if (!stopListened)
      composer?.onStop()
  }
  else if (!sendDisabled.value) {
    emit('send')
    if (!sendListened)
      composer?.onSubmit(composer.value.value)
  }
  emit('click', event)
}
</script>

<template>
  <Button
    v-bind="$attrs"
    class="astryx-chat-send astryx-chat-send-button"
    :label="label"
    :variant="stopShown ? 'secondary' : 'primary'"
    :size="size"
    is-icon-only
    :is-disabled="!stopShown && sendDisabled"
    @click="onClick"
  >
    <template #icon>
      <slot v-if="stopShown" name="stopIcon">
        <Icon icon="stop" />
      </slot>
      <!-- 传了 sendIcon 插槽就只用它，空插槽隐藏图形；没传才让主题的 chat-send-button-send 槽位决定。 -->
      <slot v-else-if="slots.sendIcon" name="sendIcon" />
      <ComponentIcon v-else icon-slot="chat-send-button-send" :fallback="SEND_FALLBACK" color="inherit" />
    </template>
  </Button>
</template>
