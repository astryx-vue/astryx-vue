---
layout: component-docs
title: Selectable Card Group
outline: false
footer: false
---

<script setup lang="ts">
import { Badge } from '@astryx-vue/core/Badge'
import { selectableCardGroupClearable, selectableCardGroupShipping } from '../../../../components/demos/selectable-card-group'
</script>

## Usage

`SelectableCardGroup` is a set of selectable cards that speaks like the choice it makes. One choice, the default, is a radio group: the cards are native radios that share a name, the set is one tab stop, the arrow keys move and select, and a screen reader says “2 of 3”. With `type="multiple"`, the cards are a named group of checkboxes.

Each card is a `SelectableCard` with a `value`. The group gives it its input, its name, and its selection. A card in a single-choice group only selects; choosing the chosen card again changes nothing. With `type="singleClearable"`, a click, a tap or Space on the chosen card clears it and the value becomes `null`; Enter, the arrow keys and focus never clear, and the cards stay one tab stop after a clear.

```vue
<script setup lang="ts">
import { SelectableCard } from '@astryx-vue/core/SelectableCard'
import { SelectableCardGroup } from '@astryx-vue/core/SelectableCardGroup'
import { ref } from 'vue'

const plan = ref<string | null>('pro')
</script>

<template>
  <SelectableCardGroup v-model="plan" label="Plan">
    <SelectableCard value="basic" label="Basic">
      Basic
    </SelectableCard>
    <SelectableCard value="pro" label="Pro">
      Pro
    </SelectableCard>
  </SelectableCardGroup>
</template>
```

The group is built on `Field`. `containerClass` and `containerStyle` style the field box around the label, description, and cards; `controlClass` and `controlStyle` style the group element that lays out the cards.

## Best practices

| Guidance | Practice |
| --- | --- |
| <Badge variant="success">Recommended</Badge> | Give every card a `label` that names its option; screen readers speak it as the radio or checkbox name. |
| <Badge variant="success">Recommended</Badge> | Start a single choice with a value when there is a sensible default, so the tab stop lands on it. |
| <Badge variant="error">Avoid</Badge> | Putting buttons or links inside the cards. The whole card is the radio or checkbox target. |
| <Badge variant="error">Avoid</Badge> | Using it for navigation or actions. Use `ClickableCard` for those. |

## Examples

<DemoExample :demo="selectableCardGroupShipping" description="Three shipping speeds stacked vertically. Each card names the speed, its delivery time, and its price." locale="en" title="Shipping speed" />

<DemoExample :demo="selectableCardGroupClearable" description="An optional gift wrap. Pressing the chosen wrap again clears it, so no wrap is chosen." locale="en" title="Clearable choice" />
