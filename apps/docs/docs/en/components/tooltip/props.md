---
layout: component-docs
title: Tooltip
outline: false
footer: false
---

## Tooltip Props

<div class="component-api-table" role="region" aria-label="Tooltip props" tabindex="0">
<table><thead><tr><th>Name</th><th>Type</th><th>Default</th><th>Description</th></tr></thead><tbody>
<tr><td><code>content</code></td><td><code>string</code></td><td>—</td><td>Tooltip text. Use the <code>content</code> slot for rich content. Text that repeats the trigger's accessible name (its <code>aria-label</code> or visible text) adds no <code>aria-describedby</code>, so a screen reader reads the name once.</td></tr>
<tr><td><code>placement</code></td><td><code>'above' | 'below' | 'start' | 'end'</code></td><td><code>'above'</code></td><td>Side of the trigger. Flips when there is no room.</td></tr>
<tr><td><code>alignment</code></td><td><code>'start' | 'center' | 'end'</code></td><td><code>'center'</code></td><td>Alignment along the placement axis.</td></tr>
<tr><td><code>delay</code></td><td><code>number</code></td><td><code>200</code></td><td>Milliseconds before showing on hover. It starts when a mouse or pen first moves over the trigger, so a trigger that appears under a still pointer does not open.</td></tr>
<tr><td><code>hideDelay</code></td><td><code>number</code></td><td><code>0</code></td><td>Milliseconds before hiding. 0 uses a 100ms bridge so the pointer can reach the bubble.</td></tr>
<tr><td><code>focusTrigger</code></td><td><code>'auto' | 'always' | 'never'</code></td><td><code>'auto'</code></td><td>Whether focus shows the tooltip. auto decides when focus arrives: focus on the trigger itself counts, and focus inside it counts while the trigger is focusable. always counts any focus inside, never ignores focus. Focus a mouse press sends to a non-text trigger opens nothing.</td></tr>
<tr><td><code>touchTrigger</code></td><td><code>'auto' | 'tap' | 'none'</code></td><td><code>'auto'</code></td><td>Tap behavior on touch. auto skips buttons, links, and form controls, but a tap on an aria-disabled control opens its reason. A tap-opened tooltip closes on a tap outside. A touch that turns into a scroll opens nothing.</td></tr>
<tr><td><code>isEnabled</code></td><td><code>boolean</code></td><td><code>true</code></td><td>Disables hover and focus triggers when false.</td></tr>
<tr><td><code>hasHoverIndication</code></td><td><code>'auto' | boolean</code></td><td><code>'auto'</code></td><td>Dashed underline on a text-only trigger. auto applies it only to text.</td></tr>
<tr><td><code>isOpen</code></td><td><code>boolean</code></td><td>—</td><td>Controlled visibility. Hover and focus never change it; with false, keyboard focus that would open the tooltip fires openChange(true) and shows nothing.</td></tr>
<tr><td><code>isDefaultOpen</code></td><td><code>boolean</code></td><td><code>false</code></td><td>Show on mount.</td></tr>
<tr><td><code>anchorsOnSelf</code></td><td><code>boolean</code></td><td><code>false</code></td><td>Skips the wrapper span so the slot root element is the trigger. Needed for headings and paragraphs.</td></tr>
<tr><td><code>anchor</code></td><td><code>HTMLElement | null</code></td><td>—</td><td>External element used as the trigger. No wrapper is rendered, the default slot can be omitted, and focus, hover and <code>aria-describedby</code> are wired to that element.</td></tr>
<tr><td><code>maxWidth</code></td><td><code>SizeValue</code></td><td><code>300</code></td><td>Maximum width of the tooltip, padding included, before content wraps. A number is pixels; a string must be an unsigned positive length with no exponent (such as <code>'24rem'</code> or <code>'50vw'</code>). Non-positive or non-finite numbers, percentages, keywords, functions (<code>calc()</code>, <code>var()</code>), unitless strings, and unknown units fall back to <code>300px</code>.</td></tr>
</tbody></table>
</div>

## Events

- `openChange(isOpen: boolean)`: fires when the tooltip shows or hides. With `isOpen`, it fires with `false` on Escape and the parent decides whether to close.

## Slots

- `default`: the trigger.
- `content`: rich tooltip content. Replaces the `content` prop text.

## Theme

```css
.my-tooltip {
  --astryx-tooltip-background: #000;
  --astryx-tooltip-foreground: #fff;
}
```

- `--astryx-tooltip-background`: bubble background.
- `--astryx-tooltip-foreground`: bubble text color.
- `--astryx-tooltip-indication-color`: dashed underline color.
- `--astryx-tooltip-z-index`: stacking order of the bubble.
