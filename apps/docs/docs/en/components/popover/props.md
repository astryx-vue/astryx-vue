---
layout: component-docs
title: Popover
outline: false
footer: false
---

## Popover Props

<div class="component-api-table" role="region" aria-label="Popover props" tabindex="0">
<table><thead><tr><th>Name</th><th>Type</th><th>Default</th><th>Description</th></tr></thead><tbody>
<tr><td><code>placement</code></td><td><code>'above' | 'below' | 'start' | 'end'</code></td><td><code>'below'</code></td><td>Side of the trigger. Flips when there is no room.</td></tr>
<tr><td><code>alignment</code></td><td><code>'start' | 'center' | 'end'</code></td><td><code>'start'</code></td><td>Alignment along the placement axis.</td></tr>
<tr><td><code>isOpen</code></td><td><code>boolean</code></td><td>—</td><td>Controlled visibility. When unset, the trigger manages visibility.</td></tr>
<tr><td><code>isEnabled</code></td><td><code>boolean</code></td><td><code>true</code></td><td>Prevents the trigger from opening the surface when false.</td></tr>
<tr><td><code>width</code></td><td><code>number | string</code></td><td>Trigger width</td><td>Surface width. Numbers are pixels. When unset, the surface is at least as wide as the trigger and at most 320px (and never wider than the viewport).</td></tr>
<tr><td><code>padding</code></td><td><code>0 | 0.5 | 1 | 1.5 | 2 | 3 | 4 | 5 | 6 | 8 | 10</code></td><td><code>3</code></td><td>Inner padding, mapped to the <code>--astryx-spacing-*</code> tokens.</td></tr>
<tr><td><code>label</code></td><td><code>string</code></td><td>—</td><td>Accessible name of the dialog. Provide it when <code>role</code> is <code>dialog</code>. A bottom sheet without one is named by the trigger's text.</td></tr>
<tr><td><code>role</code></td><td><code>'dialog' | 'none'</code></td><td><code>'dialog'</code></td><td>Use <code>dialog</code> for interactive content. Use <code>none</code> when the content already has its own role.</td></tr>
<tr><td><code>isModal</code></td><td><code>boolean</code></td><td><code>true</code></td><td>Makes a <code>dialog</code> popover modal (<code>aria-modal</code>), so the rest of the page is not in use. Ignored with <code>tabBehavior="pageOrder"</code>.</td></tr>
<tr><td><code>tabBehavior</code></td><td><code>'contain' | 'pageOrder'</code></td><td><code>'contain'</code></td><td>Where Tab and Shift+Tab go while the popover is open. <code>contain</code> cycles inside it. <code>pageOrder</code> holds nothing: Tab moves in the page's order, with the popover after its trigger (or after an anchor that takes focus when there is no trigger); Escape closes it only while focus is inside it or on its anchor or trigger, and it is never modal. Use it for a coachmark or a tour step, whose reader must reach the control it describes. A Tab pressed elsewhere is never pulled into the popover. Set it before the popover opens.</td></tr>
<tr><td><code>hasCloseButton</code></td><td><code>boolean</code></td><td><code>true</code></td><td>Shows a close button that is visible only when focused.</td></tr>
<tr><td><code>closeButtonLabel</code></td><td><code>string</code></td><td><code>'Close'</code></td><td>Text and accessible name of the close button.</td></tr>
<tr><td><code>hasAutoFocus</code></td><td><code>boolean</code></td><td><code>true</code></td><td>Moves focus into the surface when it opens.</td></tr>
<tr><td><code>hasLightDismiss</code></td><td><code>boolean</code></td><td><code>true</code></td><td>Closes when the user presses outside the surface and the trigger.</td></tr>
<tr><td><code>hasEscapeDismiss</code></td><td><code>boolean</code></td><td><code>true</code></td><td>Closes when the user presses Escape.</td></tr>
<tr><td><code>anchor</code></td><td><code>HTMLElement | null</code></td><td>—</td><td>External element to anchor to. No trigger wrapper is rendered and the default slot can be omitted; click, keydown and ARIA wiring land on the button inside that element.</td></tr>
<tr><td><code>presentation</code></td><td><code>'popover' | 'bottom-sheet' | 'adaptive'</code></td><td><code>'popover'</code></td><td>The surface that holds the content. <code>popover</code> anchors it to the trigger, <code>bottom-sheet</code> presents it in a modal BottomSheet named by <code>label</code>, and <code>adaptive</code> uses the BottomSheet on a compact touch screen (a coarse pointer on a screen narrower than the theme's <code>md</code> width point or shorter than 500px, so a phone in either orientation) and the anchored popover elsewhere. In a sheet, <code>placement</code>, <code>alignment</code>, <code>width</code>, <code>role</code>, <code>isModal</code> and <code>hasAutoFocus</code> do not apply and <code>padding</code> insets the sheet's content. The sheet always closes on a tap outside it or a swipe down, whatever <code>hasLightDismiss</code> says; Escape follows <code>hasEscapeDismiss</code>. The surface is chosen as it opens and kept until it closes.</td></tr>
</tbody></table>
</div>

## Events

- `openChange(isOpen: boolean)`: fires when the surface opens or closes, including when the user dismisses it.

## Slots

- `default`: the trigger. Use a `button` or an element with `role="button"`. Not needed when `anchor` is set.
- `content`: the surface content.

## Theme

```css
.my-popover {
  --astryx-popover-background: #fff;
  --astryx-popover-foreground: #000;
}
```

- `--astryx-popover-background`: surface background color.
- `--astryx-popover-foreground`: surface text color.
- `--astryx-popover-shadow`: surface shadow.
- `--astryx-popover-z-index`: stacking order of the surface.
