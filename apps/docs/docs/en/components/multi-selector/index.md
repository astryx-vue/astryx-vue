---
layout: component-docs
title: Multi Selector
outline: false
footer: false
---

<script setup lang="ts">
import { Badge } from '@astryx-vue/core/Badge'
import { multiSelectorColumns, multiSelectorCreate, multiSelectorForm, multiSelectorGhost, multiSelectorSearchable, multiSelectorSections, multiSelectorSheet } from '../../../../components/demos/multi-selector'
</script>

## Usage

`MultiSelector` picks several values from a fixed list. Without a search field, the trigger is a combobox. The menu is a listbox with `aria-multiselectable`. Choosing an option leaves the menu open.

An option can be a string, an object with a description, a divider, or a labeled section. `selectAll` adds a row that toggles every enabled option and skips disabled ones. `searchable` filters that same list. It does not call a remote source.

`triggerDisplay` controls the closed trigger. `count` shows how many are selected, `labels` joins the text, and `badges` uses tokens. `maxBadges` limits how many are visible, and the rest collapse to `+N`. A narrower trigger collapses further.

Read-only keeps the selection, stays focusable, and still submits. It does not open, and it has no clear button or chevron. It does not dim. While loading, the trigger shows a spinner, the create row stays hidden, and the menu does not claim the list is empty. `disabledMessage` explains a disabled field: a tooltip follows hover and keyboard focus, the trigger stays focusable through `aria-disabled`, and the menu still does not open.

A function can replace the closed text for the count and labels displays. Badges ignore it. An empty selection does not call it and keeps the placeholder.

Create works together with search. When the typed text matches no option label, ignoring case, the first row offers to create it. Choosing that row adds a description to the change event: the kind is create, and the text is the query. Add that option to the list in the same update. Without search, the create row never appears.

To open the menu from outside, pass the handle object itself from script. A template unwraps a ref, so pass a function that receives the handle. Open does nothing while the field is read-only or disabled.

Arrow keys move the highlight. Enter and Space toggle the highlighted option. Space inside the search field still types. Enter creates the current text when nothing is highlighted. Escape closes the menu. When the menu is closed and the user is not searching, Backspace clears the selection.

MultiSelector follows the WAI-ARIA APG [combobox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) with a multi-select listbox, or a grid once an option carries an action: ArrowDown on the trigger opens the list, the arrows move the highlight, Enter toggles an option and keeps the list open, and Escape closes it and returns focus to the trigger. A press outside that closes the list leaves focus on another control it lands on (an element in the Tab order); a press on nothing focusable, or on a container around the field that is no Tab stop (such as a dialog's content box), returns focus to the trigger, and a caller's own trigger always gets focus back. Give it a `label` even when `isLabelHidden` hides it. With no option to show, the popup is a group named by the label, and the empty message is its content, since an empty listbox is not valid.

## Best Practices

| Guideline | Practice |
| --- | --- |
| <Badge variant="success">Do</Badge> | Use Multi Selector when the list is short and people need to compare the choices. |
| <Badge variant="success">Do</Badge> | Use `badges` and `+N` when the closed trigger should still name the selection. |
| <Badge variant="error">Don't</Badge> | Search a remote source with Multi Selector. Use Tokenizer for that. |


<ComponentAnatomy />

## Examples

<DemoExample
  :demo="multiSelectorSheet"
  description="Keeps a multi-selection list open in a bottom sheet while choices are toggled."
  locale="en"
  title="Bottom Sheet"
/>

<DemoExample
  :demo="multiSelectorColumns"
  description="Column visibility toggle with hidden label, search, select-all, and selection count."
  locale="en"
  title="Column Visibility"
/>

<DemoExample
  :demo="multiSelectorForm"
  description="Two multi-selectors in a form with required and optional states, plus a disabled one that explains itself on hover or keyboard focus."
  locale="en"
  title="Form Composition"
/>

<DemoExample
  :demo="multiSelectorGhost"
  description="Borderless variant composed with ghost buttons in a toolbar."
  locale="en"
  title="Ghost Toolbar"
/>

<DemoExample
  :demo="multiSelectorSearchable"
  description="Multi-select with search filtering and select-all."
  locale="en"
  title="Searchable"
/>

<DemoExample
  :demo="multiSelectorSections"
  description="Multi-select with options grouped into labeled sections."
  locale="en"
  title="Sectioned Permissions"
/>

<DemoExample
  :demo="multiSelectorCreate"
  description="Typing a name that is not in the list offers to create it. The closed text can be a custom sentence. Read-only keeps the selection."
  locale="en"
  title="Create and read-only"
/>
