---
layout: component-docs
title: 日期输入框
outline: false
footer: false
---

<script setup lang="ts">
import { Badge } from '@astryx-vue/core/Badge'
import { dateInputClearable, dateInputRange, dateInputFormats, dateInputDescription, dateInputValidation, dateInputField, dateInputNative, dateInputSheet } from '../../../../components/demos/date-input'
</script>

## 使用方法

`DateInput` 是一个日期输入组件，结合了文本输入框和日历弹出层。用户可以手动输入日期文本，也可以点击打开日历选择。

基本用法只需要绑定一个日期值：

```vue
<script setup lang="ts">
import { DateInput } from '@astryx-vue/core/DateInput'
import { ref } from 'vue'

const date = ref(null)
</script>

<template>
  <DateInput v-model="date" placeholder="选择日期" />
</template>
```

绑定值是本地日期。写回字段时默认排成完整日期，例如 March 21, 2026。也可以改成短日期、带星期、系统日期，或自己排版。标签下面可以放说明。校验可以只改边框，也可以在字段下面写出原因。

日历可以从弹出层或底部面板打开。底部面板一次显示一个月，每次打开都停在当前值所在的月并选中那一天，没有值时停在本月；值在最小、最大日期之外时停在离它最近的那个边界月，不选中任何一天。面板开着时改值不会换月。手指下它像 iOS 日历一样按月翻页：一次滑动最多翻一个月（快速轻扫，或拖过半个月），按 iOS 的翻页曲线落定；拖动过半，标题就换成下一个月。在面板里拖动，横向先走够 10px 才归日历，否则拖动的是面板。触控板横扫也在松手时这样翻页。以鼠标或触控板为主指针时，日历用浏览器的原生滚动，松手总停在整月上。箭头一次翻一个月，滑动途中再点会接着翻到下一个月，标题总是写着日历要去的那个月。到了可选范围的第一个或最后一个月，朝外的箭头藏起来但保留位置，另一个箭头不会挪动；焦点正在它上面时交给另一个箭头。打开减少动效时，换月改成 200ms 的淡入淡出，不再滑动。PageUp、PageDown 按月移动键盘焦点，加 Shift 按年移动；只有屏幕上那个月能用 Tab 键进入。点一天就写入，保存才收起；点月份标题可以改月份和年份，月份和年份滚轮在手指下和时间滚轮一样跟手、惯性滑行、弹性停在某一行上。用鼠标时，时间和月份的列是可以滚动的列表，行滚向列的两端时往里倾倒。这条深度提示淡的是文字颜色而不是不透明度：从主文字色渐变到主、次文字色的正中，所以每一行都保持 AA 对比度；选中的行和禁用的行保留自己的颜色，开了「减少动态效果」时行不再倾倒、仍保留颜色渐变。系统日期控件可以一直用，也可以只在触摸设备上用。不指定时，鼠标走弹出层，触摸走系统控件。字段正在保存时不能改，保存会在新值写进去之后进行。标签可以带一条提示，并标明选填或必填。弹出的月历可以一次看两个月，一周从哪一天开始也能指定。

用鼠标时，字段按 WAI-ARIA 的组合框加对话框弹层来：点字段、点日历按钮、按 ArrowDown 或 Alt+ArrowDown 打开日历，按 Escape 关上并把焦点还给字段。按在字段自己的输入框、清除按钮或标签上，日历保持打开；按在别处，或者焦点离开字段和日历，日历就关上。Enter 和普通文本框一样会提交表单，还有没变成值的半截文字、或者字段禁用或正在保存时不提交。禁用或正在保存的字段仍留在 Tab 顺序里。


<ComponentAnatomy />

## 最佳实践

| 指引 | 实践 |
| --- | --- |
| <Badge variant="success">推荐</Badge> | 为非必填的日期字段提供清除功能。 |
| <Badge variant="success">推荐</Badge> | 设置合理的日期范围限制，防止用户选择无效日期。 |
| <Badge variant="success">推荐</Badge> | 使用清晰的占位符提示日期格式。 |
| <Badge variant="success">推荐</Badge> | 用 `disabledMessage` 说明为什么禁用，不要在外面包一层 Tooltip。 |
| <Badge variant="error">避免</Badge> | 在需要精确到时分秒的场景使用日期输入框。 |

## 示例

<DemoExample
  :demo="dateInputClearable"
  description="可选的活动日期，带清除按钮。字段上方显示当前选中的值。"
  locale="zh"
  title="可清除"
/>

<DemoExample
  :demo="dateInputDescription"
  description="标签下方的说明用来交代这个日期的用途。"
  locale="zh"
  title="说明文字"
/>

<DemoExample
  :demo="dateInputFormats"
  description="同一天可以显示为短月份、长月份、带星期、ISO 日期，或自定义文案。"
  locale="zh"
  title="显示格式"
/>

<DemoExample
  :demo="dateInputRange"
  description="只能选择本月 8 日到 21 日。粗指针设备会在底部面板里打开日历。"
  locale="zh"
  title="最小和最大"
/>

<DemoExample
  :demo="dateInputValidation"
  description="错误、警告和成功，各自带一条说明。"
  locale="zh"
  title="校验状态"
/>

<DemoExample
  :demo="dateInputField"
  description="日期先写进字段，保存结束前不能再改。周末不可选。另一个字段标明选填。"
  locale="zh"
  title="保存与标签"
/>

<DemoExample
  :demo="dateInputNative"
  description="直接使用系统日期控件，字段上仍按完整日期显示。"
  locale="zh"
  title="系统日期"
/>

<DemoExample
  :demo="dateInputSheet"
  description="不论鼠标还是触屏，都从底部面板选日期。点一天就写入，保存才收起。"
  locale="zh"
  title="底部面板"
/>
