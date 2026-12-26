---
title: RubyAnnotation
---

# RubyAnnotation

使用标准语义标签 `<ruby>/<rp>/<rt>` 在字符上方渲染拼音、注音符号或振假名等读音。注音设置了 `user-select: none`，选中复制时只得到原文不含注音。

<script setup lang="ts">
import { labRubyAnnotation } from '../../../../components/lab-demos'
</script>

<ClientOnly><DemoExample :demo="labRubyAnnotation" description="展示中文拼音和日文振假名，并可切换显示或隐藏注音。" locale="zh" title="基本用法" /></ClientOnly>

## 导入

```ts
import { RubyAnnotation, segmentsToText } from '@astryx-vue/lab'
```

## 属性

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `segments` | `RubySegment[]` | 必填 | 注音片段数组 `{ text: string; reading?: string \| null }`，拼接 `text` 需精确还原原文。 |
| `hasReadings` | `boolean` | `true` | 是否显示注音；为 `false` 时渲染纯原文文本。 |
| `annotationLang` | `string` | `undefined` | 注音的 BCP-47 语言标签，写入 `<rt>`（如 `'zh-Latn'`、`'zh-Bopo'`、`'ja'`）。 |
| `lang` | `string` | `undefined` | 原文的 BCP-47 语言标签，写入根元素。 |
| `annotationRatio` | `number` | `0.55` | 注音相对正文字号的比例，浏览器支持 `round()` 时按整像素取整。 |

## 工具函数

- `segmentsToText(segments: RubySegment[]): string`：拼接所有片段的原文文本。
