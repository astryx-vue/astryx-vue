---
title: RubyAnnotation
---

# RubyAnnotation

Renders pinyin, zhuyin, or furigana readings above base characters using semantic `<ruby>/<rp>/<rt>` markup. Readings use `user-select: none`, so selecting and copying returns only the base text.

<script setup lang="ts">
import { labRubyAnnotation } from '../../../../components/lab-demos'
</script>

<ClientOnly><DemoExample :demo="labRubyAnnotation" description="Displays Chinese pinyin and Japanese furigana with a toggle to hide or show readings." locale="en" title="Basic usage" /></ClientOnly>

## Import

```ts
import { RubyAnnotation, segmentsToText } from '@astryx-vue/lab'
```

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `segments` | `RubySegment[]` | Required | Annotated segments `{ text: string; reading?: string \| null }`. Concatenating `text` reproduces the passage exactly. |
| `hasReadings` | `boolean` | `true` | Whether readings are shown. When `false`, renders plain base text. |
| `annotationLang` | `string` | `undefined` | BCP-47 language tag for the annotation, set on `<rt>` (e.g. `'zh-Latn'`, `'zh-Bopo'`, `'ja'`). |
| `lang` | `string` | `undefined` | BCP-47 language tag for the base text, set on the root element. |
| `annotationRatio` | `number` | `0.55` | Annotation size as a ratio of the base font size, rounded to whole pixels when `round()` is supported. |

## Utilities

- `segmentsToText(segments: RubySegment[]): string`: concatenates segment base text.
