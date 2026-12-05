---
title: Tour
---

# Tour

Tour introduces features through a sequence of steps anchored to elements on the page. The steps are data: pass them as `steps`, and the app names the active step with `v-model:activeId`. One callout moves between the steps' anchors, with a highlight ring around the anchor and an optional backdrop. It is a Lab component and ships only under the `canary` tag.

<script setup lang="ts">
import { labTour } from '../../../../components/lab-demos'
</script>

<ClientOnly><DemoExample :demo="labTour" description="Start the tour and move through three actions with Next, Back, Done, Skip, the close button, or Escape." locale="en" title="Basic usage" /></ClientOnly>

## Import

```ts
import type { TourStep } from '@astryx-vue/lab'
import { Tour } from '@astryx-vue/lab'
```

## Steps and the active step

The app owns which step shows. `activeId` names it; `null` means the tour is not running. Back, Next and Skip emit `update:activeId` with the step they move to, and the tour emits `end` with a reason when it ends: set `activeId` to `null` there, and use the reason to decide what to persist.

```vue
<script setup lang="ts">
import type { TourEndReason, TourStep } from '@astryx-vue/lab'
import { ref, shallowRef } from 'vue'

const activeId = ref<string | null>(null)
const save = shallowRef<HTMLElement | null>(null)
const steps: TourStep[] = [
  { id: 'save', title: 'Save your work', body: 'Changes save automatically.', anchorRef: save },
]
function end(reason: TourEndReason) {
  activeId.value = null
  // complete means finished; skip, close, escape and backdrop leave early.
}
</script>

<template>
  <button ref="save" type="button">
    Save
  </button>
  <Tour v-model:active-id="activeId" :steps="steps" @end="end" />
</template>
```

To make a step conditional, leave it out of the array: the step count and Back and Next follow the array. When the app takes the active step out, the step after it takes its place and the tour emits `update:activeId` with it; with none after it, the tour ends with `complete`.

`end` reasons: `complete` is Done on the last step, `skip` is the Skip control, `close` is the close button, `escape` is the Escape key, and `backdrop` is a press on the dimmed page.

## Missing anchors and preparation

A step's `showAction` runs before the step reads its anchor, for example to open the panel the anchor is in; the tour waits for a returned promise and shows no callout meanwhile. A rejected promise counts as a missing anchor. When a step starts and its `anchorRef` holds no element in the document, the tour emits `missingAnchor` once and follows `missingAnchorBehavior`: `center` shows the callout in the middle of the viewport, `skipStep` moves on in the direction the person was going, and `endTour` ends the tour with `complete`. A step without `anchorRef` always shows centered.

## Tour props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `steps` | `readonly TourStep[]` | Required | The steps, in order. |
| `activeId` | `string \| null` | Required | The id of the active step, bound with `v-model:activeId`. `null` means the tour is not running. |
| `missingAnchorBehavior` | `'center' \| 'skipStep' \| 'endTour'` | `'center'` | What a step does when it starts without its anchor in the document. |
| `hasScrollIntoView` | `boolean` | `true` | Scrolls an anchor that is out of view into view when its step shows. |
| `hasStepCount` | `boolean` | `false` | Shows the step count, such as `2 of 3`. |
| `hasSkipButton` | `boolean` | `false` | Shows a Skip control that ends the tour with `skip`. |
| `hasBackdrop` | `boolean` | `false` | Dims the page around the anchor. A step with a backdrop is modal: Tab stays in the callout and a press outside it ends the tour with `backdrop`. Without it only the ring shows, and the person can press the control the step introduces. Set it before the tour starts. |
| `nextLabel` | `string` | Translated | Words for the Next control. |
| `doneLabel` | `string` | Translated | Words for the Done control. |
| `skipLabel` | `string` | Translated | Words for the Skip control. |

## TourStep

| Field | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | Required | Names the step. Unique in `steps`. |
| `title` | `string` | Required | The callout's heading and the dialog's name. |
| `body` | `string \| (() => VNodeChild)` | — | The callout's body. |
| `anchorRef` | `MaybeRefOrGetter<HTMLElement \| null \| undefined>` | — | The element the step describes: a template ref, an element, or a getter. The callout sits beside it and a ring marks it. Without it the callout shows in the center of the viewport. |
| `placement` | `'above' \| 'below' \| 'start' \| 'end'` | `'below'` | Which side of the anchor the callout uses; it flips when space runs out. |
| `alignment` | `'start' \| 'center' \| 'end'` | `'start'` | Alignment along that side. |
| `showAction` | `() => void \| Promise<void>` | — | Runs before the step reads its anchor. |

## Events

| Name | Payload | Description |
| --- | --- | --- |
| `update:activeId` | `id: string` | The step Back, Next or a skipped missing anchor moves to, or the step that takes the place of an active step that left the array. |
| `end` | `reason: TourEndReason` | The tour ended. Set `activeId` to `null`. |
| `missingAnchor` | `id: string` | A step started without its anchor. Emitted once for each such start. |

## Accessibility

The callout is a dialog named by the step's title and described by its body. When a step starts while focus is on the tour (in the callout, on the shown anchor, or nowhere), focus moves to the title; when the person has placed focus elsewhere, it stays there and the title is announced politely instead. Without a backdrop, Tab can leave the callout for the page, so a step can introduce a control the person then operates. When the tour ends, focus returns to the last step's anchor if it can take focus, otherwise to the element that had focus when the tour started. The highlight is a separate element and never changes the anchor's classes or styles; it is measured again on scroll and resize.
