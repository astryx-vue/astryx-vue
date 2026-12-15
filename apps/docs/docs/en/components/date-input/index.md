---
layout: component-docs
title: Date Input
outline: false
footer: false
---

<script setup lang="ts">
import { Badge } from '@astryx-vue/core/Badge'
import { dateInputClearable, dateInputRange, dateInputFormats, dateInputDescription, dateInputValidation, dateInputField, dateInputNative, dateInputSheet } from '../../../../components/demos/date-input'
</script>

## Usage

`DateInput` is a text field with a calendar button. People can type a date or open the calendar and pick a day.

Bind a date:

```vue
<script setup lang="ts">
import { DateInput } from '@astryx-vue/core/DateInput'
import { ref } from 'vue'

const date = ref(null)
</script>

<template>
  <DateInput v-model="date" />
</template>
```

The value is a local date. The field writes it back as a long date, such as March 21, 2026. It can also show a short date, a weekday, the system date, or custom text. A description can sit under the label, and validation can change the border or add a message under the field.

The calendar can open in a popover or a bottom sheet. The sheet shows one month at a time. Every open starts on the value's month with its day selected, or on the current month without a value; a value outside `min` and `max` opens on the nearest bound's month with no day selected. A value change does not move the open sheet. Under a finger it pages like the iOS calendar: a swipe moves one month at most, either a quick flick or a drag past half the month, and settles on the iOS paging curve. The title changes as the drag crosses half a month. A drag in the sheet becomes the calendar's once it has moved 10px sideways; otherwise it moves the sheet. A trackpad swipe pages the same way when it ends. With a mouse or trackpad as the main pointer the calendar scrolls natively and rests on a whole month. The arrows move one month, and a tap during the slide goes on to the next month. The title always names the month the calendar is heading to. In the first or last month of the range, the arrow pointing outward hides but keeps its place, so the other arrow does not move; if it had focus, focus moves to the other arrow. Under Reduce Motion the month changes with a 200ms fade instead of a slide. PageUp and PageDown move the keyboard focus by a month, and by a year with Shift. Only the month on screen holds a Tab stop. Picking a day writes it immediately, and Save closes the sheet. The month title opens month and year wheels. Under a finger those wheels move like the time wheels: they follow the drag, coast, and spring onto a row. With a mouse, the time and month columns are scrollable lists whose rows tip toward the ends of the column as they scroll away. The depth cue fades the row colour from the primary text colour to halfway to the secondary one, not the opacity, so every row keeps AA contrast; the selected row and disabled rows keep their own colours, and with Reduce Motion the rows stay flat and keep the colour fade. The system date control can be used all the time, or only on a touch device. When nothing is specified, a mouse gets the popover and a coarse pointer gets the system control. While a change is saving, the field cannot be edited. The save runs after the new value is written. The label can carry a hint and mark the field optional or required. The popover can show two months, and the week can start on a chosen day.

With a mouse the field follows the WAI-ARIA combobox pattern with a dialog popup: a click in the field, the calendar button, ArrowDown, or Alt+ArrowDown opens the calendar, and Escape closes it and returns focus to the field. A press in the field's own input, clear button, or label keeps the calendar open; a press elsewhere, or focus moving out of the field and the calendar, closes it. Enter submits the form as in any text field, unless half-typed text is still waiting to become the value or the field is disabled or saving. A disabled or saving field stays in the tab order.


<ComponentAnatomy />

## Best practices

| Guideline | Practice |
| --- | --- |
| <Badge variant="success">Do</Badge> | Turn on `clearable` when the date is optional. |
| <Badge variant="success">Do</Badge> | Set `min` and `max` so people cannot pick a date the product will reject. |
| <Badge variant="success">Do</Badge> | Use a placeholder that shows the expected format. |
| <Badge variant="success">Do</Badge> | Use `disabledMessage` to say why the field is disabled, instead of wrapping it in a Tooltip. |
| <Badge variant="error">Don't</Badge> | Use it when the value needs a time of day. This field is a calendar date. |

## Examples

<DemoExample
  :demo="dateInputClearable"
  description="An optional event date with a clear button. The line above shows the selected value."
  locale="en"
  title="Clearable"
/>

<DemoExample
  :demo="dateInputDescription"
  description="Helper text under the label explains what the date is for."
  locale="en"
  title="Description"
/>

<DemoExample
  :demo="dateInputFormats"
  description="The same committed date as a short month, a long month, a weekday, an ISO date, or a custom string."
  locale="en"
  title="Formats"
/>

<DemoExample
  :demo="dateInputRange"
  description="Only the 8th through the 21st of the current month can be selected. A coarse pointer opens a bottom sheet."
  locale="en"
  title="Min and max"
/>

<DemoExample
  :demo="dateInputValidation"
  description="Error, warning, and success, each with a message."
  locale="en"
  title="Validation"
/>

<DemoExample
  :demo="dateInputField"
  description="The date is written first, and the field stays busy until the save finishes. Weekends cannot be picked. The other field is marked optional."
  locale="en"
  title="Saving and labels"
/>

<DemoExample
  :demo="dateInputNative"
  description="The browser date control, with the committed day still shown as a long date."
  locale="en"
  title="System date"
/>

<DemoExample
  :demo="dateInputSheet"
  description="A bottom sheet on both mouse and touch. Picking a day writes it, and Save closes the sheet."
  locale="en"
  title="Bottom sheet"
/>
