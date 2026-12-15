---
layout: component-docs
title: 可选卡片组
outline: false
footer: false
---

<script setup lang="ts">
import { Badge } from '@astryx-vue/core/Badge'
import { selectableCardGroupClearable, selectableCardGroupShipping } from '../../../../components/demos/selectable-card-group'
</script>

## 使用方法

`SelectableCardGroup` 是一组可选卡片，读出来的语义和它做的选择一致。默认是单选：卡片是共用一个 name 的原生单选框，整组只占一个 Tab 停靠点，方向键移动并选中，读屏会说「第 2 项，共 3 项」。`type="multiple"` 时，卡片是一个带名称的复选框组。

每张卡片都是带 `value` 的 `SelectableCard`。它的输入框、name 和选中状态都由组提供。单选组里的卡片只会选中；再点一次已经选中的卡片，什么也不变。`type="singleClearable"` 时，在已选中的卡片上点击、轻点或按 Space 会取消选中，值变成 `null`；Enter、方向键和获得焦点都不会取消，取消后整组仍只占一个 Tab 停靠点。

```vue
<script setup lang="ts">
import { SelectableCard } from '@astryx-vue/core/SelectableCard'
import { SelectableCardGroup } from '@astryx-vue/core/SelectableCardGroup'
import { ref } from 'vue'

const plan = ref<string | null>('pro')
</script>

<template>
  <SelectableCardGroup v-model="plan" label="套餐">
    <SelectableCard value="basic" label="基础版">
      基础版
    </SelectableCard>
    <SelectableCard value="pro" label="专业版">
      专业版
    </SelectableCard>
  </SelectableCardGroup>
</template>
```

组是用 `Field` 搭出来的。`containerClass` 和 `containerStyle` 作用在包住标签、说明和卡片的字段外壳上；`controlClass` 和 `controlStyle` 作用在排列卡片的组元素上。

## 最佳实践

| 指引 | 实践 |
| --- | --- |
| <Badge variant="success">推荐</Badge> | 给每张卡片一个说明选项的 `label`，读屏会把它当作单选框或复选框的名称读出来。 |
| <Badge variant="success">推荐</Badge> | 单选有合理的默认值时，就从这个值开始，Tab 停靠点会落在它上面。 |
| <Badge variant="error">避免</Badge> | 在卡片里放按钮或链接。整张卡片就是单选框或复选框的点击目标。 |
| <Badge variant="error">避免</Badge> | 拿它做导航或操作。这些场景用 `ClickableCard`。 |

## 示例

<DemoExample :demo="selectableCardGroupShipping" description="三种配送速度纵向排列，每张卡片写着速度、送达时间和价格。" locale="zh" title="配送速度" />

<DemoExample :demo="selectableCardGroupClearable" description="可选的礼品包装。再按一次已选中的包装就会取消，变回不包装。" locale="zh" title="可以取消的单选" />
