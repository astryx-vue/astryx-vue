---
layout: component-docs
title: useCollapsible
outline: false
footer: false
---

<script setup lang="ts">
import { Badge } from '@astryx-vue/core/Badge'
import { useCollapsibleCustom, useCollapsibleSidePanelTrigger } from '../../../../components/demos/use-collapsible'
</script>

## Usage

Reusable hook that encapsulates the collapsible state machine. Supports three modes: group-controlled (inside `CollapsibleGroup`), controlled (`isOpen` + `onOpenChange`), and uncontrolled (self-managed with `defaultIsOpen`). Used internally by `Collapsible`.

```ts
import { useCollapsible } from '@astryx-vue/core/Collapsible'
```

Call it in `setup()` and read `isOpen` / `isEnabled`, or bind `isOpen` to `v-show`. The hook only owns state; the trigger markup stays yours.

```vue
<script setup lang="ts">
import { useCollapsible } from '@astryx-vue/core/Collapsible'

const { isOpen, triggerProps, regionProps } = useCollapsible({ isCollapsible: true })
</script>

<template>
  <button type="button" v-bind="triggerProps">
    Details
  </button>
  <div v-show="isOpen" v-bind="regionProps">
    Hidden while collapsed.
  </div>
</template>
```

Call it inside a component's `setup`: `regionProps.id` comes from Vue's `useId()`, so server rendering and the client agree. An id made outside `setup` does not match between server and client.

`triggerProps` carries the click, `aria-expanded` and `aria-controls`; `regionProps` carries the `id` the button points at. The button can sit anywhere on the page, and the region can be an inline area or a `Drawer`: pass `setIsOpen` to the drawer's `openChange` so its own close control closes it.

Pass an object to `isCollapsible` for controlled state. `isOpen` is the model ref, usually `v-model:isOpen`:

```ts
const isOpen = ref<boolean | undefined>(false)
const collapsible = useCollapsible({
  isCollapsible: { isOpen, onOpenChange: (next) => { isOpen.value = next } },
})
```

## Best practices

| Guidance | Practices |
| --- | --- |
| <Badge variant="success">Do</Badge> | Use the hook directly when building custom collapsible components that need Astryx collapsible behavior without the `Collapsible` wrapper. |
| <Badge variant="success">Do</Badge> | For accordion behavior, wrap items in `CollapsibleGroup` and pass unique `value` props. |
| <Badge variant="success">Do</Badge> | When a button elsewhere on the page opens an inline area or a side panel, bind `triggerProps` on the button and `regionProps` on the area, so a screen reader hears whether the area is open. |
| <Badge variant="error">Don't</Badge> | Write `aria-expanded` or `aria-controls` by hand on a button that `useCollapsible` drives; `triggerProps` already carries both. |
| <Badge variant="error">Don't</Badge> | Pass local `isOpen`, `defaultIsOpen`, or `onOpenChange` expecting them to run for a `value`-bound group item; the group owns that state and notification path. |
| <Badge variant="error">Don't</Badge> | Implement your own open/close state when `useCollapsible` already provides it; the hook handles group coordination automatically. |

## Examples

Custom disclosure UI built directly with `useCollapsible` for headless open/close state.

<DemoExample
  :demo="useCollapsibleCustom"
  description="Custom disclosure UI built directly with useCollapsible for headless open/close state."
  locale="en"
  title="useCollapsible — Custom Disclosure"
/>

A separate button opens a side panel: `useCollapsible` gives the button its click and disclosure state, and the drawer the id the button points at.

<DemoExample
  :demo="useCollapsibleSidePanelTrigger"
  description="A separate button opens a side panel: useCollapsible gives the button its click and disclosure state, and the drawer the id the button points at."
  locale="en"
  title="useCollapsible — Side Panel Trigger"
/>
