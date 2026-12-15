---
layout: component-docs
title: Selectable Card Group
outline: false
footer: false
---

## Props

<div class="component-api-table" role="region" aria-label="SelectableCardGroup Props" tabindex="0">
  <table>
    <thead>
      <tr><th>Name</th><th>Type</th><th>Default</th><th>Description</th></tr>
    </thead>
    <tbody>
      <tr><td><code>label</code></td><td><code>string</code></td><td>-</td><td>The group's visible label and accessible name.</td></tr>
      <tr><td><code>modelValue</code></td><td><code>string | null | readonly string[]</code></td><td>-</td><td>The chosen value (<code>single</code> and <code>singleClearable</code>, <code>null</code> while none is chosen), or with <code>type="multiple"</code> the chosen values. Bind with <code>v-model</code>.</td></tr>
      <tr><td><code>type</code></td><td><code>'single' | 'singleClearable' | 'multiple'</code></td><td><code>'single'</code></td><td><code>single</code> is a radio group with one value. <code>singleClearable</code> is the same, and a click, a tap or Space on the chosen card clears it, so the value becomes <code>null</code>; Enter, the arrow keys and focus never clear. <code>multiple</code> is a group of checkboxes with any number of values.</td></tr>
      <tr><td><code>isLabelHidden</code></td><td><code>boolean</code></td><td><code>false</code></td><td>Hides the label visually; it still names the group.</td></tr>
      <tr><td><code>description</code></td><td><code>string</code></td><td>-</td><td>Helper text under the label, linked to the group.</td></tr>
      <tr><td><code>htmlName</code></td><td><code>string</code></td><td>Generated</td><td>The name the group's value is submitted under with a form.</td></tr>
      <tr><td><code>isDisabled</code></td><td><code>boolean</code></td><td><code>false</code></td><td>Disables every card. They stay focusable and announce as disabled.</td></tr>
      <tr><td><code>orientation</code></td><td><code>'horizontal' | 'vertical'</code></td><td><code>'horizontal'</code></td><td><code>horizontal</code> wraps the cards in rows; <code>vertical</code> stacks them.</td></tr>
      <tr><td><code>containerClass</code> / <code>containerStyle</code></td><td><code>string | object | array</code> / <code>StyleValue</code></td><td>-</td><td>Class and style for the field box around the label, description, and cards. <code>class</code> and <code>style</code> land there too.</td></tr>
      <tr><td><code>controlClass</code> / <code>controlStyle</code></td><td><code>string | object | array</code> / <code>StyleValue</code></td><td>-</td><td>Class and style for the group element (<code>role="radiogroup"</code> or <code>role="group"</code>) that lays out the cards. Never a card or its input.</td></tr>
    </tbody>
  </table>
</div>

Other attributes, including `aria-labelledby` and `aria-describedby` (added beside the label and description), land on the group element.

## Events

<div class="component-api-table" role="region" aria-label="SelectableCardGroup Events" tabindex="0">
  <table>
    <thead>
      <tr><th>Name</th><th>Payload</th><th>Description</th></tr>
    </thead>
    <tbody>
      <tr><td><code>update:modelValue</code></td><td><code>string | string[] | null</code></td><td>The chosen value, <code>null</code> when <code>type="singleClearable"</code> clears the chosen card, or with <code>type="multiple"</code> the new list of values, newest last.</td></tr>
      <tr><td><code>change</code></td><td><code>string | string[] | null</code></td><td>Emitted with <code>update:modelValue</code>.</td></tr>
    </tbody>
  </table>
</div>

## Slots

The default slot holds the cards: `SelectableCard`s, each with a `value` in place of `isSelected`.
