---
title: Tour
---

# Tour

Tour 用一串挂在页面元素上的步骤介绍功能。步骤是数据：用 `steps` 传进来，当前一步由应用用 `v-model:activeId` 指定。一个说明框在各步的锚点之间移动，锚点外面套一圈高亮，可选压暗页面。它是实验组件，只在 `canary` 标签下发布。

<script setup lang="ts">
import { labTour } from '../../../../components/lab-demos'
</script>

<ClientOnly><DemoExample :demo="labTour" description="开始导览，用下一步、上一步、完成、跳过、关闭按钮或 Escape 走过三个操作。" locale="zh" title="基础用法" /></ClientOnly>

## 引入

```ts
import type { TourStep } from '@astryx-vue/lab'
import { Tour } from '@astryx-vue/lab'
```

## 步骤和当前一步

显示哪一步由应用决定。`activeId` 指定它，`null` 表示导览没在运行。上一步、下一步和跳过会带着要去的那一步触发 `update:activeId`；导览结束时触发 `end` 并带上原因：在那里把 `activeId` 设成 `null`，再按原因决定要记住什么。

```vue
<script setup lang="ts">
import type { TourEndReason, TourStep } from '@astryx-vue/lab'
import { ref, shallowRef } from 'vue'

const activeId = ref<string | null>(null)
const save = shallowRef<HTMLElement | null>(null)
const steps: TourStep[] = [
  { id: 'save', title: '保存你的工作', body: '改动会自动保存到云端。', anchorRef: save },
]
function end(reason: TourEndReason) {
  activeId.value = null
  // complete 表示走完了；skip、close、escape、backdrop 是中途离开。
}
</script>

<template>
  <button ref="save" type="button">
    保存
  </button>
  <Tour v-model:active-id="activeId" :steps="steps" @end="end" />
</template>
```

想让某一步可有可无，就把它从数组里拿掉：步数和上一步、下一步都跟着数组走。应用把当前一步拿掉时，由它后面的一步接替，并带着它触发 `update:activeId`；后面没有了，导览以 `complete` 结束。

`end` 的原因：`complete` 是最后一步的「完成」，`skip` 是「跳过」，`close` 是关闭按钮，`escape` 是 Escape 键，`backdrop` 是按在压暗的页面上。

## 缺锚点和准备

一步的 `showAction` 在读锚点之前先跑，比如打开锚点所在的面板；返回 Promise 时导览等它完成，期间不显示说明框。Promise 被拒绝算锚点缺失。一步开始时 `anchorRef` 里没有文档中的元素，导览触发一次 `missingAnchor`，再按 `missingAnchorBehavior` 处理：`center` 把说明框显示在视口正中，`skipStep` 沿着用户前进的方向跳过去，`endTour` 以 `complete` 结束导览。没有 `anchorRef` 的步骤总是居中显示。

## Tour 属性

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `steps` | `readonly TourStep[]` | 必填 | 按顺序排的步骤。 |
| `activeId` | `string \| null` | 必填 | 当前一步的 id，用 `v-model:activeId` 绑定。`null` 表示导览没在运行。 |
| `missingAnchorBehavior` | `'center' \| 'skipStep' \| 'endTour'` | `'center'` | 一步开始时锚点不在文档里该怎么办。 |
| `hasScrollIntoView` | `boolean` | `true` | 一步显示时把不在视口里的锚点滚进来。 |
| `hasStepCount` | `boolean` | `false` | 显示步数，比如 `第 2 步，共 3 步`。 |
| `hasSkipButton` | `boolean` | `false` | 显示「跳过」按钮，按下以 `skip` 结束导览。 |
| `hasBackdrop` | `boolean` | `false` | 压暗锚点以外的页面。有遮罩的一步是模态的：Tab 留在说明框里，按在外面以 `backdrop` 结束导览。不开时只显示高亮环，用户可以去按这一步介绍的控件。在导览开始前设好。 |
| `nextLabel` | `string` | 内置翻译 | 「下一步」按钮的文字。 |
| `doneLabel` | `string` | 内置翻译 | 「完成」按钮的文字。 |
| `skipLabel` | `string` | 内置翻译 | 「跳过」按钮的文字。 |

## TourStep

| 字段 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `id` | `string` | 必填 | 这一步的名字，在 `steps` 里唯一。 |
| `title` | `string` | 必填 | 说明框的标题，也是对话框的名字。 |
| `body` | `string \| (() => VNodeChild)` | — | 说明框的正文。 |
| `anchorRef` | `MaybeRefOrGetter<HTMLElement \| null \| undefined>` | — | 这一步讲的元素：模板 ref、元素或取值函数。说明框挨着它，外面套一圈高亮。不传时说明框显示在视口正中。 |
| `placement` | `'above' \| 'below' \| 'start' \| 'end'` | `'below'` | 说明框在锚点的哪一边，空间不够时翻到对面。 |
| `alignment` | `'start' \| 'center' \| 'end'` | `'start'` | 沿那一边怎么对齐。 |
| `showAction` | `() => void \| Promise<void>` | — | 读锚点之前先跑。 |

## 事件

| 名称 | 载荷 | 说明 |
| --- | --- | --- |
| `update:activeId` | `id: string` | 上一步、下一步或跳过缺锚点的步骤要去的那一步，或者接替被拿掉的当前一步的那一步。 |
| `end` | `reason: TourEndReason` | 导览结束。把 `activeId` 设成 `null`。 |
| `missingAnchor` | `id: string` | 一步开始时没有锚点，每次这样的开始触发一次。 |

## 无障碍

说明框是一个对话框，名字是这一步的标题，描述是正文。一步开始时焦点如果在导览上（在说明框里、在正显示的锚点上，或者哪儿都不在），焦点移到标题；用户把焦点放在别处时不去动它，改成礼貌播报标题。没有遮罩时 Tab 可以离开说明框回到页面，这样一步可以介绍一个让用户接着去操作的控件。导览结束时焦点回到最后一步的锚点；锚点拿不了焦点，就回到开始导览时有焦点的元素。高亮是单独的元素，不改锚点的类名和样式，滚动和窗口变化时重新测量。
