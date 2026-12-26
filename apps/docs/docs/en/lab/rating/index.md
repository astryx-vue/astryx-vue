---
title: Rating
---

# Rating

A star rating input and read-only display. As an input it renders a `radiogroup` with a single tab stop where arrow keys, Home, and End move focus and selection; on coarse pointers it supports slide-to-select with touch targets expanded toward 44px. With `isReadOnly` it renders as a single `img` supporting fractional fills.

<script setup lang="ts">
import { labRating } from '../../../../components/lab-demos'
</script>

<ClientOnly><DemoExample :demo="labRating" description="Click, use the keyboard, or click the active star again to clear above; a fractional 4.3 read-only average is shown below." locale="en" title="Basic usage" /></ClientOnly>

## Import

```ts
import { Rating } from '@astryx-vue/lab'
```

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | Required | Accessible name for the group, such as `"Your rating"`. |
| `modelValue` | `number \| null` | Required | Current rating (supports `v-model`): whole number from `0` to `max` (`null` or `0` means unrated); read-only values may be fractional (e.g. `4.3`). |
| `max` | `number` | `5` | Number of stars. |
| `isReadOnly` | `boolean` | `false` | Shows the rating as a single named `img` with no tab stop. |
| `isDisabled` | `boolean` | `false` | Prevents changes while staying focusable and announcing disabled. |
| `isClearable` | `boolean` | `false` | Allows click, tap, or Space on the checked star to clear the rating to `null`. Arrow keys, Home, End, and Enter never clear. |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Star size: 16, 24, or 32 pixels. |
| `getStarLabel` | `(star: number, max: number) => string` | Localized catalog | Custom accessible name for a rating value. |

## Events

| Name | Payload | Description |
| --- | --- | --- |
| `update:modelValue` | `value: number \| null` | Fired when a star is chosen or cleared with `isClearable`. |
