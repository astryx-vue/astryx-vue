---
layout: component-docs
title: Comment Pin
outline: false
footer: false
---

<script setup lang="ts">
import { Badge } from '@astryx-vue/core/Badge'
import { commentPinPlacement } from '../../../../components/demos/comment-pin'
</script>

## Usage

`CommentPin` is an avatar-first button that opens one anchored annotation thread, or a group of threads the host put together. A single pin shows its lead participant. A grouped pin shows up to three participant circles, two plus an ellipsis when more than three people take part, and the exact thread total. While any thread it stands for is unread, an accent dot follows the total.

The pin owns no comments, no open state, and no coordinates. Open the area it annotates in `@click`, and pass that area's open state to `isHighlighted`. With a popover thread, also bind the popover trigger's `aria-expanded` to the pin.

```vue
<script setup lang="ts">
import { CommentPin } from '@astryx-vue/core/CommentPin'
import { ref } from 'vue'

const isOpen = ref(false)
</script>

<template>
  <CommentPin
    label="Open comment from Ada Lovelace"
    :participants="[{ id: 'ada', name: 'Ada Lovelace', src: '/ada.jpg' }]"
    :is-highlighted="isOpen"
    :aria-expanded="isOpen"
    @click="isOpen = !isOpen"
  />
</template>
```

Map an anchor to the pin's logical bottom-start corner, not its center. In a margin, put the pin's inline-start edge on the anchor and translate it up by its full height. Over media, which does not mirror, use physical `left` and `top`, and in right-to-left also translate the pin back by its own width.

The pin never removes itself. Render a pin only for discussion that should show; to hide resolved threads, stop rendering their pins. Before removing a pin that has focus, move focus to the thread's entry in your comments list, the next pin, or the annotated content.

<ComponentAnatomy />

## Best practices

| Guidance | Practice |
| --- | --- |
| <Badge variant="success">Recommended</Badge> | Pass the lead commenter first. For a group, pass every distinct participant; the pin shows up to three circles and summarizes the rest with an ellipsis. |
| <Badge variant="success">Recommended</Badge> | Write a complete `label`, such as “Open 4 grouped annotations from Ada and Lin, 2 unread”. Avatars, the total, and the unread dot are decorative. |
| <Badge variant="success">Recommended</Badge> | Keep coordinates, collision handling, grouping, and which thread is open in the host. |
| <Badge variant="error">Avoid</Badge> | Using an ordinal number as the marker identity. Numbers shift as annotations are added, removed, or grouped. |
| <Badge variant="error">Avoid</Badge> | Putting links or buttons inside the pin. The pin is the one action. |
| <Badge variant="error">Avoid</Badge> | Slicing `participants` yourself to control the overflow. |

## Examples

<DemoExample :demo="commentPinPlacement" description="One grouped pin over an image and one pin in the margin. Clicking a pin highlights it; clicking it again clears the highlight." locale="en" title="Host-owned placement" />
