---
layout: component-docs
title: 输入框组
outline: false
footer: false
---

<script setup lang="ts">
import { Badge } from '@astryx-vue/core/Badge'
import { inputGroupBasic, inputGroupRejection, inputGroupStatus, inputGroupWebsite } from '../../../../components/demos/input-group'
</script>

## 使用方法

`InputGroup` 将输入框与前缀、后缀、按钮等元素组合成一个整体，常用于需要添加说明标签、单位、操作按钮的场景。

基本用法通过 `before` 和 `after` 插槽添加前置或后置内容：

```vue
<script setup lang="ts">
import { InputGroup, InputGroupText } from '@astryx-vue/core/InputGroup'
import { TextInput } from '@astryx-vue/core/TextInput'
import { ref } from 'vue'

const domain = ref('')
</script>

<template>
  <InputGroup label="网站">
    <template #before>
      <InputGroupText>https://</InputGroupText>
    </template>
    <TextInput v-model="domain" label="网址" is-label-hidden placeholder="example" />
    <template #after>
      <InputGroupText>.com</InputGroupText>
    </template>
  </InputGroup>
</template>
```

这一组就是一个字段：标签、说明、可选或必填、状态都由组的字段外壳负责，不要在外面再包一层。每个组都要写 `label`，读屏靠它给整组和组里的输入框命名；版面上已经有标题时，用 `isLabelHidden` 把它藏起来。

组里的输入框不画自己的外壳：它自己的标签、说明和状态说明都只留给读屏，接在组的标签和说明后面念，状态图标也不画，所以组这一行始终只有一行高。要让大家看到的说明和状态，写在组上。组内的 DateInput、TimeInput、NumberInput 拒绝打进来的内容时，拒绝说明自动显示在组下方。前后缀里的固定文字用组内文本组件，它和前后缀共用同一套字号和颜色。


<ComponentAnatomy />

## 最佳实践

| 指引 | 实践 |
| --- | --- |
| <Badge variant="success">推荐</Badge> | 用前置内容展示单位、协议前缀等固定文本。 |
| <Badge variant="success">推荐</Badge> | 用后置内容放置清除按钮、提交按钮等操作。 |
| <Badge variant="success">推荐</Badge> | 保持前后缀内容简洁，避免占用过多空间。 |
| <Badge variant="success">推荐</Badge> | `InputGroupText` 里的纯文字在右到左页面上保持书写顺序，`https://`、`.com` 照原样显示。富内容混排方向时，请在自己的内容上标明方向，例如用 `dir` 或 `<bdi>`。 |
| <Badge variant="error">避免</Badge> | 同时使用过多前后缀元素，会让输入框显得拥挤。 |

## 示例

<DemoExample
  :demo="inputGroupBasic"
  description="金额输入两侧是固定的前缀和后缀，用来标明单位。"
  locale="zh"
  title="基本"
/>

<DemoExample
  :demo="inputGroupWebsite"
  description="协议和域名后缀固定在输入框两侧。"
  locale="zh"
  title="网站"
/>

<DemoExample
  :demo="inputGroupStatus"
  description="带上标签之后，说明、可选和错误都由这一组自己负责。"
  locale="zh"
  title="字段状态"
/>

<DemoExample
  :demo="inputGroupRejection"
  description="在数字框里打进字母再按回车，拒绝说明显示在整组下方，这一行仍是一行高。"
  locale="zh"
  title="组内字段的拒绝"
/>
