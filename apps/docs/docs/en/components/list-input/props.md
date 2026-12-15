---
layout: component-docs
title: List Input
outline: false
footer: false
---

## Props

<div class="component-api-table" role="region" aria-label="ListInput Props" tabindex="0">
  <table>
    <thead>
      <tr><th>Name</th><th>Type</th><th>Default</th><th>Description</th></tr>
    </thead>
    <tbody>
      <tr><td><code>label</code></td><td><code>string</code></td><td>-</td><td>Visible label that names the list. It is also the accessible name of the group.</td></tr>
      <tr><td><code>modelValue</code></td><td><code>T[]</code></td><td><code>[]</code></td><td>The ordered records. Bind with <code>v-model</code>. ListInput never changes this array or its records.</td></tr>
      <tr><td><code>getItemKey</code></td><td><code>(item: T) =&gt; string | number</code></td><td>-</td><td>Returns a stable, unique key for each record, so focus and announcements stay with it.</td></tr>
      <tr><td><code>createItem</code></td><td><code>() =&gt; T</code></td><td>-</td><td>Creates the record that Add appends, with its key already set.</td></tr>
      <tr><td><code>columns</code></td><td><code>ListInputColumn&lt;T&gt;[]</code></td><td>-</td><td>The fields of every record: <code>key</code>, <code>header</code>, an optional <code>width</code> made by Table's <code>proportional()</code> or <code>pixel()</code> (a proportional column with a 140px floor by default), and <code>renderInput</code>. The renderer receives the record, its accessible <code>label</code>, <code>isLabelHidden</code>, the field <code>status</code>, <code>statusVariant: 'tooltip'</code>, <code>isDisabled</code>, <code>isLoading</code>, and <code>updateItem(nextItem, columnKey?)</code>. At 640px or narrower, each record stacks its fields and repeats the labels.</td></tr>
      <tr><td><code>itemName</code></td><td><code>string</code></td><td>Translated "item"</td><td>Singular noun used in action names and announcements, such as "guest" in "Add guest".</td></tr>
      <tr><td><code>description</code></td><td><code>string</code></td><td>-</td><td>Helper text between the label and the records.</td></tr>
      <tr><td><code>status</code></td><td><code>{ type: 'error' | 'warning' | 'success', message?: string }</code></td><td>-</td><td>Validation status of the whole list, linked to the group.</td></tr>
      <tr><td><code>getItemStatus</code></td><td><code>(item: T, index: number) =&gt; status | undefined</code></td><td>-</td><td>Validation status of one record, shown under it and linked to it.</td></tr>
      <tr><td><code>getFieldStatus</code></td><td><code>(item: T, columnKey: string, index: number) =&gt; status | undefined</code></td><td>-</td><td>Validation status of one field, passed to its renderer.</td></tr>
      <tr><td><code>reorderable</code></td><td><code>Reorderable</code></td><td>-</td><td>An object from <code>useReorderable</code> or <code>createReorderable</code>, keyed by <code>getItemKey</code>. Each record gets core <code>List</code>'s reorder handle, after Remove: a mouse drags it, a finger holds it a moment then drags, and activating it starts reorder mode, where the arrow keys move the record and Escape ends. Each move goes to the object's <code>onReorder({ key, to })</code>, not to <code>change</code>. Records its <code>isReorderable</code> rejects have no handle. Its <code>handle</code> option places the handles: by default each shows with Remove while its record is hovered or focused; <code>revealBehavior: 'always'</code> keeps it shown, and <code>placement: 'start'</code> puts it before the first field.</td></tr>
      <tr><td><code>animatedLayout</code></td><td><code>AnimatedLayout</code></td><td>-</td><td>The handle from <code>useAnimatedLayout({ containerRef })</code>. With it, an add or a removal animates on the same layout motion as <code>List</code>: an added record enters, a removed record collapses in place, and the records and the content after them, up to that container, glide. Without it the list changes at once.</td></tr>
      <tr><td><code>isDisabled</code></td><td><code>boolean</code></td><td><code>false</code></td><td>Disables the list and its actions. Renderers receive it as <code>isDisabled</code>.</td></tr>
      <tr><td><code>isLoading</code></td><td><code>boolean</code></td><td><code>false</code></td><td>Marks the list busy and blocks every change. Renderers receive it as <code>isLoading</code>.</td></tr>
      <tr><td><code>maxItems</code></td><td><code>number</code></td><td>-</td><td>Most records Add can reach. At the limit Add is unavailable; Remove still works.</td></tr>
      <tr><td><code>isLabelHidden</code></td><td><code>boolean</code></td><td><code>false</code></td><td>Hides the label visually; it still names the group.</td></tr>
      <tr><td><code>isOptional</code> / <code>isRequired</code></td><td><code>boolean</code></td><td><code>false</code></td><td>Shows an optional or required marker beside the label.</td></tr>
      <tr><td><code>containerClass</code> / <code>containerStyle</code></td><td><code>string | object | array</code> / <code>StyleValue</code></td><td>-</td><td>Class and style for the field box around the label, the records, and the status. <code>class</code> and <code>style</code> land there too. No effect in a <code>horizontal-labels</code> FormLayout.</td></tr>
      <tr><td><code>controlClass</code> / <code>controlStyle</code></td><td><code>string | object | array</code> / <code>StyleValue</code></td><td>-</td><td>Class and style for the <code>role="group"</code> element that holds the records and Add.</td></tr>
    </tbody>
  </table>
</div>

Other attributes, including `id`, `data-*`, and event listeners, land on the `role="group"` element; `aria-labelledby` and `aria-describedby` join its own label and description.

## Events

<div class="component-api-table" role="region" aria-label="ListInput Events" tabindex="0">
  <table>
    <thead>
      <tr><th>Name</th><th>Payload</th><th>Description</th></tr>
    </thead>
    <tbody>
      <tr><td><code>update:modelValue</code></td><td><code>T[]</code></td><td>The next records, always a new array.</td></tr>
      <tr><td><code>change</code></td><td><code>(value: T[], change: ListInputChange&lt;T&gt;)</code></td><td>Emitted with <code>update:modelValue</code>. <code>change</code> is <code>{ type: 'add', item, index }</code>, <code>{ type: 'update', item, previousItem, index, columnKey? }</code>, or <code>{ type: 'remove', item, index }</code>.</td></tr>
    </tbody>
  </table>
</div>
