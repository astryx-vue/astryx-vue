<script setup lang="ts">
import type { CodeDiffMessages } from '../locale/messages/code-diff.js'
import Button from '../Button/Button.vue'

defineOptions({ name: 'AstryxCodeDiffFold' })

defineProps<{
  changedLines: number
  isExpanded: boolean
  messages: CodeDiffMessages
  isSticky?: boolean
}>()

const emit = defineEmits<{ toggle: [] }>()
</script>

<template>
  <span class="astryx-code-diff__fold-content" :class="{ 'astryx-code-diff__fold-content--sticky': isSticky }">
    <span>{{ messages.largeChange(changedLines) }}</span>
    <Button
      size="sm"
      variant="secondary"
      :label="isExpanded ? messages.hideFullDiff : messages.showFullDiff"
      :aria-expanded="isExpanded"
      @click="emit('toggle')"
    />
  </span>
</template>
