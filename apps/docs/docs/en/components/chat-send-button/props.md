---
layout: component-docs
title: Chat Send Button
outline: false
footer: false
---

## Props

<div class="component-api-table" role="region" aria-label="ChatSendButton props" tabindex="0">
<table><thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead><tbody>
<tr><td><code>isStopShown</code></td><td><code>boolean</code></td><td>Composer's value</td><td>Shows stop instead of send. Leave it unset inside a composer and the shell decides.</td></tr>
<tr><td><code>isDisabled</code></td><td><code>boolean</code></td><td>Inverse of whether the draft can be sent</td><td>Disables send. Does not disable stop. Leave it unset inside a composer to follow the shell's readiness.</td></tr>
<tr><td><code>size</code></td><td><code>'sm' | 'md'</code></td><td><code>'md'</code></td><td>Button size, forwarded to <code>Button</code>.</td></tr>
</tbody></table>
</div>

## Events

<div class="component-api-table" role="region" aria-label="ChatSendButton events" tabindex="0">
<table><thead><tr><th>Event</th><th>Payload</th><th>Description</th></tr></thead><tbody>
<tr><td><code>send</code></td><td>—</td><td>Send was activated. Inside a composer without this listener the current draft is submitted for you.</td></tr>
<tr><td><code>stop</code></td><td>—</td><td>Stop was activated. Inside a composer without this listener the shell's stop action runs.</td></tr>
<tr><td><code>click</code></td><td><code>MouseEvent</code></td><td>Follows the send or stop action.</td></tr>
</tbody></table>
</div>

## Slots

<div class="component-api-table" role="region" aria-label="ChatSendButton slots" tabindex="0">
<table><thead><tr><th>Slot</th><th>Description</th></tr></thead><tbody>
<tr><td><code>sendIcon</code></td><td>Replaces the send glyph. When passed, it wins over the theme's <code>chat-send-button-send</code> icon slot; an empty slot hides the glyph. The glyph is the button's only visible content and screen readers still announce Send, so leave it empty only when the button's own styling paints the send affordance, with a property other than <code>background-image</code> (which carries the hover and pressed overlay), and only in the send state.</td></tr>
<tr><td><code>stopIcon</code></td><td>Replaces the stop square.</td></tr>
</tbody></table>
</div>

## Theming

The theme target is `chat-send-button`, on the button itself, with no states or visual props. The send glyph is the component icon slot `chat-send-button-send`: without a `sendIcon` slot, a theme can map it to another shared icon, or to `null` to hide the glyph, without changing `arrowUp` anywhere else. A mapped glyph takes the button's icon size, like the default arrow. The stop glyph is not affected by this slot.

```ts
defineTheme({
  name: 'brand',
  componentIcons: { 'chat-send-button-send': 'check' },
  components: { 'chat-send-button': { base: { boxShadow: 'none' } } },
})
```
