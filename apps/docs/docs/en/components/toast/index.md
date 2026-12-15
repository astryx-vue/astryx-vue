---
layout: component-docs
title: Toast
outline: false
footer: false
---

<script setup lang="ts">
import { Badge } from '@astryx-vue/core/Badge'
import { toastAction, toastDedup, toastDismiss, toastStacking, toastTypes } from '../../../../components/demos/toast'
</script>

## Usage

Place `ToastViewport` once near the root of your app, then call `useToast` from any component.

On a touch screen, a swipe toward the toast's edge dismisses it: down when it sits at the bottom, up when it sits at the top. A quick flick dismisses a toast of any height. The first move decides the touch: toward the edge it is the swipe, and any other way it is left to the page's scroll. A swipe that starts on a button or link does not dismiss. A mouse drag does not dismiss either.

```vue
<script setup lang="ts">
import { ToastViewport, useToast } from '@astryx-vue/core/Toast'

const toast = useToast()

toast({ body: 'Saved successfully', type: 'success' })
</script>

<template>
  <div>
    <button @click="toast({ body: 'Saved' })">
      Save
    </button>
    <ToastViewport />
  </div>
</template>
```

`ToastViewport` keeps the page light: the toast region, the toast cards and the swipe load with the first toast, or once the page has loaded and the browser is idle. Until then the page has no toast region, and a toast shown in the meantime waits and appears once they load. During server-side rendering `ToastViewport` renders nothing.

If the download fails, the waiting toasts show as plain text at the bottom of the page, are announced once, and still hide when their time ends. The next toast, a retry 1 s and 4 s later, or the network coming back loads it again, and the toasts then show as cards without being announced again. While a modal such as Dialog is open, the plain text shows inside it; inside a Lightbox, a MobileNav or your own modal `<dialog>`, it stays on the page behind the modal.


<ComponentAnatomy />

## Keyboard

| Key | Action |
| --- | --- |
| <kbd>F6</kbd> | Moves focus to the first control in the newest toast, such as its action or close button. Disabled controls and controls that cannot take focus are skipped. When the newest toast has no control, focus lands on the notifications region itself. Does nothing when focus is already inside a toast, and is left to the browser when no toast is showing. |
| <kbd>Tab</kbd> / <kbd>Shift</kbd>+<kbd>Tab</kbd> | Moves between the controls in the toasts, or out of them back to the page. |

Dismissing a toast reached with <kbd>F6</kbd> hands focus to a remaining toast. When none is left, focus returns to the element that had it before <kbd>F6</kbd>.

Screen readers announce a new toast's text but not its buttons. While toasts show, they sit in a page region (landmark) named "Notifications". Press <kbd>F6</kbd> to reach their buttons.

## Best practices

| Guidance | Practice |
| --- | --- |
| <Badge variant="success">Recommended</Badge> | Put `ToastViewport` at the top level so toasts overlay every page. |
| <Badge variant="success">Recommended</Badge> | Use `type="error"` for failures and rely on `role="alert"`. |
| <Badge variant="success">Recommended</Badge> | Keep toast copy short — one line describing the outcome is enough. |
| <Badge variant="error">Don't</Badge> | Flood the screen with many toasts at once. |
| <Badge variant="error">Don't</Badge> | Use toasts for actions that need user confirmation. |

## Examples

<DemoExample
  :demo="toastAction"
  description="A persistent toast can end with a button or a link, for undoing a delete or opening a report."
  locale="en"
  title="Action"
/>

<DemoExample
  :demo="toastDedup"
  description="uniqueID collapses repeats. ignore keeps the first toast; overwrite replaces it, for a progress percentage."
  locale="en"
  title="Deduplication"
/>

<DemoExample
  :demo="toastDismiss"
  description="useToast returns a function that dismisses that toast. Use it when a long-running operation should close the notice itself."
  locale="en"
  title="Dismiss"
/>

<DemoExample
  :demo="toastStacking"
  description="Toasts stack vertically and animate in and out. Clicking again queues another one."
  locale="en"
  title="Stacking"
/>

<DemoExample
  :demo="toastTypes"
  description="Info and error side by side. Info goes away on its own; error stays until it is dismissed."
  locale="en"
  title="Types"
/>
