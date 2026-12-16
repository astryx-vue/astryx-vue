---
layout: component-docs
title: List Input
outline: false
footer: false
---

<script setup lang="ts">
import { Badge } from '@astryx-vue/core/Badge'
import { listInputBudgetAllocation, listInputFamilyMembers, listInputMailingList } from '../../../../components/demos/list-input'
</script>

## Usage

`ListInput` edits a short, ordered list of records that share the same simple fields, such as guests, travelers, or tag options. Each column draws its input through `renderInput`; ListInput adds the column labels, an Add button that appends a record from `createItem`, a Remove button on each record, and validation for a field, a record, or the whole list. Every change comes back through `v-model` and a `change` event that says what happened: `add`, `update`, or `remove`.

```vue
<script setup lang="ts">
import type { ListInputColumn } from '@astryx-vue/core/ListInput'
import { ListInput } from '@astryx-vue/core/ListInput'
import { TextInput } from '@astryx-vue/core/TextInput'
import { h, ref } from 'vue'

interface Guest { id: string, name: string }

const guests = ref<Guest[]>([{ id: 'ada', name: 'Ada Lovelace' }])
let nextId = 0
function createGuest(): Guest {
  nextId += 1
  return { id: `guest-${nextId}`, name: '' }
}
const columns: ListInputColumn<Guest>[] = [{
  key: 'name',
  header: 'Name',
  renderInput: ({ item, label, isLabelHidden, status, statusVariant, isDisabled, updateItem }) => h(TextInput, {
    label,
    isLabelHidden,
    modelValue: item.name,
    status,
    statusVariant,
    isDisabled,
    onChange: (name: string) => updateItem({ ...item, name }, 'name'),
  }),
}]
</script>

<template>
  <ListInput
    v-model="guests"
    label="Guests"
    item-name="guest"
    :columns="columns"
    :get-item-key="guest => guest.id"
    :create-item="createGuest"
  />
</template>
```

ListInput follows your `v-model`. An add or a removal is announced, and focus moves to the new record's first field or to the next Remove button, only once the value you pass back applies it. A change you refuse or hold back is not announced, and if the person moves focus elsewhere in the page in the meantime, it stays there.

When Add is clicked with a mouse, the new record lands above the button, so ListInput scrolls the containers around it (the nearest first, then outward, then the page) to keep Add under the pointer, and repeated clicks keep adding. When a scroll container hides the new record's first field, it scrolls that field into view instead. Pressing Add from the keyboard skips this, and focus moves to the new field as usual.

Pass the handle from `useAnimatedLayout({ containerRef })` as `animatedLayout` to animate adds and removals on the same layout motion as `List`: a new record enters, a removed record collapses in place, and the records and the content after them glide. Without a handle the list changes at once. Motion never delays `change`, focus, or the announcement.

Pass `reorderable` (from `useReorderable` or `createReorderable`) to give each record a reorder handle. A move goes to its `onReorder({ key, to })` alone, not to `v-model` or `change`; you update the array. By default the handle sits at the end of the record after Remove and shows while the record is hovered or contains focus (always on touch screens); the object's `handle.placement: 'start'` puts it at the start of the record, before the first field, and `handle.revealBehavior: 'always'` always shows it.

ListInput is built on `Field`. `containerClass` and `containerStyle` style the field box around the label, the records, and the status; `controlClass` and `controlStyle` style the `role="group"` element that holds the records and Add. That group is named by the label, described by the description and the list status, and carries the `list-input` theming target.

Coming from `@astryx-vue/lab`: import `ListInput` from `@astryx-vue/core`. The deprecated `isReorderable` and its `reorder` change are gone; pass `reorderable`. A column `width` takes the `ColumnWidth` that Table's `proportional()` and `pixel()` return, in place of `ListInputColumnWidth`.

## Best practices

| Guidance | Practice |
| --- | --- |
| <Badge variant="success">Recommended</Badge> | Keep it to fewer than seven records and up to three simple fields per record. |
| <Badge variant="success">Recommended</Badge> | Return a stable, unique key from `getItemKey`, so focus, validation, and announcements stay with the right record. |
| <Badge variant="success">Recommended</Badge> | Put validation at the narrowest level: a field status for one value, a record status for a bad combination, and the list `status` for the collection. |
| <Badge variant="success">Recommended</Badge> | Pass both `status` and `statusVariant` from each renderer to its Astryx input, so field messages use the input's own tooltip. |
| <Badge variant="error">Avoid</Badge> | Using it for seven or more records or many complex fields. Use a `Table` or a dedicated editing flow. |
| <Badge variant="error">Avoid</Badge> | Blocking Remove to keep a minimum count. Allow it and explain the requirement with the list `status`. |

## Examples

<DemoExample :demo="listInputMailingList" description="A one-column list that starts empty and stops adding at six addresses. A repeated address is a record error, a malformed address is a field error after blur, and removing the last address shows the required-list error." locale="en" title="Mailing list" />

<DemoExample :demo="listInputBudgetAllocation" description="A team Selector beside a percentage NumberInput in a fixed 132px column. Each team can appear once (a record error), the rows must total 100% (a list error), and Add stops at four teams." locale="en" title="Budget allocation" />

<DemoExample :demo="listInputFamilyMembers" description="Three simple fields per record, the recommended ceiling. Order is immaterial, so the list is not reorderable. At 640px or narrower each record stacks its fields with repeated labels." locale="en" title="Family member declaration" />
