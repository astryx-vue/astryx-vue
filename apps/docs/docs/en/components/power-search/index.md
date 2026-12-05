---
layout: component-docs
title: Power Search
outline: false
footer: false
---

<script setup lang="ts">
import { Badge } from '@astryx-vue/core/Badge'
import { powerSearchDisabled, powerSearchNested, powerSearchOverflow, powerSearchOverview } from '../../../../components/demos/power-search'
</script>

## Usage

Power Search splits a query into a field, an operator, and a value. Focusing the input lists the fields. Choosing one opens an editor when the operator still needs a value. A boolean field, an empty operator, and a content search become a filter immediately: the editor closes and focus returns to the search field. Clicking an existing empty-operator token does not open the built-in editor. It commits one edit. A consumer editor registered as `components.empty.editor`, or the editor slot, still opens.

Backspace on an empty input removes the last token. The arrow keys move between tokens, Enter opens the focused one, and Backspace or Delete removes it. A read-only token cannot be edited or removed, and clear all keeps it: the button removes every editable filter, shows only while one exists, and reports the first removed position in `change`. Escape cancels the editor and returns focus.

A built-in filter token is named by all its visible text, such as `Name: is Ada`, and so is its remove button (`Remove Name: is Ada`). When a press opens the editor, the token says so with `aria-haspopup="dialog"` and `aria-expanded`, and the editor is a dialog with the same name. A finger tap on a remove button while the input is unfocused leaves the on-screen keyboard down.

The editor follows the width of the search field, from about 400 to 720, and stays inside the layer gutter (16 on each side of the viewport). When the viewport cannot hold the minimum, the floor gives way to that gutter. The editor hugs the side that opened it only after the maximum has squeezed it. The position is taken once, while it is open. When the editor itself is narrower than 400, the fields stack. That follows the editor’s width, not the window’s.

`createPowerSearchConfig` builds the operators from field definitions and returns `applyFilters`. That function filters rows on its own. It does not go through a table’s column filters. Time, relative dates, entities, and custom values keep every row unless the caller interprets them. A nested filter requires every child by default. An operator named or, or one whose name contains any, requires only one child.

Tokens can collapse to one line when the field loses focus. The inline mode expands in place. The layer mode floats over the field and leaves the content below where it is. A numeric result count is read with plural wording. A string is shown as given. Changes are announced politely, and the first paint is silent.

On a compact touch screen the field opens a bottom sheet by default (`presentation="adaptive"`). The field becomes a trigger that shows the tokens, and a long placeholder ends in an ellipsis. With no filters the sheet opens straight on Add filter; otherwise it opens on the Filters list. Picking a field opens the value step: several operators come first as a radio group, enum choices and relative dates are radio or checkbox rows, a date range is an inline range calendar, and list values use a bottom-sheet Tokenizer named after the field. Every change only edits a draft. Done applies the changes in order, with one `change` per step; if the field turned read-only or disabled meanwhile, Done reports nothing. Swiping the sheet down, tapping the scrim or pressing Escape after the draft changed asks before discarding, and Clear all asks before clearing and keeps read-only filters. Pass `presentation="popover"` to keep the inline field on every device.

Pass a disabled reason together with the disabled state. The input stays focusable, and the reason appears on hover and keyboard focus. Do not wrap the field in another tooltip. A natively disabled control swallows the hover.

```vue
<script setup lang="ts">
import { createPowerSearchConfig, PowerSearch } from '@astryx-vue/core/PowerSearch'
import { computed, ref } from 'vue'

const people = [
  { name: 'Alice', active: true },
  { name: 'Bob', active: false },
]
const { config, applyFilters } = createPowerSearchConfig([
  { key: 'name', type: 'string', label: 'Name' },
  { key: 'active', type: 'boolean', label: 'Active' },
])
const filters = ref([])
const matched = computed(() => applyFilters(filters.value, people))
</script>

<template>
  <PowerSearch v-model:filters="filters" :config="config" :result-count="matched.length" />
</template>
```

## Anatomy

| Element | Description |
| --- | --- |
| Label | Names the search field for assistive technology. Defaults to the localized "Search" and is visually hidden unless `isLabelHidden` is `false`. |
| Filter tokens | One token per filter, reading field, operator and value. A date range reads as the days it covers, such as `Mar 9 – 10, 2026`. Activating a token opens its editor, except for an operator that takes no value. A remove button follows it unless the field is read-only or disabled, or the filter is read-only. |
| Search input | The combobox after the tokens. Typing lists fields and field-and-operator pairs. Choosing a field opens the editor; an operator that takes no value adds the filter at once. |
| Filter editor | A popover that picks the operator and the value and applies them. For a built-in token it opens as a dialog named by the token text. |
| Clear all | Removes every editable filter and keeps read-only ones. Shows while `hasClear` is set, the field is neither read-only nor disabled, and an editable filter exists. |
| End content | The result count, `endContent` and the status icon, at the end of the field. |
| Sheet trigger and sheets | In the bottom-sheet presentation the field is one button with display-only tokens. It opens the Filters sheet when a filter exists or the field is read-only, otherwise the Add filter sheet; a value step opens above them. |

## Best practices

| Guidance | Practices |
| --- | --- |
| <Badge variant="success">Do</Badge> | Group a long field list, and add aliases for the fields people actually type. |
| <Badge variant="success">Do</Badge> | Point content search at one string field instead of letting every field consume free text. |
| <Badge variant="success">Do</Badge> | Pin `presentation="popover"` when the field already sits in a popover or a bottom sheet. |
| <Badge variant="error">Don’t</Badge> | Fold Power Search into a table column filter. Column filters stay substring and enum matches. |
| <Badge variant="error">Don’t</Badge> | Save a nested filter while a child is unfinished. An unfinished child is not a filter yet. |

## Examples

<DemoExample
  :demo="powerSearchOverview"
  description="Filter by name, role, active state, and age. The list below follows the current filters."
  locale="en"
  title="Fields and operators"
/>

<DemoExample
  :demo="powerSearchOverflow"
  description="On blur the tokens collapse to one line and the rest are counted. Focus expands them again."
  locale="en"
  title="Overflow"
/>

<DemoExample
  :demo="powerSearchNested"
  description="A match can require every child filter, or any one of them."
  locale="en"
  title="Nested filters"
/>

<DemoExample
  :demo="powerSearchDisabled"
  description="The filters stay put while the index rebuilds. The input can still take focus and explains why."
  locale="en"
  title="Paused search"
/>
