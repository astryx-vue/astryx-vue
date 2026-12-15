---
layout: component-docs
title: 日期区间输入框
outline: false
footer: false
---

<script setup lang="ts">
import { Badge } from '@astryx-vue/core/Badge'
import { dateRangeInputPresets, dateRangeInputSheet, dateRangeInputValidation } from '../../../../components/demos/date-range-input'
</script>

## 使用方法

`DateRangeInput` 选择开始日期和结束日期。值是 `{ start, end }`，两端都是 ISO 日期；没有选择时是 `null`。

```vue
<script setup lang="ts">
import type { DateRange } from '@astryx-vue/core/DateRangeInput'
import { DateRangeInput } from '@astryx-vue/core/DateRangeInput'
import { shallowRef } from 'vue'

const range = shallowRef<DateRange | null>(null)
</script>

<template>
  <DateRangeInput v-model="range" label="日期区间" />
</template>
```

弹出层默认把两个月放在同一条标题下面。第一次点击记下起点，第二次点击在跨度合法时提交区间。再次点击起点时，最短天数是 1 就提交单日，否则取消这次选择。两端都在今年时，收起后的文字不写年份。服务端渲染和水合那一趟不读时钟，年份一律写出来，服务端在别的时区也不会水合不一致。预设按钮在日历旁边；预设和一个月的日历并排放不下时，预设叠到日历上面，弹层在层的高度内自己滚动。两个月并排放不下时，月份会自动换成上下两行。约束函数可以再排除具体的日子。正在保存时字段不能改，保存会在区间写进去之后进行。

在手机和平板上（主指针是手指，不看屏幕宽度），字段打开的是底部面板，标题是字段的标签。紧凑屏幕上月份在同一行星期下面竖着滚动；屏幕宽一些时两个月并排，后面的月份横着滑进来。第一次点一天标起点，第二次点结束这段区间，第二次点在起点之前时两端自动对调。按底部的「应用」才把区间写回字段并收起面板；不按「应用」关掉面板（下滑、点遮罩、Escape），字段保持原来的值，下次打开从原值开始。标着起点时按 Escape 只放掉起点，面板留着。预设在标题下面排成一行横着滚，点一个只把它的区间填进面板，同样要按「应用」。`presentation="popover"` 让任何设备都用弹层，`presentation="bottom-sheet"` 让任何设备都用底部面板。


<ComponentAnatomy />

## 最佳实践

| 指引 | 实践 |
| --- | --- |
| <Badge variant="success">推荐</Badge> | 把人们最常选的区间做成预设。 |
| <Badge variant="success">推荐</Badge> | 单日或过长区间不合法时，设置 `minRangeSpan` 和 `maxRangeSpan`。天数包含两端。 |
| <Badge variant="success">推荐</Badge> | 保留默认的 `adaptive-bottom-sheet`，让触屏用户在底部面板里选。只有弹层必须在所有设备上出现时才写 `presentation="popover"`。 |
| <Badge variant="error">避免</Badge> | 用它选单独一天。那是 DateInput 的事。 |

## 示例

<DemoExample :demo="dateRangeInputValidation" description="已填区间上的错误、警告和成功。" locale="zh" title="校验" />
<DemoExample :demo="dateRangeInputPresets" description="最近 7、14、30、90 天的预设，也可以自己选区间。" locale="zh" title="带预设" />
<DemoExample :demo="dateRangeInputSheet" description="在任何设备上都打开底部面板：月份滚动，预设在标题下面，按「应用」才写回。" locale="zh" title="底部面板" />
