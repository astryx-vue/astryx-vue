---
layout: component-docs
title: Selectable Card
outline: false
footer: false
---

## Props

<div class="component-api-table" role="region" aria-label="SelectableCard Props" tabindex="0">
  <table>
    <thead>
      <tr><th>Name</th><th>Type</th><th>Default</th><th>Description</th></tr>
    </thead>
    <tbody>
      <tr><td><code>label</code></td><td><code>string</code></td><td>-</td><td>Accessible name of the card's checkbox. Name the option the card stands for: a screen reader announces it with the checked state.</td></tr>
      <tr><td><code>isSelected</code></td><td><code>boolean</code></td><td>-</td><td>Whether the card is selected. Bind with <code>v-model:isSelected</code>. Leave it out on a card with a <code>value</code>.</td></tr>
      <tr><td><code>value</code></td><td><code>string</code></td><td>-</td><td>The value this card stands for in the <code>SelectableCardGroup</code> around it. Without <code>isSelected</code>, the card is a member of that group: the group gives it its selection, its input, and its disabled default.</td></tr>
      <tr><td><code>isDisabled</code></td><td><code>boolean</code></td><td><code>false</code></td><td>The card ignores activation. A disabled group disables every member card; an enabled group does not enable a card that disables itself.</td></tr>
      <tr><td><code>variant</code></td><td><code>CardVariant</code></td><td><code>'default'</code></td><td>Background variant. A selected card uses that hue for the ring.</td></tr>
      <tr><td><code>elevation</code></td><td><code>CardElevation</code></td><td><code>'none'</code></td><td>Resting shadow. The selection ring is composed with it.</td></tr>
      <tr><td><code>padding</code></td><td><code>SpacingStep</code></td><td>-</td><td>Padding forwarded to <code>Card</code>.</td></tr>
      <tr><td><code>width</code></td><td><code>number | string</code></td><td>-</td><td>Width. Numbers are pixels.</td></tr>
      <tr><td><code>height</code></td><td><code>number | string</code></td><td>-</td><td>Height. Numbers are pixels.</td></tr>
      <tr><td><code>labelField</code></td><td><code>VNodeChild</code></td><td>-</td><td>A <code>TextInput</code> or <code>TextArea</code> placed where the label goes, as in a &ldquo;Something else&rdquo; option. The card's <code>label</code> names it and is its placeholder; focusing or typing picks the card; it stays in Tab order only while picked; ArrowUp at the start returns to the card control; non-password text describes the card control. Also available as the <code>labelField</code> slot.</td></tr>
      <tr><td><code>renderIndicator</code></td><td><code>(props, details) =&gt; VNodeChild</code></td><td>Theme indicator</td><td>Renders the decorative indicator at the start of the card (<code>aria-hidden</code>). Return <code>null</code> to hide it. Defaults to the theme's <code>RadioIndicator</code> (radio group) or <code>CheckboxIndicator</code> (checkbox/standalone). Use <code>SelectableCardIndicatorState</code> inside it to read <code>isHovered</code>, <code>isFocused</code>, and <code>index</code>.</td></tr>
      <tr><td><code>maxWidth</code></td><td><code>number | string</code></td><td>-</td><td>Maximum width.</td></tr>
    </tbody>
  </table>
</div>

## Events

<div class="component-api-table" role="region" aria-label="SelectableCard Events" tabindex="0">
  <table>
    <thead>
      <tr><th>Name</th><th>Payload</th><th>Description</th></tr>
    </thead>
    <tbody>
      <tr><td><code>update:isSelected</code></td><td><code>boolean</code></td><td>The next selected state of a standalone card. A member card reports through its group.</td></tr>
      <tr><td><code>change</code></td><td><code>boolean</code></td><td>Emitted with <code>update:isSelected</code>.</td></tr>
    </tbody>
  </table>
</div>

## Slots

The default slot is the card body. Nested buttons and links keep their own activation. Clicking a read-only control inside the card, or pressing Space on it, does not select the card. The <code>labelField</code> slot accepts a <code>TextInput</code> or <code>TextArea</code> in place of the label (same as the <code>labelField</code> prop). The <code>indicator</code> scoped slot customizes or hides the start indicator with <code>{ state, isDisabled, inputType, defaultIndicator }</code>.
