<script setup lang="ts">
import type { SearchableItem, SearchSource } from '@astryx-vue/core'
import { useClipboard } from '@astryx-vue/core'
import { Button } from '@astryx-vue/core/Button'
import { CommandPalette, CommandPaletteInput } from '@astryx-vue/core/CommandPalette'
import { Dialog } from '@astryx-vue/core/Dialog'
import { Markdown } from '@astryx-vue/core/Markdown'
import { Text } from '@astryx-vue/core/Text'
import { onBeforeUnmount, ref } from 'vue'

const ASK_PREFIX = 'ask:'

const suggestions: SearchableItem[] = [
  { id: 'q-theme', label: 'How do I switch to dark mode?', auxiliaryData: { group: 'Try asking' } },
  { id: 'q-source', label: 'What is a search source?', auxiliaryData: { group: 'Try asking' } },
  { id: 'q-toast', label: 'How do I show a toast?', auxiliaryData: { group: 'Try asking' } },
]

// Any typed query gets a pinned last row that hands it to the assistant.
const source: SearchSource = {
  search(query) {
    const matches = suggestions.filter(item => item.label.toLowerCase().includes(query.toLowerCase()))
    return [...matches, { id: `${ASK_PREFIX}${query}`, label: `Ask: ${query}`, auxiliaryData: { group: 'Ask' } }]
  },
  bootstrap: () => suggestions,
}

const question = ref<string | null>(null)
const answer = ref('')
const isStreaming = ref(false)
const followUp = ref('')
const clipboard = useClipboard()
let timer: ReturnType<typeof setInterval> | undefined

function stop(): void {
  clearInterval(timer)
  isStreaming.value = false
}

/** A canned answer arrives a few characters at a time, the way a streamed reply does. */
function ask(text: string): void {
  stop()
  question.value = text
  answer.value = ''
  const full = `**${text}**\n\nThis is a mock answer. A real assistant would stream Markdown here:\n\n- the first point\n- the second point\n\n\`\`\`ts\nconst palette = 'asks'\n\`\`\`\n`
  let shown = 0
  isStreaming.value = true
  timer = setInterval(() => {
    shown = Math.min(full.length, shown + 4)
    answer.value = full.slice(0, shown)
    if (shown === full.length)
      stop()
  }, 40)
}

function onSelect(id: string): void {
  const picked = suggestions.find(item => item.id === id)
  ask(id.startsWith(ASK_PREFIX) ? id.slice(ASK_PREFIX.length) : picked?.label ?? id)
}

function submitFollowUp(event: KeyboardEvent): void {
  if (event.key !== 'Enter' || followUp.value.trim() === '' || event.isComposing)
    return
  ask(followUp.value.trim())
  followUp.value = ''
}

function back(): void {
  stop()
  question.value = null
}

onBeforeUnmount(stop)
</script>

<template>
  <CommandPalette
    v-if="question === null"
    empty-bootstrap-text="Ask anything"
    is-inline
    is-open
    :search-source="source"
    @value-change="onSelect"
  >
    <template #input>
      <CommandPaletteInput placeholder="Search, or ask a question" />
    </template>
  </CommandPalette>
  <Dialog v-else aria-label="Answer" is-inline is-open :padding="4" purpose="info" :width="640">
    <Markdown :content="answer" />
    <div class="ask-actions">
      <Button v-if="isStreaming" label="Stop" size="sm" variant="secondary" @click="stop" />
      <Button
        v-else
        :label="clipboard.isCopied.value ? 'Copied' : 'Copy'"
        size="sm"
        variant="secondary"
        @click="clipboard.copy(answer)"
      />
      <Button label="Back" size="sm" variant="ghost" @click="back" />
    </div>
    <CommandPaletteInput
      :has-auto-focus="false"
      placeholder="Ask a follow-up"
      :value="followUp"
      @keydown="submitFollowUp"
      @value-change="followUp = $event"
    />
    <Text type="supporting" color="secondary">
      Press Enter to send the follow-up.
    </Text>
  </Dialog>
</template>

<style scoped>
.ask-actions {
  display: flex;
  gap: 0.5rem;
  padding-block: 0.75rem;
}
</style>
