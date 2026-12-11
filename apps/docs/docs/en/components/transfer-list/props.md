---
layout: component-docs
title: Transfer List
outline: false
footer: false
---

## TransferList Props

<div class="component-api-table" role="region" aria-label="TransferList Props" tabindex="0">
  <table>
    <thead>
      <tr><th>Name</th><th>Type</th><th>Default</th><th>Description</th></tr>
    </thead>
    <tbody>
      <tr><td><code>label</code></td><td><code>string</code></td><td>-</td><td>Accessible name of the list. Your own <code>aria-labelledby</code> is added beside it.</td></tr>
      <tr><td><code>options</code></td><td><code>readonly TransferListOption&lt;T&gt;[]</code></td><td>-</td><td>Every option, each with a unique <code>value</code>.</td></tr>
      <tr><td><code>modelValue</code></td><td><code>readonly T[]</code></td><td><code>[]</code></td><td>Selected values in order. Bind with <code>v-model</code>.</td></tr>
      <tr><td><code>selectedLabel</code> / <code>availableLabel</code></td><td><code>string</code></td><td>Built-in text</td><td>Panel headings.</td></tr>
      <tr><td><code>description</code></td><td><code>string</code></td><td>-</td><td>Supporting text below the label. An empty string links nothing.</td></tr>
      <tr><td><code>isLabelHidden</code></td><td><code>boolean</code></td><td><code>false</code></td><td>Hides the label visually.</td></tr>
      <tr><td><code>isDisabled</code></td><td><code>boolean</code></td><td><code>false</code></td><td>Disables every transfer, reorder, Clear, Add all, and search control. Row controls and the search field stay focusable.</td></tr>
      <tr><td><code>hasSearch</code></td><td><code>boolean</code></td><td><code>false</code></td><td>Shows one search field for both panels.</td></tr>
      <tr><td><code>searchLabel</code> / <code>searchPlaceholder</code></td><td><code>string</code></td><td>Built-in text</td><td>Search field name and placeholder.</td></tr>
      <tr><td><code>reorderable</code></td><td><code>Reorderable&lt;T&gt;</code></td><td>-</td><td>Takes over selected-option reordering: an object from <code>useReorderable</code> or <code>createReorderable</code> gets each move through its <code>onReorder</code>, and its <code>isReorderable</code> decides which values move. Its <code>handle</code> option places the handles. When passed, <code>isReorderable</code> is ignored.</td></tr>
      <tr><td><code>isReorderable</code></td><td><code>boolean</code></td><td><code>true</code></td><td>Without <code>reorderable</code>, whether the built-in reordering runs, committing through <code>v-model</code>.</td></tr>
      <tr><td><code>hasSelectAll</code> / <code>hasClear</code></td><td><code>boolean</code></td><td><code>false</code></td><td>Shows Add all and Clear. Clear stays unavailable while no selected value has an option.</td></tr>
      <tr><td><code>selectedEmptyText</code> / <code>availableEmptyText</code></td><td><code>string</code></td><td>Built-in text</td><td>Empty-panel text.</td></tr>
      <tr><td><code>emptySearchText</code></td><td><code>string</code></td><td>Built-in text</td><td>Shown, and announced, in a panel while the search matches none of its options. For a link or an action, use the <code>#emptySearch</code> slot.</td></tr>
    </tbody>
  </table>
</div>

`TransferListOption` takes `value`, `label`, and optional `group`, `description`, `isTransferDisabled`, `isReorderDisabled`, and `disabledMessage`. An `isReorderDisabled` option has no handle and stays in place.

## TransferList Events

<div class="component-api-table" role="region" aria-label="TransferList Events" tabindex="0">
  <table>
    <thead>
      <tr><th>Name</th><th>Payload</th><th>Description</th></tr>
    </thead>
    <tbody>
      <tr><td><code>update:modelValue</code></td><td><code>T[]</code></td><td>The next selected values, always a new array.</td></tr>
      <tr><td><code>change</code></td><td><code>T[]</code></td><td>Emitted with <code>update:modelValue</code>.</td></tr>
    </tbody>
  </table>
</div>

## TransferList Slots

<div class="component-api-table" role="region" aria-label="TransferList Slots" tabindex="0">
  <table>
    <thead>
      <tr><th>Name</th><th>Props</th><th>Description</th></tr>
    </thead>
    <tbody>
      <tr><td><code>option</code></td><td><code>{ option }</code></td><td>Content of a row.</td></tr>
      <tr><td><code>emptySearch</code></td><td>-</td><td>What a panel shows while the search matches nothing.</td></tr>
    </tbody>
  </table>
</div>

## TransferListSelector Props

It takes the `TransferList` props above, with `label`, `description`, and `isLabelHidden` naming the field, plus these.

<div class="component-api-table" role="region" aria-label="TransferListSelector Props" tabindex="0">
  <table>
    <thead>
      <tr><th>Name</th><th>Type</th><th>Default</th><th>Description</th></tr>
    </thead>
    <tbody>
      <tr><td><code>commitBehavior</code></td><td><code>'immediate' | 'staged'</code></td><td><code>'immediate'</code></td><td><code>immediate</code> commits every change. <code>staged</code> keeps a draft and adds an Apply and Cancel footer; Cancel, Escape, or closing discards the draft.</td></tr>
      <tr><td><code>changeAction</code></td><td><code>(value: T[]) =&gt; void | Promise&lt;void&gt;</code></td><td>-</td><td>Runs after each commit. While its promise is pending, the trigger shows a spinner and the list takes no transfers.</td></tr>
      <tr><td><code>applyLabel</code> / <code>cancelLabel</code></td><td><code>string</code></td><td>Built-in text</td><td>Footer button text with <code>staged</code>.</td></tr>
      <tr><td><code>triggerLabel</code></td><td><code>string</code></td><td>Selected count</td><td>Text in the trigger.</td></tr>
      <tr><td><code>width</code></td><td><code>number | string</code></td><td><code>min(41rem, calc(100vw - 32px))</code></td><td>Width of the field and its popover. Numbers are pixels.</td></tr>
      <tr><td><code>placement</code></td><td><code>PopoverPlacement</code></td><td>-</td><td>Where the popover opens.</td></tr>
      <tr><td><code>size</code></td><td><code>'sm' | 'md' | 'lg'</code></td><td>-</td><td>Trigger size.</td></tr>
      <tr><td><code>isOptional</code> / <code>isRequired</code></td><td><code>boolean</code></td><td><code>false</code></td><td>Field markers.</td></tr>
      <tr><td><code>isLoading</code></td><td><code>boolean</code></td><td><code>false</code></td><td>Shows the field as loading.</td></tr>
      <tr><td><code>labelTooltip</code></td><td><code>string</code></td><td>-</td><td>Tooltip beside the label.</td></tr>
      <tr><td><code>status</code> / <code>statusVariant</code></td><td><code>FieldStatusInput</code> / <code>'attached' | 'detached' | 'tooltip'</code></td><td>-</td><td>Validation status and how it shows.</td></tr>
      <tr><td><code>containerClass</code> / <code>containerStyle</code></td><td><code>string | object | array</code> / <code>StyleValue</code></td><td>-</td><td>Class and style for the field box.</td></tr>
      <tr><td><code>controlClass</code> / <code>controlStyle</code></td><td><code>string | object | array</code> / <code>StyleValue</code></td><td>-</td><td>Class and style for the trigger box.</td></tr>
    </tbody>
  </table>
</div>

`id`, `data-*`, and `aria-*` attributes land on the trigger.

## TransferListSelector Events

<div class="component-api-table" role="region" aria-label="TransferListSelector Events" tabindex="0">
  <table>
    <thead>
      <tr><th>Name</th><th>Payload</th><th>Description</th></tr>
    </thead>
    <tbody>
      <tr><td><code>update:modelValue</code></td><td><code>T[]</code></td><td>The committed values, always a new array.</td></tr>
      <tr><td><code>change</code></td><td><code>T[]</code></td><td>Emitted with <code>update:modelValue</code>.</td></tr>
      <tr><td><code>openChange</code></td><td><code>boolean</code></td><td>The popover opened or closed.</td></tr>
    </tbody>
  </table>
</div>
