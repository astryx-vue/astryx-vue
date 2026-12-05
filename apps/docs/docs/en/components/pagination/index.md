---
layout: component-docs
title: Pagination
outline: false
footer: false
---

<script setup lang="ts">
import { Badge } from '@astryx-vue/core/Badge'
import { paginationCompact, paginationDots, paginationInput, paginationPageSize, paginationWithTable } from '../../../../components/demos/pagination'
</script>

## Usage

`Pagination` splits a long list into pages. People move with the page buttons or the previous and next controls.

Pass the total and bind the current page:

```vue
<script setup lang="ts">
import { Pagination } from '@astryx-vue/core/Pagination'
import { ref } from 'vue'

const page = ref(1)
const total = ref(100)
</script>

<template>
  <Pagination v-model:page="page" :total="total" />
</template>
```

`pageSize` is how many items each page holds. `showSizeChanger` lets people change that. `showTotal` shows how many items exist and which range the current page covers.

The visible labels are English unless the app calls `provideAstryxLocale('zh-CN')`.


<ComponentAnatomy />

## Best practices

| Guideline | Practice |
| --- | --- |
| <Badge variant="success">Do</Badge> | Use it under tables and lists that are too long for one page. |
| <Badge variant="success">Do</Badge> | Offer `showSizeChanger` when the list is large enough that page length matters. |
| <Badge variant="success">Do</Badge> | Show the total and the current range so people know how much data there is. |
| <Badge variant="success">Do</Badge> | Pass `getPageHref` when each page has its own URL, so a page opens in a new tab and its address can be copied. |
| <Badge variant="success">Do</Badge> | Give each Pagination a distinct `label` when a page has more than one, so screen-reader users can tell the navigation landmarks apart. |
| <Badge variant="error">Don't</Badge> | Navigate in `change` when `getPageHref` is set. The link navigates, so keep `change` for state or analytics. |
| <Badge variant="error">Don't</Badge> | Rely on a long row of page buttons on a narrow screen. Keep the control compact. |

## Examples

<DemoExample :demo="paginationDots" description="Dot pagination steps through a short set of review cards, where position matters more than a page number." locale="en" title="Dots carousel" />

<DemoExample :demo="paginationPageSize" description="Pagination sits under a transactions table, with a control for how many rows each page holds." locale="en" title="Page size selector" />

<DemoExample :demo="paginationWithTable" description="The count variant under a table, at the small size, shows the item range for the current page." locale="en" title="With table" />

<DemoExample :demo="paginationInput" description="Type a page number to jump. First and last sit outside the previous and next buttons. When the total is unknown, pass hasMore instead of a last page." locale="en" title="Page input" />

<DemoExample :demo="paginationCompact" description="The compact readout can opt into first and last buttons when the page count is known." locale="en" title="Compact with first and last" />
