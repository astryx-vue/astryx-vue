---
layout: component-docs
title: 穿梭列表
outline: false
footer: false
---

<script setup lang="ts">
import { Badge } from '@astryx-vue/core/Badge'
import { transferListColumns, transferListSelector } from '../../../../components/demos/transfer-list'
</script>

## 使用方法

`TransferList` 在「可选」和「已选」两个面板之间移动选项，支持搜索、分组和重排。已选项的重排和 `List` 用同一套引擎：行尾的手柄可以用鼠标拖，触屏上按住再拖，也可以点一下手柄进入重排模式，再用方向键挪。搜索时暂停重排。

`TransferListSelector` 把一个 `TransferList` 放进选择器字段的弹层里。默认每次改动立刻提交。`commit-behavior="staged"` 时，改动先记在草稿里，按底部的 Apply 才提交；按 Cancel、Escape 或关掉弹层，草稿就作废。

```vue
<script setup lang="ts">
import type { TransferListOption } from '@astryx-vue/core/TransferList'
import { TransferList } from '@astryx-vue/core/TransferList'
import { ref } from 'vue'

const columns = ref(['name'])
const options: readonly TransferListOption[] = [
  { value: 'name', label: '名称' },
  { value: 'owner', label: '负责人' },
  { value: 'status', label: '状态' },
]
</script>

<template>
  <TransferList
    v-model="columns"
    :options="options"
    label="显示的列"
  />
</template>
```

列表跟着你的 `v-model` 走：你的值里体现出这次转移，它才播报；你没接收新值，它就不出声。一次转移拿走了带焦点的按钮时，焦点移到同一栏同一位置的按钮；没有就移到搜索框，再没有就移到面板本身。没有 `group` 的选项归在「Other」下，排在具名分组前面。

每个面板高 `12rem` 到 `20rem`。要改的话，在列表上设置 `--astryx-transfer-list-panel-min-block-size` 和 `--astryx-transfer-list-panel-max-block-size`。

## 最佳实践

| 指引 | 实践 |
| --- | --- |
| <Badge variant="success">推荐</Badge> | 用来挑选并排列少量选项，比如表格要显示哪些列。 |
| <Badge variant="success">推荐</Badge> | 每次提交代价大时（比如保存视图会重新加载数据），用 `commit-behavior="staged"`。 |
| <Badge variant="error">避免</Badge> | 拿它做不讲顺序的普通多选。那种场景用 `MultiSelector` 或 `CheckboxList`。 |

## 示例

<DemoExample :demo="transferListColumns" description="两栏共用搜索框；已选项可以重排、全部添加或清空。" locale="zh" title="可重排的已选行" />
<DemoExample :demo="transferListSelector" description="一个选择器字段，改动先暂存，按 Apply 才提交。" locale="zh" title="分段提交" />
