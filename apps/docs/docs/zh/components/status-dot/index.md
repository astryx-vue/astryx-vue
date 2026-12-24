---
layout: component-docs
title: 状态点
outline: false
footer: false
---

<script setup lang="ts">
import { Badge } from '@astryx-vue/core/Badge'
import { statusDotIndicators, statusDotPulsing, statusDotVariants } from '../../../../components/demos/status-dot'
</script>

## 使用方法

`StatusDot` 是一个轻量的状态指示点，常出现在头像角标、列表项和监控页面中，用颜色快速传达在线、异常等状态。从独立入口导入即可，结构样式会随组件自动加载：

```vue
<script setup lang="ts">
import { StatusDot } from '@astryx-vue/core/StatusDot'
</script>

<template>
  <StatusDot label="在线" variant="success" />
</template>
```


<ComponentAnatomy />

## 最佳实践

| 指引 | 实践 |
| --- | --- |
| <Badge variant="success">推荐</Badge> | `label` 是必填项：状态点本身没有文字，屏幕阅读器用户依赖这个 `aria-label` 理解当前状态，描述应写清状态的含义。 |
| <Badge variant="success">推荐</Badge> | 给状态提供非颜色标记：可见的文字标签、为每种状态设置不同的 `icon`，或借助周边界面上下文说明含义。 |
| <Badge variant="success">推荐</Badge> | 直播、同步、录制等正在进行的活动可以开启 `isPulsing`，脉冲动画能明确传达“进行中”的感觉。 |
| <Badge variant="error">避免</Badge> | 仅用颜色传达关键状态：色觉障碍用户无法区分颜色，关键状态必须同时给出文字或图标说明。 |
| <Badge variant="error">避免</Badge> | 在同一界面放置过多脉冲状态点：持续动画容易分散注意力，只给真正有活动的状态开启。 |

## 示例

<DemoExample
  :demo="statusDotPulsing"
  description="isPulsing 让点呼吸闪烁，用来表示正在进行的状态。"
  locale="zh"
  title="脉冲"
/>

<DemoExample
  :demo="statusDotIndicators"
  description="点的旁边写上文字，用来表示在线、离开、离线和未知。"
  locale="zh"
  title="状态指示"
/>

<DemoExample
  :demo="statusDotVariants"
  description="neutral、info、success、warning、error 五种颜色并排。"
  locale="zh"
  title="变体"
/>
