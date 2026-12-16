---
layout: component-docs
title: Input Group
outline: false
footer: false
---

## InputGroup Props

<div class="component-api-table" role="region" aria-label="InputGroup Props" tabindex="0">
  <table>
    <thead><tr><th>Name</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
    <tbody>
      <tr><td><code>size</code></td><td><code>'sm' | 'md' | 'lg'</code></td><td><code>'md'</code></td><td>Size of the group, passed through to the controls inside it.</td></tr>
      <tr><td><code>label</code></td><td><code>string</code></td><td>—</td><td>The group's label. Screen readers use it to name the group and the inputs in it. Give every group one; hide it with <code>isLabelHidden</code> when needed.</td></tr>
      <tr><td><code>isLabelHidden</code></td><td><code>boolean</code></td><td><code>false</code></td><td>Hides the label visually. Screen readers still read it.</td></tr>
      <tr><td><code>description</code></td><td><code>string</code></td><td>—</td><td>Help text between the label and the control.</td></tr>
      <tr><td><code>disabled</code></td><td><code>boolean</code></td><td><code>false</code></td><td>Disables the group. The inputs, selectors, and Button addons inside it are disabled too, and so is a nested group. Re-enabling the group leaves a control that disabled itself disabled.</td></tr>
      <tr><td><code>isOptional</code></td><td><code>boolean</code></td><td><code>false</code></td><td>Marks the label as optional.</td></tr>
      <tr><td><code>isRequired</code></td><td><code>boolean</code></td><td><code>false</code></td><td>Marks the label as required.</td></tr>
      <tr><td><code>status</code></td><td><code>FieldStatusInput</code></td><td>—</td><td>Validation status. Its message shows below the group. The group border does not change; a theme can style the row from <code>data-status</code>. While a grouped DateInput, TimeInput, or NumberInput rejects its own entry, the message of that rejection shows here as an <code>error</code> status. When more than one grouped field rejects its entry, the first one's message shows. An <code>error</code> status with a message that you pass stays shown in its place, and a field whose own <code>error</code> status with a message replaces its message shows none here.</td></tr>
      <tr><td><code>labelTooltip</code></td><td><code>string</code></td><td>—</td><td>Tooltip at the end of the label.</td></tr>
    </tbody>
  </table>
</div>

## InputGroup slots

<div class="component-api-table" role="region" aria-label="InputGroup slots" tabindex="0">
  <table>
    <thead><tr><th>Name</th><th>Description</th></tr></thead>
    <tbody>
      <tr><td><code>default</code></td><td>The input control in the middle.</td></tr>
      <tr><td><code>before</code></td><td>Text, icon, or button shown before the input.</td></tr>
      <tr><td><code>after</code></td><td>Text, icon, or button shown after the input.</td></tr>
    </tbody>
  </table>
</div>

## InputGroupText

Fixed text inside an addon. It has no props of its own. Put the text in the default slot.
