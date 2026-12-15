---
layout: component-docs
title: 轻提示
outline: false
footer: false
---

<script setup lang="ts">
import { Badge } from '@astryx-vue/core/Badge'
import { toastAction, toastDedup, toastDismiss, toastStacking, toastTypes } from '../../../../components/demos/toast'
</script>

## 使用方法

`Toast` 是一种不打断操作的轻量反馈，用来确认操作结果或提示状态变化，数秒后自动消失。使用时，在应用根节点放置一次 `ToastViewport`，然后在任意组件中调用 `useToast` 弹出提示。

在触摸屏上，朝提示所在的那条边滑动可以关掉它：贴在屏幕下方的向下滑，贴在上方的向上滑。轻快地一甩就能关掉，不管提示有多高。第一下移动就决定这次触摸归谁：朝着边缘走就是关掉它的滑动，往别的方向走则留给页面滚动。滑在按钮或链接上时不关，那一下属于控件自己。鼠标拖动不会关掉提示。

```vue
<script setup lang="ts">
import { ToastViewport, useToast } from '@astryx-vue/core/Toast'

const toast = useToast()

toast({ body: '操作成功', type: 'success' })
</script>

<template>
  <div>
    <button @click="toast({ body: '已保存' })">
      保存
    </button>
    <ToastViewport />
  </div>
</template>
```

`ToastViewport` 不会让页面变重：放提示的区域、提示卡片和滑动手势要等第一条提示出现，或者页面加载完、浏览器闲下来时才下载。在这之前页面上没有提示区域；这期间弹出的提示先排队，下载好就显示出来。服务端渲染时 `ToastViewport` 不输出任何内容。

万一下载失败，排队的提示先以纯文字显示在页面底部，屏幕阅读器念一次，到时间照样自动消失。下一条提示、失败后 1 秒和 4 秒、或者网络恢复时都会再下载一次，下载好就换回正常的提示卡片，不会再念一遍。打开了 Dialog 这类模态对话框时，纯文字显示在对话框里；在 Lightbox、MobileNav 或你自己写的模态 `<dialog>` 里时，纯文字留在模态后面的页面上。


<ComponentAnatomy />

## 键盘

| 按键 | 作用 |
| --- | --- |
| <kbd>F6</kbd> | 焦点跳到最新一条提示里的第一个控件，比如操作按钮或关闭按钮；跳过禁用的、不能聚焦的控件。最新一条没有控件时，焦点落到整块通知区域上。焦点已经在提示里时不做任何事；没有提示时也不拦截这个键。 |
| <kbd>Tab</kbd> / <kbd>Shift</kbd>+<kbd>Tab</kbd> | 在提示里的控件之间移动，或者离开提示回到页面。 |

用 <kbd>F6</kbd> 进来后关掉提示，焦点交给剩下的提示；一条都不剩时，焦点回到按 <kbd>F6</kbd> 之前所在的元素。

屏幕阅读器会自动播报新提示的文字，但不会读出里面的按钮。有提示时，放提示的区域是一个叫「通知」的页面区域（landmark），按 <kbd>F6</kbd> 进去就能操作这些按钮。

## 最佳实践

| 指引 | 实践 |
| --- | --- |
| <Badge variant="success">推荐</Badge> | 将 `ToastViewport` 放在应用顶层，确保提示能覆盖所有页面，位置与堆叠顺序也保持一致。 |
| <Badge variant="success">推荐</Badge> | 错误信息使用 `type="error"`，组件会自动应用 `role="alert"`，让屏幕阅读器优先播报。 |
| <Badge variant="success">推荐</Badge> | 保持提示文本简洁，一行说明操作结果即可，用户通常只会扫一眼。 |
| <Badge variant="error">避免</Badge> | 避免同时弹出大量提示：信息过载会让用户忽略真正重要的内容，必要时合并为一条。 |
| <Badge variant="error">避免</Badge> | 避免用 Toast 替代需要用户确认的对话框：提示会自动消失，用户可能来不及做出响应。 |

## 示例

<DemoExample
  :demo="toastAction"
  description="常驻通知的末尾可以放按钮或链接，用来撤销删除，或者打开报告。"
  locale="zh"
  title="操作"
/>

<DemoExample
  :demo="toastDedup"
  description="uniqueID 把重复通知收成一条。ignore 保留第一条，overwrite 用新内容替换，适合进度百分比。"
  locale="zh"
  title="去重"
/>

<DemoExample
  :demo="toastDismiss"
  description="useToast 返回的函数可以关掉那一条通知，适合耗时操作自己收尾。"
  locale="zh"
  title="关闭"
/>

<DemoExample
  :demo="toastStacking"
  description="通知纵向叠放，进入和离开都有动画。再点一次会再排上一条。"
  locale="zh"
  title="堆叠"
/>

<DemoExample
  :demo="toastTypes"
  description="信息与错误并排。信息会自己消失，错误一直留到被关掉。"
  locale="zh"
  title="类型"
/>
