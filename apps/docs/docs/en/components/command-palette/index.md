---
layout: component-docs
title: Command Palette
outline: false
footer: false
---

<script setup lang="ts">
import {
  commandPaletteAsk,
  commandPaletteAsync,
  commandPaletteDrillIn,
  commandPaletteFilterChips,
  commandPaletteFooter,
  commandPaletteGrouped,
  commandPalettePicker,
  commandPaletteRich,
} from '../../../../components/demos/command-palette'
</script>

## Usage

`CommandPalette` is a searchable command list. It owns the dialog, the search field, grouping, the empty state, and keyboard movement. The commands themselves come from a `SearchSource`. An empty query calls `bootstrap`; a typed query calls `search`.

`isInline` draws the palette in the page instead of a modal. Production palettes leave it off. Opening from a shortcut is the page's job: `useHotkeys` already handles `mod+k`.

```vue
<script setup lang="ts">
import { createStaticSource, useHotkeys } from '@astryx-vue/core'
import { CommandPalette } from '@astryx-vue/core/CommandPalette'
import { ref } from 'vue'

const isOpen = ref(false)
const source = createStaticSource([
  { id: 'home', label: 'Home' },
  { id: 'settings', label: 'Settings' },
])

function openPalette() {
  isOpen.value = true
}

useHotkeys([{ keys: 'mod+k', onPress: openPalette }])
</script>

<template>
  <CommandPalette
    :is-open="isOpen"
    :search-source="source"
    @open-change="isOpen = $event"
  />
</template>
```

`v-model:value` turns the palette into a picker: the matching row stays selected, and choosing a row writes that id. `auxiliaryData.group` splits the list into groups in first-seen order. The `item` slot replaces the row label; `footer` replaces the hint row.

Arrow keys move the highlight and do not wrap. Home and End stay in the input and leave the highlight where it is. Page Up jumps to the first enabled row, and Page Down jumps to the last. Enter selects the highlighted row. Escape closes the palette and drops an in-flight search. Moving the pointer highlights a row without scrolling the list. The highlight stays empty until the pointer or the keyboard moves it. A search source that is replaced while the palette is open runs the shown query again, so keep the source stable. The field is announced as busy once per search, from inside the dialog. A search that rejects counts as an empty answer.


<ComponentAnatomy />

## Examples

<DemoExample
  :demo="commandPaletteAsync"
  description="Search waits briefly, then filters filenames. An empty query asks for a filename."
  locale="en"
  title="Async search"
/>

<DemoExample
  :demo="commandPaletteGrouped"
  description="Home and Settings sit under Navigation. New File and Save sit under Actions."
  locale="en"
  title="Grouped"
/>

<DemoExample
  :demo="commandPaletteFooter"
  description="The hint row is replaced with a short note."
  locale="en"
  title="Custom footer"
/>

<DemoExample
  :demo="commandPalettePicker"
  description="Light, Dark, and System. The current theme keeps a check mark."
  locale="en"
  title="Picker mode"
/>

<DemoExample
  :demo="commandPaletteRich"
  description="Rows show the command and, when one is set, its shortcut."
  locale="en"
  title="Rich items"
/>

<DemoExample
  :demo="commandPaletteFilterChips"
  description="Typed `key:value` filters become removable chips under the field. Backspace in an empty field takes the last chip back, and an unknown key turns into a red chip with a did-you-mean fix."
  locale="en"
  title="Filter chips"
/>

<DemoExample
  :demo="commandPaletteDrillIn"
  description="Choosing a result opens its actions in the same palette. Preview opens the document, and Escape or Back steps out one level."
  locale="en"
  title="Drill in"
/>

<DemoExample
  :demo="commandPaletteAsk"
  description="Suggested questions sit under Try asking, and any typed query gets a pinned Ask row. The answer streams in with Stop, Copy, and a follow-up field."
  locale="en"
  title="Ask"
/>
