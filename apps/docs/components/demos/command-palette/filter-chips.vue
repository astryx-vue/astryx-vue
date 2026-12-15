<script setup lang="ts">
import type { SearchableItem, SearchSource } from '@astryx-vue/core'
import { Button } from '@astryx-vue/core/Button'
import { CommandPalette, CommandPaletteInput } from '@astryx-vue/core/CommandPalette'
import { Text } from '@astryx-vue/core/Text'
import { Token } from '@astryx-vue/core/Token'
import { computed, nextTick, ref } from 'vue'

interface Issue { type: string, owner: string }
interface Chip { field: string, value: string }

const FIELDS = ['type', 'owner']

const issues: SearchableItem<Issue>[] = [
  { id: 'a', label: 'Login fails on Safari', auxiliaryData: { type: 'bug', owner: 'ana' } },
  { id: 'b', label: 'Dark mode for charts', auxiliaryData: { type: 'feature', owner: 'li' } },
  { id: 'c', label: 'Export table as CSV', auxiliaryData: { type: 'feature', owner: 'ana' } },
  { id: 'd', label: 'Toast covers the footer', auxiliaryData: { type: 'bug', owner: 'li' } },
]

const text = ref('')
const chips = ref<Chip[]>([])

/** The field a mistyped key most likely meant: the first one sharing its first letter. */
function suggestionFor(field: string): string | undefined {
  return FIELDS.find(known => known[0] === field[0])
}

/** Every finished `key:value` word becomes a chip; the other words stay in the field. */
async function onValueChange(next: string): Promise<void> {
  text.value = next
  if (!next.endsWith(' '))
    return
  const rest: string[] = []
  for (const word of next.split(/\s+/).filter(Boolean)) {
    const match = /^([a-z]+):(\S+)$/i.exec(word)
    if (match)
      chips.value.push({ field: match[1]!.toLowerCase(), value: match[2]! })
    else
      rest.push(word)
  }
  // Wait a tick so the field repaints with the typed words before they are taken out.
  await nextTick()
  text.value = rest.join(' ')
}

function removeChip(index: number): void {
  chips.value.splice(index, 1)
}

function fixChip(index: number): void {
  const chip = chips.value[index]
  const suggestion = chip && suggestionFor(chip.field)
  if (chip && suggestion)
    chip.field = suggestion
}

/** Backspace in an empty field takes the last chip back. */
function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Backspace' && text.value === '' && chips.value.length > 0)
    chips.value.pop()
}

// The field is driven by `value`, so the palette's own query stays empty. The
// filters live here instead, and a new source reruns the search.
const source = computed<SearchSource<SearchableItem<Issue>>>(() => {
  const words = text.value.toLowerCase().split(/\s+/).filter(Boolean)
  const active = chips.value.map(chip => ({ ...chip }))
  const run = (): SearchableItem<Issue>[] => issues.filter(issue =>
    active.every(chip => FIELDS.includes(chip.field)
      ? issue.auxiliaryData?.[chip.field as keyof Issue] === chip.value.toLowerCase()
      : true)
    && words.every(word => issue.label.toLowerCase().includes(word)),
  )
  return { search: run, bootstrap: run }
})
</script>

<template>
  <CommandPalette empty-bootstrap-text="No matching issues" is-inline is-open :search-source="source">
    <template #input>
      <div class="filter-chips">
        <CommandPaletteInput
          :value="text"
          placeholder="Try type:bug owner:ana, then a space"
          @value-change="onValueChange"
          @keydown="onKeydown"
        />
        <div v-if="chips.length > 0" class="filter-chips__row">
          <template v-for="(chip, index) in chips" :key="`${chip.field}:${chip.value}`">
            <Token
              :color="FIELDS.includes(chip.field) ? 'blue' : 'red'"
              :label="`${chip.field}:${chip.value}`"
              removable
              size="sm"
              @remove="removeChip(index)"
            />
            <Button
              v-if="!FIELDS.includes(chip.field) && suggestionFor(chip.field)"
              :label="`Did you mean ${suggestionFor(chip.field)}?`"
              size="sm"
              variant="ghost"
              @click="fixChip(index)"
            />
          </template>
        </div>
      </div>
    </template>
    <template #item="{ item }">
      <Text type="body" style="flex: 1">
        {{ item.label }}
      </Text>
      <Text type="supporting" color="secondary">
        {{ (item.auxiliaryData as Issue).type }} · {{ (item.auxiliaryData as Issue).owner }}
      </Text>
    </template>
  </CommandPalette>
</template>

<style scoped>
.filter-chips__row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  align-items: center;
  padding: 0 1rem 0.75rem;
}
</style>
