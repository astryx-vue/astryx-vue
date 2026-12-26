---
layout: component-docs
title: useKeyboardHint
outline: false
footer: false
---

<script setup lang="ts">
import { Badge } from '@astryx-vue/core/Badge'
import { useKeyboardHintStarRating } from '../../../../components/demos/use-keyboard-hint'
</script>

## Usage

Shows a "← → to navigate" hint anchored to the focused item the first time a roving-tabindex composite receives keyboard focus. It teaches sighted keyboard users that arrow keys move within the group. The hint renders arrow keys with `Kbd`, is positioned `fixed` below the focused element, aligned to its start edge (shifted back inside the viewport when it does not fit), so overflow containers never clip it, and is `aria-hidden`. It stays until the first arrow press, Escape (which closes only the hint and leaves focus where it is), or focus leaving the group, and after a dismissal it does not show again for that instance. Reach for the hook directly when building a custom roving-tabindex widget; `SegmentedControl` mounts it automatically (showing all four arrows outside a toolbar, or horizontal arrows inside one), while `Toolbar` and `TabList` do not.

The `Hint` component returned by the hook is rendered inside the composite container, as its last child.

```ts
import { useKeyboardHint } from '@astryx-vue/core'
```

## Best practices

| Guidance | Practices |
| --- | --- |
| <Badge variant="success">Do</Badge> | Compose the returned `onFocus` and `onKeyDown` with your existing handlers rather than replacing them: call `onKeyDown` first (it only dismisses, never prevents), then your navigation handler. |
| <Badge variant="success">Do</Badge> | Render `Hint` as the last child of the composite container; it is `position: fixed` and `aria-hidden`, so it never affects layout or the accessibility tree. |
| <Badge variant="success">Do</Badge> | Match `orientation` to the arrow keys your widget actually responds to so the hint shows the correct icons. |
| <Badge variant="error">Don't</Badge> | Use for single controls or widgets without roving-tabindex navigation; the hint only makes sense where arrows move focus within a group. |

## Examples

Common configurations, variations, and states.

<DemoExample
  :demo="useKeyboardHintStarRating"
  description="A custom five-star rating with one Tab stop calls useKeyboardHint directly: tabbing into it shows a &quot;← → to navigate&quot; hint, the first arrow press dismisses it, and tabbing back in does not show it again."
  locale="en"
  title="useKeyboardHint — Arrow-key Hint"
/>
