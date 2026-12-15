---
layout: component-docs
title: Date Range Input
outline: false
footer: false
---

<script setup lang="ts">
import { Badge } from '@astryx-vue/core/Badge'
import { dateRangeInputPresets, dateRangeInputSheet, dateRangeInputValidation } from '../../../../components/demos/date-range-input'
</script>

## Usage

`DateRangeInput` selects a start date and an end date. The value is `{ start, end }` with ISO dates, or `null`.

```vue
<script setup lang="ts">
import type { DateRange } from '@astryx-vue/core/DateRangeInput'
import { DateRangeInput } from '@astryx-vue/core/DateRangeInput'
import { shallowRef } from 'vue'

const range = shallowRef<DateRange | null>(null)
</script>

<template>
  <DateRangeInput v-model="range" label="Date range" />
</template>
```

The popover shows two months under one header. The first click sets the start. The second click commits the range when the span is allowed. Clicking the start again commits a single day when the shortest span is one day, and cancels the selection otherwise. The closed field omits the year when both ends are in the current year; on the server and while hydrating the year is always written, so a server in another time zone cannot cause a mismatch. Presets stay beside the calendars. When the presets and one month no longer fit side by side, the presets stack above the calendar and the popover scrolls inside the layer. When the two months no longer fit side by side, they wrap onto separate rows. A constraint can still turn individual days off. While a change is saving, the field cannot be edited.

On a phone or a tablet (a coarse primary pointer, whatever the screen width), the field opens a bottom sheet titled with its label instead. On a compact screen the months scroll vertically under one weekday row; on a wider screen two months sit side by side and later months slide in sideways. The first tap marks a start and the second ends the range; a second tap before the start swaps the two. Apply at the bottom writes the range to the field and closes the sheet. Closing the sheet without Apply (a swipe down, a scrim tap, Escape) keeps the field's value, and the next opening starts from it. With a start marked, Escape drops only the start and keeps the sheet open. Presets show as one row of chips under the title that scrolls sideways; a chip only fills the sheet's range, and Apply still saves it. `presentation="popover"` keeps the popover on every device; `presentation="bottom-sheet"` shows the sheet on every device.


<ComponentAnatomy />

## Best practices

| Guideline | Practice |
| --- | --- |
| <Badge variant="success">Do</Badge> | Offer presets for the ranges people pick most often. |
| <Badge variant="success">Do</Badge> | Set `minRangeSpan` and `maxRangeSpan` when a one-day or a very long range is invalid. Counts include both ends. |
| <Badge variant="success">Do</Badge> | Keep the adaptive default so touch users pick in the bottom sheet. Set `presentation="popover"` only where the popover must show on every device. |
| <Badge variant="error">Don't</Badge> | Use it for one date. DateInput is the control for that. |

## Examples

<DemoExample :demo="dateRangeInputValidation" description="Error, warning, and success on a filled range." locale="en" title="Validation" />
<DemoExample :demo="dateRangeInputPresets" description="Presets for the last 7, 14, 30, and 90 days, or a custom range." locale="en" title="With presets" />
<DemoExample :demo="dateRangeInputSheet" description="The bottom sheet on every device: scrolling months, presets under the title, and Apply to save." locale="en" title="Bottom sheet" />
