---
layout: component-docs
title: 结构化搜索
outline: false
footer: false
---

<script setup lang="ts">
import { Badge } from '@astryx-vue/core/Badge'
import { powerSearchDisabled, powerSearchNested, powerSearchOverflow, powerSearchOverview } from '../../../../components/demos/power-search'
</script>

## 使用方法

结构化搜索把一条查询拆成字段、运算符和值。聚焦输入框会列出字段。选中之后，如果这个运算符还要填值，就打开编辑器；布尔值、空运算符和全文搜索会直接变成一条条件，编辑器不留在页面上，焦点回到搜索框。再点一条已经存在的空条件，内置编辑器不会打开，只会再提交一次修改。如果调用方用 `components.empty.editor` 或编辑器插槽换了空运算符的编辑器，点这条条件仍会打开那个编辑器。

输入为空时，退格键删掉最后一条。左右方向键在标签之间移动，回车打开当前标签，退格或删除键去掉它。只读的条件不能改，也不能删，全部清除也会留下它：这个按钮移除所有可编辑的条件，只在还有可编辑条件时出现，`change` 报告的是第一个被移除的位置。按 Esc 会取消编辑并把焦点还回去。

内置的条件标签按全部可见文字命名，例如 `Name: is Ada`，删除按钮也是（`Remove Name: is Ada`）。点它会打开编辑器时，标签带 `aria-haspopup="dialog"` 和 `aria-expanded`，编辑器是一个同名的对话框。输入框没有焦点时用手指点删除按钮，屏幕键盘不会弹起来。

编辑器的宽度跟搜索条走，最窄大约 400，最宽 720，并且不越过浮层留白（视口两侧各 16）。窗口放不下一个最小宽度时，下限让给这道留白。只有被最大宽度压窄时，编辑器才贴向打开它的那一侧。位置在打开时定住，关掉以后不再跟着搜索条挪。编辑器自己窄于 400 时，字段上下排列，不看整个窗口有多宽。

`createPowerSearchConfig` 根据字段定义生成运算符，并返回一个独立的 `applyFilters`。它只负责把行滤出来，不经过表格自己的列过滤。时间、相对日期、实体和自定义值默认全部保留，调用方要自己解释。嵌套条件默认每一条都要满足；运算符名字里带 any，或者就是 or，则满足任意一条即可。

失焦时标签可以收成一行。`unfocused-inline` 在原处展开，`unfocused-layer` 浮在字段上，不把下面的内容往下推。结果数量是数字时会按单复数读出来，是字符串时原样显示。数量变化会礼貌地播报，第一次出现不播。

紧凑触屏上，字段默认打开底部弹层（`presentation="adaptive"`）。字段变成一个显示标签的触发器，占位文字太长时以省略号收尾；没有条件时直接进「添加筛选条件」，有条件时先看到「筛选条件」列表。选字段之后进值那一步：有多个运算符时先列一组单选，枚举和相对日期列成单选或复选的行，日期区间是一个行内的范围日历，多值的列表用底部弹层的 Tokenizer，名字就是字段名。所有改动只改草稿，按「完成」才按顺序提交，每一步各触发一次 `change`；字段在这期间变成只读或禁用，「完成」什么都不报。草稿改过之后下滑弹层、点遮罩或按 Escape，会先问要不要放弃；「全部清除」也会先确认，只读的条件照样留下。想在所有设备上保留行内字段就传 `presentation="popover"`。

禁用原因和禁用一起用时，输入框仍然可以聚焦，悬停或键盘聚焦能看到原因。不要再在外面套一层提示，原生禁用会把悬停吃掉。

```vue
<script setup lang="ts">
import { createPowerSearchConfig, PowerSearch } from '@astryx-vue/core/PowerSearch'
import { computed, ref } from 'vue'

const people = [
  { name: 'Alice', active: true },
  { name: 'Bob', active: false },
]
const { config, applyFilters } = createPowerSearchConfig([
  { key: 'name', type: 'string', label: 'Name' },
  { key: 'active', type: 'boolean', label: 'Active' },
])
const filters = ref([])
const matched = computed(() => applyFilters(filters.value, people))
</script>

<template>
  <PowerSearch v-model:filters="filters" :config="config" :result-count="matched.length" />
</template>
```

## 结构

| 元素 | 说明 |
| --- | --- |
| 标签 | 为辅助技术命名搜索字段。默认是本地化的「Search」，除非 `isLabelHidden` 为 `false`，否则视觉上隐藏。 |
| 筛选标签 | 每个筛选一个标签，读作字段、运算符和值。日期区间读作它覆盖的日子，例如 `Mar 9 – 10, 2026`。点标签会打开它的编辑器（不取值的运算符除外）。除非字段只读或禁用，或这条筛选只读，标签后面有移除按钮。 |
| 搜索输入框 | 标签之后的组合框。输入时列出字段和字段加运算符的组合。选字段会打开编辑器；不取值的运算符会直接添加筛选。 |
| 筛选编辑器 | 选运算符和值并应用的浮层。内置标签的编辑器是以标签文字命名的对话框。 |
| 全部清除 | 移除所有可编辑的筛选，保留只读的。`hasClear` 开着、字段既非只读也未禁用、并且存在可编辑筛选时显示。 |
| 末尾内容 | 字段末尾的结果数量、`endContent` 和状态图标。 |
| 底部弹层触发器和弹层 | 底部弹层呈现里，字段是一个带只展示标签的按钮。有筛选或字段只读时打开「筛选条件」弹层，否则打开「添加筛选条件」弹层；取值步骤在它们上面打开。 |

## 建议

| 建议 | 做法 |
| --- | --- |
| <Badge variant="success">推荐</Badge> | 字段很多时给它们分组，并给常用字段加上别名，方便搜到。 |
| <Badge variant="success">推荐</Badge> | 全文搜索单独指定一个字符串字段，不要让每个字段都吃掉用户随手打的字。 |
| <Badge variant="success">推荐</Badge> | 字段本身已经在浮层或底部弹层里时，固定传 `presentation="popover"`。 |
| <Badge variant="error">避免</Badge> | 把结构化搜索塞进表格列上的过滤。列过滤仍然只做包含和枚举匹配。 |
| <Badge variant="error">避免</Badge> | 在嵌套条件还没填完时允许保存。没填完的子条件不能变成一条真正的筛选。 |

## 示例

<DemoExample
  :demo="powerSearchOverview"
  description="按姓名、角色、是否在职和年龄筛选。下面的名单跟着当前条件变。"
  locale="zh"
  title="字段和运算符"
/>

<DemoExample
  :demo="powerSearchOverflow"
  description="失焦时收成一行，末尾写出还藏着几条。聚焦后再展开。"
  locale="zh"
  title="放不下的标签"
/>

<DemoExample
  :demo="powerSearchNested"
  description="匹配可以要求全部子条件，也可以只要求其中任意一条。"
  locale="zh"
  title="组合条件"
/>

<DemoExample
  :demo="powerSearchDisabled"
  description="索引重建时不能改条件，但输入框仍能聚焦，并说明原因。"
  locale="zh"
  title="暂停搜索"
/>
