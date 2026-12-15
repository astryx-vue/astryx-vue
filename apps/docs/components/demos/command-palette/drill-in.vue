<script setup lang="ts">
import type { SearchableItem, SearchSource } from '@astryx-vue/core'
import { Button } from '@astryx-vue/core/Button'
import { CommandPalette, CommandPaletteFooter, CommandPaletteInput } from '@astryx-vue/core/CommandPalette'
import { Dialog } from '@astryx-vue/core/Dialog'
import { Kbd } from '@astryx-vue/core/Kbd'
import { Text } from '@astryx-vue/core/Text'
import { computed, ref } from 'vue'

interface Doc { summary: string }

const docs: SearchableItem<Doc & { group: string }>[] = [
  { id: 'roadmap', label: 'Q3 roadmap', auxiliaryData: { group: 'Documents', summary: 'Three bets for the quarter: search, billing, and onboarding.' } },
  { id: 'handbook', label: 'Team handbook', auxiliaryData: { group: 'Documents', summary: 'How the team works: rituals, on-call, and review etiquette.' } },
  { id: 'design', label: 'Design review notes', auxiliaryData: { group: 'Recent', summary: 'Open questions from Tuesday: density, empty states, motion.' } },
]

// A short wait shows the palette's busy state, as a real search would.
const results: SearchSource<SearchableItem<Doc & { group: string }>> = {
  async search(query) {
    await new Promise(resolve => setTimeout(resolve, 250))
    return docs.filter(doc => doc.label.toLowerCase().includes(query.toLowerCase()))
  },
  bootstrap: () => docs,
}

type View = { kind: 'results' } | { kind: 'actions', id: string } | { kind: 'preview', id: string }
const view = ref<View>({ kind: 'results' })
const current = computed(() => docs.find(doc => 'id' in view.value && doc.id === view.value.id))

const actions: SearchableItem[] = [
  { id: 'preview', label: 'Preview' },
  { id: 'copy-link', label: 'Copy link' },
  { id: 'rename', label: 'Rename' },
]
const actionSource: SearchSource = {
  search: query => actions.filter(action => action.label.toLowerCase().includes(query.toLowerCase())),
  bootstrap: () => actions,
}

/** Choosing a result opens its actions in the palette instead of closing it. */
function openActions(id: string): void {
  view.value = { kind: 'actions', id }
}

function runAction(id: string): void {
  if (id === 'preview' && 'id' in view.value)
    view.value = { kind: 'preview', id: view.value.id }
  else
    view.value = { kind: 'results' }
}

/** Escape closes the actions view; an action that already moved the view on keeps its move. */
function onActionsClose(): void {
  if (view.value.kind === 'actions')
    back()
}

function back(): void {
  view.value = view.value.kind === 'preview' && current.value
    ? { kind: 'actions', id: current.value.id }
    : { kind: 'results' }
}
</script>

<template>
  <CommandPalette
    v-if="view.kind === 'results'"
    is-inline
    is-open
    :search-source="results"
    @value-change="openActions"
  />
  <CommandPalette
    v-else-if="view.kind === 'actions'"
    is-inline
    is-open
    :label="`Actions for ${current?.label}`"
    :search-source="actionSource"
    @open-change="onActionsClose"
    @value-change="runAction"
  >
    <template #input>
      <CommandPaletteInput :placeholder="`Actions for ${current?.label}`">
        <template #end>
          <Button label="Back" size="sm" variant="ghost" @click="back" />
        </template>
      </CommandPaletteInput>
    </template>
    <template #footer>
      <CommandPaletteFooter>
        <Text type="supporting">
          <Kbd keys="enter" /> run · <Kbd keys="escape" /> back
        </Text>
      </CommandPaletteFooter>
    </template>
  </CommandPalette>
  <Dialog v-else :aria-label="`Preview of ${current?.label}`" is-inline is-open :padding="4" purpose="info" :width="640">
    <Text type="body">
      {{ current?.label }}
    </Text>
    <Text type="supporting" color="secondary">
      {{ current?.auxiliaryData?.summary }}
    </Text>
    <Button label="Back" variant="secondary" @click="back" />
  </Dialog>
</template>
