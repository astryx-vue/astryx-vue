---
layout: component-docs
title: Overlay
outline: false
footer: false
---

<script setup lang="ts">
import { Badge } from '@astryx-vue/core/Badge'
import { overlayBottomStrip, overlayHookQuickView, overlayHoverReveal } from '../../../../components/demos/overlay'
</script>

## Usage

`Overlay` lays one piece of content on top of another bounded piece — a photo, a video, a card, any block that owns its own edges — with a scrim between them that darkens or lightens what is underneath so the content on top stays readable. The content is usually a single action or a single label: a quick view button over a gallery thumbnail, a play button over a video poster, a title over a cover image.

```vue
<script setup lang="ts">
import { Button } from '@astryx-vue/core/Button'
import { Overlay } from '@astryx-vue/core/Overlay'
</script>

<template>
  <Overlay>
    <img src="/fjord.jpg" alt="Fjord at dusk">
    <template #content>
      <Button label="Quick view" size="sm" variant="secondary" />
    </template>
  </Overlay>
</template>
```

The default slot is the base content and the `content` slot is what goes on top; without a `content` slot only the base content renders and no scrim appears. The scrim is dark by default, and it does more than paint a background: everything inside it switches to the dark surface theme, so text, icons, and buttons pick up the colors that belong on a dark surface. You do not write any white text yourself. `scrim="light"` does the same for a light scrim, and `scrim={false}` drops the background entirely while keeping the overlay content and its placement.

There are three ways to decide when the overlay shows. `showOn` is pure CSS: `always`, the default, keeps it visible; `hover` shows it while the pointer is over the surface; `focus` shows it only while something inside the surface holds focus. `isOpen` is controlled from JavaScript and wins over both, bound with `v-model:isOpen`:

```vue
<script setup lang="ts">
import { ref } from 'vue'

const isOpen = ref(false)
</script>

<template>
  <Overlay v-model:is-open="isOpen">
    <img src="/fjord.jpg" alt="Fjord at dusk">
    <template #content>
      <Button label="Close" size="sm" variant="secondary" @click="isOpen = false" />
    </template>
  </Overlay>
</template>
```

In hover mode, keyboard focus inside the surface reveals the overlay as well, and it settles back once focus leaves. On a device with a mouse or trackpad, the content a hover or focus overlay hides stays in the tab order: Tab reaches the action while the overlay is hidden, and the focus reveals the overlay, so a keyboard-only user needs nothing focusable before it. While hidden, the content takes no click or tap. A touch device has no hover to follow, so hover mode becomes tap-to-toggle: one tap on the base content opens the overlay, another closes it. A tap that lands on a button or a link that was already inside the surface belongs to that element and does not toggle anything. A focus overlay does not show on touch.

`position` decides how much of the surface the scrim covers. `fill` covers all of it, while `bottom` and `top` are strips pinned to one edge that slide in from that edge and slide back out. `align` places the content inside the scrim: `start` at the leading edge, `end` at the trailing edge, `center` on both axes.

The container copies the border radius of the base content and clips the scrim with the same radius, so the scrim never covers a rounded corner. An `Overlay` is a covering layer that belongs to its own content, not a floating layer over the page: reach for `Popover` when the surface is anchored to a trigger, and for `Dialog` when the user must answer before continuing.

When the container already exists and only the behavior is missing, use `useOverlay` directly. It returns the attributes for the container and the `OverlayScrim` to render inside it:

```vue
<script setup lang="ts">
import { Button } from '@astryx-vue/core/Button'
import { OverlayScrim, useOverlay } from '@astryx-vue/core/Overlay'

const { containerRef, containerProps, scrimProps } = useOverlay({ showOn: 'hover' })
</script>

<template>
  <div ref="containerRef" v-bind="containerProps">
    <img src="/fjord.jpg" alt="Fjord at dusk">
    <OverlayScrim v-bind="scrimProps">
      <Button label="Quick view" size="sm" variant="secondary" />
    </OverlayScrim>
  </div>
</template>
```

The container needs both `containerProps` — which bring the positioning, the clipping, and the tap toggle — and `containerRef`, and the scrim has to render inside that container for the hover and focus selectors to find it. The returned state is reactive: pass a `ref` or a `computed` for options such as `showOn` and `isOpen` and the scrim follows them, while plain values are read once at setup.

A revealed scrim takes pointer input over the area it covers. When the media itself is a link, use a `bottom` or `top` strip instead of the default fill, so a click on the rest of the image still reaches the link.


<ComponentAnatomy />

## Best practices

| Guidance | Practices |
| --- | --- |
| <Badge variant="success">Do</Badge> | Keep it to the actions and labels that belong to this content: quick view, play, a cover title. |
| <Badge variant="success">Do</Badge> | Keep the overlay content short. The more you place on the scrim, the less of the base surface reads and the harder the text is to read. |
| <Badge variant="success">Do</Badge> | Use `showOn="hover"` when keyboard users need the overlay too: it answers to focus as well as to the pointer. |
| <Badge variant="success">Do</Badge> | Give an overlay action a label that names what it does, such as "Quick view". With a mouse or trackpad, Tab reaches it while the overlay is hidden, and focus reveals the overlay. |
| <Badge variant="success">Do</Badge> | Pick the scrim from what is underneath, not from the page theme. A dark photo wants a dark scrim, a bright one wants a light scrim. |
| <Badge variant="error">Don't</Badge> | Put content the user must answer before continuing on it. That belongs in a `Dialog`. |
| <Badge variant="error">Don't</Badge> | Pour long text or a multi-field form onto the scrim. The room over a surface is sized for one line or one button. |
| <Badge variant="error">Don't</Badge> | Use it as a floating layer anchored to a trigger. `Popover`, `Tooltip`, and `Dialog` are the tools for that. |
| <Badge variant="error">Don't</Badge> | Put information people need to choose the item, such as its title or price, only in a hover or focus overlay. On a touch device a hover overlay shows only after a tap, and a focus overlay does not show. |

## Examples

<DemoExample
  :demo="overlayBottomStrip"
  description="A bottom strip carries a badge and two lines of text, and leaves the rest of the image visible."
  locale="en"
  title="Bottom strip"
/>

<DemoExample
  :demo="overlayHoverReveal"
  description="The Quick view button stays hidden until the image is hovered or focused."
  locale="en"
  title="Hover reveal"
/>

<DemoExample
  :demo="overlayHookQuickView"
  description="A product card that is its own overlay container: useOverlay returns the ref and attributes for the Card and the props for one OverlayScrim over the image. Hovering the card, or moving keyboard focus into it, slides in a Quick view button along the bottom of the image. The image stays a clickable link above the strip, and Tab reaches it before Quick view."
  locale="en"
  title="useOverlay — Product Quick View"
/>
