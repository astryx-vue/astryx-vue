---
layout: component-docs
title: Status Dot
outline: false
footer: false
---

## Props

<div class="component-api-table" role="region" aria-label="StatusDot Props" tabindex="0">
  <table>
    <thead>
      <tr><th>Name</th><th>Type</th><th>Default</th><th>Description</th></tr>
    </thead>
    <tbody>
      <tr>
        <td><code>variant</code></td>
        <td><code>StatusDotVariant</code></td>
        <td><code>'neutral'</code></td>
        <td>The semantic color variant of the status dot. Optional: <code>neutral</code>, <code>info</code>, <code>success</code>, <code>warning</code>, <code>error</code>.</td>
      </tr>
      <tr>
        <td><code>label</code></td>
        <td><code>string</code></td>
        <td>-</td>
        <td>Required accessible label. Announced by screen readers via <code>aria-label</code>.</td>
      </tr>
      <tr>
        <td><code>isPulsing</code></td>
        <td><code>boolean</code></td>
        <td><code>false</code></td>
        <td>Whether the dot pulses to indicate an active state.</td>
      </tr>
      <tr>
        <td><code>icon</code></td>
        <td><code>Component</code></td>
        <td>-</td>
        <td>Icon drawn inside the dot. Omit it to keep a color-only signal. The <code>icon</code> slot wins. The icon is hidden from assistive tech; the name stays <code>label</code>.</td>
      </tr>
      <tr>
        <td><code>tooltip</code></td>
        <td><code>string</code></td>
        <td>-</td>
        <td>Tooltip text that explains the status. A standalone dot with a tooltip is a focus stop: hover, focus, or a tap shows the tooltip, and a click passes to the container. Inside an Astryx control, such as a Button, Link, tab, menu item, option, or tree item, the dot adds no focus stop, the tooltip shows on hover, and its text joins the control's accessible name.</td>
      </tr>
    </tbody>
  </table>
</div>

## Slots

<div class="component-api-table" role="region" aria-label="StatusDot Slots" tabindex="0">
  <table>
    <thead>
      <tr><th>Name</th><th>Description</th></tr>
    </thead>
    <tbody>
      <tr>
        <td><code>icon</code></td>
        <td>Icon drawn centered inside the dot, in the variant ink. Use a different icon per status so the meaning survives without color. Hidden from screen readers, which read <code>label</code>.</td>
      </tr>
    </tbody>
  </table>
</div>

## Native attributes

The root element is a `<span>`.

The following are passed to the root element:

- HTML attributes.
- `aria-*` attributes.
- `data-*` attributes.
- `class`.
- `style`.
