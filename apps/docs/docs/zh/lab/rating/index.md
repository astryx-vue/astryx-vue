---
title: Rating
---

# Rating

星级评分输入与只读展示。交互态是一个 `radiogroup`：单个 Tab 停靠点，方向键、Home、End 同步移动焦点并选择；粗指针下支持手指或手写笔滑选并自动扩大到 44px 触控热区。只读态渲染为单个 `img`，支持小数部分填充。

<script setup lang="ts">
import { labRating } from '../../../../components/lab-demos'
</script>

<ClientOnly><DemoExample :demo="labRating" description="上方可点击、键盘选择或再次点击清空，下方是 4.3 分的只读小数展示。" locale="zh" title="基本用法" /></ClientOnly>

## 导入

```ts
import { Rating } from '@astryx-vue/lab'
```

## 属性

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `label` | `string` | 必填 | 分组的可访问名称，例如 `"Your rating"`。 |
| `modelValue` | `number \| null` | 必填 | 当前评分（支持 `v-model`）：交互态为 `0` 到 `max` 的整数，`null` 或 `0` 表示未评；只读态可为小数（如 `4.3`）。 |
| `max` | `number` | `5` | 星星总数。 |
| `isReadOnly` | `boolean` | `false` | 只读模式，渲染为带完整文本名称的单个 `img`，不占 Tab 停靠点。 |
| `isDisabled` | `boolean` | `false` | 禁止修改，保持可聚焦并公告禁用状态。 |
| `isClearable` | `boolean` | `false` | 允许点击、轻点或按 Space 再次选中当前星级时清空为 `null`。方向键、Home、End 与 Enter 永不清空。 |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | 星星尺寸，依次为 16、24、32 像素。 |
| `getStarLabel` | `(star: number, max: number) => string` | 多语言目录文案 | 自定义单颗星或只读评分的读屏名称。 |

## 事件

| 名称 | 载荷 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `value: number \| null` | 用户选星或在 `isClearable` 下清空时触发。 |
