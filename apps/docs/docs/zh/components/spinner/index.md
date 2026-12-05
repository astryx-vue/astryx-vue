---
layout: component-docs
title: 加载态
outline: false
footer: false
---

<script setup lang="ts">
import { Badge } from '@astryx-vue/core/Badge'
import { spinnerLabel, spinnerMedia, spinnerSizes } from '../../../../components/demos/spinner'
</script>

## 使用方法

`Spinner` 用于在耗时未知的过程中给出加载反馈，例如获取数据或提交表单，避免用户误以为页面没有响应。从独立入口导入后直接使用：

```vue
<script setup lang="ts">
import { Spinner } from '@astryx-vue/core/Spinner'
</script>

<template>
  <Spinner label="加载数据" />
</template>
```




## 最佳实践

| 指引 | 实践 |
| --- | --- |
| <Badge variant="success">推荐</Badge> | 通过 `label` 说明正在加载的内容，屏幕阅读器用户才能理解当前发生了什么。 |
| <Badge variant="success">推荐</Badge> | 在深色或强调色背景上使用时选择 `onMedia` 色调，保证圆环清晰可见。 |
| <Badge variant="success">推荐</Badge> | `Spinner` 放在本身已经报告忙碌状态的控件里时，用 `aria-hidden` 把它隐藏，免得读屏把同一件事念两遍。 |
| <Badge variant="error">避免</Badge> | 在尺寸已知的内容区域只放 `Spinner`，它会撑开并挤压布局；改用 `Skeleton` 占位可以保持页面稳定。 |
| <Badge variant="error">避免</Badge> | 在同一视图中堆叠多个 `Spinner`，会让加载状态显得混乱；用一个 `Spinner` 表示整体加载即可。 |

## 示例

<DemoExample :demo="spinnerMedia" title="深色底" description="default 放在浅色表面上，onMedia 放在深色表面上。" locale="zh" />

<DemoExample :demo="spinnerSizes" title="尺寸" description="sm、md、lg、xl 四种尺寸。" locale="zh" />

<DemoExample :demo="spinnerLabel" title="带文字" description="可以是一句短文字，也可以是标题加一行说明。富文本时无障碍名称仍是 Fetching data。" locale="zh" />

## 无障碍

`Spinner` 本身没有可见文字，加载状态要依靠 ARIA 属性才能被辅助技术理解。这些属性都由组件自动设置，通常不需要你手动维护，下面说明组件实际用到的属性和它们各自的作用。

- 圆环带有 `role="progressbar"`，不带数值，辅助技术会把它读作正在进行的忙碌状态。
- 独立使用的 `Spinner` 在页面加载完成之后出现时，会通过共用的播报通道把自己的名称读一次。被组件或你自己的代码组合进更大加载状态的 `Spinner`，写上 `aria-hidden` 或 `progressbar` 以外的 `role` 就保持安静，由拥有这个任务的一方负责播报。
- 传入字符串类型的 `label` 时，它会显示为加载态下方的可见文字，并通过 `aria-labelledby` 成为无障碍名称。
- 不传 `label` 时，无障碍名称默认为 `Loading`；这时传入 `aria-label` 就可以改成更贴合场景的说法。
- 空串或只含空白的 `aria-label`、`label` 视为没给：名称依次取有文字的 `aria-label`、有文字的字符串 `label`，最后是当前语言的「加载中」。空的 `label` 仍然渲染带标签的布局。
- 圆环带有 `aria-hidden`，自身不含任何文字，因此它不会被单独读出。
- 开启「减少动态效果」时，圆弧放慢为 3 秒一圈。
