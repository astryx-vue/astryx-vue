---
layout: component-docs
title: Selector
outline: false
footer: false
---

<script setup lang="ts">
import { Badge } from '@astryx-vue/core/Badge'
import { selectorActions, selectorClearable, selectorDescriptions, selectorGhost, selectorSecondary, selectorSections, selectorSheet, selectorStates, selectorStatus } from '../../../../components/demos/selector'
</script>

## Usage

`Selector` opens a list when the trigger is clicked. Choosing one option closes the list. It can filter the list, clear the current value, and disable individual options.

Pass the options and bind the value:

```vue
<script setup lang="ts">
import { Selector } from '@astryx-vue/core/Selector'
import { ref } from 'vue'

const selected = ref(null)
const options = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
  { value: 'cherry', label: 'Cherry' },
]
</script>

<template>
  <Selector v-model="selected" :options="options" placeholder="Select a fruit" />
</template>
```

Each option has a `value` and a `label`. Set `disabled` to skip an option, or `description` to add a second line of text.

`searchable` shows a search field that filters the list. `hasClear` adds a clear button next to the current value; `clearable` is the older name. The menu is at least as wide as the trigger, and grows when an option label is longer.

A read-only field keeps the current value, stays focusable, and still submits with the form. It does not open, and it has no clear button or chevron. It does not dim. Disabled wins when both are set. While loading, the trigger shows a spinner and the menu does not claim that nothing was found. An empty catalog and a search with no matches use different sentences. The check mark sits at the end of a selected row by default, and can move to the start. An unselected row does not reserve space for it. `disabledMessage` explains a disabled field: a tooltip follows hover and keyboard focus, the trigger stays focusable through `aria-disabled`, and the list still does not open.

The list is named by the field label in every presentation. A caller `aria-labelledby` is appended after the field label, and with `searchable` the trigger's name ends with the selected value, because a role-less button does not read its value. With `searchable`, `aria-required` goes on the search field in the open list, since ARIA does not allow it on a button. A selection returns focus to the trigger. Opening the list highlights the selected option, or the first enabled option, never a disabled one. If the options change while the list is open, the highlight follows its option by value, and moves to the next enabled option when that option is gone.

Arrow keys move the highlight. Home and End jump to the ends. Enter selects the highlighted option, and Escape closes the list. Once the search field is open, the arrow keys and Enter apply there, and Space still types a character.

These are the roles of the WAI-ARIA APG [select-only combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-select-only/): the trigger is the combobox and the open list is a listbox named by the label. With `searchable` on a field that is not read-only, the search field in the open list is the combobox instead. With no option to show, the popup is a group named by the label, and the empty message is its content, since an empty listbox is not valid. A keyboard press on the clear button returns focus to the trigger; a pointer press leaves focus where it was. A press outside that closes the list leaves focus on another control it lands on (an element in the Tab order); a press on nothing focusable, or on a container around the field that is no Tab stop (such as a dialog's content box), returns focus to the trigger.

Typing a letter jumps to the next option that starts with it, ignoring case and accents, and a letter typed with AltGr counts too.

Built-in strings such as the placeholder and the empty state are English. Call `provideAstryxLocale('zh-CN')` to use the Chinese strings.

## Best Practices

| Guideline | Practice |
| --- | --- |
| <Badge variant="success">Do</Badge> | Enable search when options exceed 10 items to help users find items quickly. |
| <Badge variant="success">Do</Badge> | Provide a clear button for non-required fields so users can deselect. |
| <Badge variant="success">Do</Badge> | Use concise, clear option labels and avoid overly long text. |
| <Badge variant="error">Don't</Badge> | Put more than 100 options in a selector; consider pagination or async loading. |
| <Badge variant="error">Don't</Badge> | Use selector for multi-select; use a dedicated multi-select component instead. |


<ComponentAnatomy />

## Examples

<DemoExample
  :demo="selectorSheet"
  description="Presents a single-selection list in a bottom sheet for compact touch interfaces."
  locale="en"
  title="Bottom sheet"
/>

<DemoExample
  :demo="selectorClearable"
  description="A clear button resets the selected value."
  locale="en"
  title="Clearable"
/>

<DemoExample
  :demo="selectorGhost"
  description="A borderless selector sits with ghost buttons in a toolbar."
  locale="en"
  title="Ghost toolbar"
/>

<DemoExample
  :demo="selectorSecondary"
  description="The secondary trigger rests like a secondary button: no border, and a neutral fill."
  locale="en"
  title="Secondary"
/>

<DemoExample
  :demo="selectorActions"
  description="An option can carry an action. Activating it does not change the selection. Once any option has an action, the menu becomes two columns."
  locale="en"
  title="Option actions"
/>

<DemoExample
  :demo="selectorSections"
  description="Options are grouped into labeled sections."
  locale="en"
  title="Grouped sections"
/>

<DemoExample
  :demo="selectorDescriptions"
  description="Options carry a description, so the menu draws a two-line row. A one-line value stays at the size token. A two-line value grows by one line. Inside an input group the value stays on one line."
  locale="en"
  title="Option descriptions"
/>

<DemoExample
  :demo="selectorStatus"
  description="Error, warning, and success validation states."
  locale="en"
  title="Validation states"
/>

<DemoExample
  :demo="selectorStates"
  description="Read-only keeps the current value. Loading does not claim the catalog is empty. Required is marked beside the label. A disabled field explains itself in a tooltip on hover or keyboard focus and stays focusable. A search with no matches uses its own sentence, and the check mark can sit at the start of the row."
  locale="en"
  title="Read-only, disabled, loading, and search"
/>
