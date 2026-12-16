---
layout: component-docs
title: Tab List
outline: false
footer: false
---

<script setup lang="ts">
import { Badge } from '@astryx-vue/core/Badge'
import { tabListActions, tabListBadges, tabListEdge, tabListFill, tabListIcons, tabListOverflow, tabListScroll, tabListStatus } from '../../../../components/demos/tab-list'
</script>

## Usage

Import `TabList` and `Tab` from their dedicated entry and control selection with `v-model:value`.

```vue
<script setup lang="ts">
import { Tab, TabList } from '@astryx-vue/core/TabList'
import { ref } from 'vue'

const value = ref('overview')
</script>

<template>
  <TabList v-model:value="value">
    <Tab value="overview">
      Overview
    </Tab>
    <Tab value="props">
      Props
    </Tab>
    <Tab value="examples">
      Examples
    </Tab>
  </TabList>
</template>
```


<ComponentAnatomy />

## Best practices

| Guidance | Practice |
| --- | --- |
| <Badge variant="success">Recommended</Badge> | Leave `role` unset for a navigation landmark that marks the current tab with `aria-current="true"`. Set `role="tablist"` to opt into the tabs pattern, with `role="tab"` and `aria-selected`. Tabs wider than the strip scroll sideways by default. |
| <Badge variant="success">Recommended</Badge> | Give each `Tab` a unique `value` for selection and keyboard navigation. |
| <Badge variant="success">Recommended</Badge> | Use `disabled` for unavailable tabs; keyboard navigation skips them automatically. |
| <Badge variant="success">Recommended</Badge> | Set `edge="outset"` when a tab bar sits under a heading or above content in a padded Card, Section, or page region, so its first label lines up with them; use `edge="bleed"` when its divider should also reach the container's edges. When other content shares the row, use `edge="outsetStart"` if it comes after the tabs and `edge="outsetEnd"` if it comes before them. |
| <Badge variant="error">Don't</Badge> | Put too many tabs in a single strip; consider scrolling or reorganizing content when it overflows. |
| <Badge variant="error">Don't</Badge> | Use TabList for page-level navigation; Breadcrumbs or Link are better for wayfinding. |

## Examples

<DemoExample
  :demo="tabListFill"
  description="With layout set to fill, the tabs share the width of the row and a divider sits under the list."
  locale="en"
  title="Fill layout"
/>

<DemoExample
  :demo="tabListEdge"
  description="In a Card, the outset edge puts the first label on the line of the heading and the text, while the tab's hover and focus paint reaches into the card's padding. The bleed edge also runs the divider to the card's edges."
  locale="en"
  title="Line up with the content"
/>

`edge` reads the padding of the nearest container that publishes it: a Card, Section, Dialog, BottomSheet, or Drawer, a Layout region, or a padded ScrollableArea. Outside one, and with `layout="fill"`, in a toolbar or in a banner, the outset values place the tabs as `padded` does. When the container's padding is smaller than a tab's own inset, the label moves only as far as that padding. A theme's `paddingInline`, `paddingInlineStart`, `paddingInlineEnd`, or `padding` shorthand whose left and right match on the base `tab` target sets how far the edge tabs move, also when it is set only in a `@dark` or `@light` block; a `paddingLeft`, a `paddingRight` or a shorthand whose left and right differ does not. A selected-state, size or TabMenu padding wider than the base one moves its tab only as far as the base padding, so that label stays the difference inside the line. `isFullBleed` and `edgeCompensation="inline"` still work as deprecated names of `edge="bleed"`; set `edge` in new code, and `edge` wins when both are written.

<DemoExample
  :demo="tabListActions"
  description="Tabs stay on the left and the filter and create buttons sit on the right. With a divider, the buttons use the same size as the tabs."
  locale="en"
  title="With actions"
/>

<DemoExample
  :demo="tabListBadges"
  description="A badge after the label. Error is for a count that needs attention; neutral is for an ordinary count."
  locale="en"
  title="With badge"
/>

<DemoExample
  :demo="tabListIcons"
  description="An icon before the label, so each tab is recognizable before the word is read."
  locale="en"
  title="With icons"
/>

<DemoExample
  :demo="tabListScroll"
  description="When the tabs are wider than the strip, it scrolls horizontally. The hidden edge fades, arrows appear for pointers that can hover, and the selected tab is scrolled into view."
  locale="en"
  title="Scrolling strip"
/>

<DemoExample
  :demo="tabListOverflow"
  description="Tabs that do not fit inline go into a TabMenu. Choosing one makes it the selected tab."
  locale="en"
  title="With overflow menu"
/>

<DemoExample
  :demo="tabListStatus"
  description="A status dot after the label shows whether an environment is healthy."
  locale="en"
  title="With status dot"
/>
