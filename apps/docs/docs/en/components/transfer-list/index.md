---
layout: component-docs
title: Transfer List
outline: false
footer: false
---

<script setup lang="ts">
import { Badge } from '@astryx-vue/core/Badge'
import { transferListColumns, transferListSelector } from '../../../../components/demos/transfer-list'
</script>

## Usage

`TransferList` moves options between an available panel and a selected panel, with search, grouping, and reordering. Selected options reorder on the same engine as `List`: drag the handle at the row end with a mouse, press and hold then drag on touch, or click the handle to enter reorder mode and move with the arrow keys. Reordering pauses while searching.

`TransferListSelector` puts a `TransferList` in a selector field's popover. Changes commit immediately by default. With `commit-behavior="staged"`, changes go to a draft first, and the footer's Apply commits them; Cancel, Escape, or closing the popover discards the draft.

```vue
<script setup lang="ts">
import type { TransferListOption } from '@astryx-vue/core/TransferList'
import { TransferList } from '@astryx-vue/core/TransferList'
import { ref } from 'vue'

const columns = ref(['name'])
const options: readonly TransferListOption[] = [
  { value: 'name', label: 'Name' },
  { value: 'owner', label: 'Owner' },
  { value: 'status', label: 'Status' },
]
</script>

<template>
  <TransferList
    v-model="columns"
    :options="options"
    label="Visible columns"
  />
</template>
```

The list follows your `v-model`. It announces a transfer once your value shows it, and says nothing while you have not taken the new value. When a transfer removes the button that had focus, focus moves to the button in the same place in that panel, then to the search field, then to the panel. Options without a `group` sit under “Other”, before the named groups.

Each panel is between `12rem` and `20rem` tall. Set `--astryx-transfer-list-panel-min-block-size` and `--astryx-transfer-list-panel-max-block-size` on the list to change that.

## Best practices

| Guidance | Practice |
| --- | --- |
| <Badge variant="success">Recommended</Badge> | Use it to pick and order a handful of options, such as the visible columns of a table. |
| <Badge variant="success">Recommended</Badge> | Use `commit-behavior="staged"` when each commit is expensive, such as a saved view that reloads data. |
| <Badge variant="error">Avoid</Badge> | Using it for a plain multi-select without order. Use `MultiSelector` or `CheckboxList`. |

## Examples

<DemoExample :demo="transferListColumns" description="Both panels share search; selected options can be reordered, added in bulk, or cleared." locale="en" title="Reorderable selected rows" />
<DemoExample :demo="transferListSelector" description="A selector field that stages its changes until Apply." locale="en" title="Staged commit" />
