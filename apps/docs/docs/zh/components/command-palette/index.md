---
layout: component-docs
title: 命令面板
outline: false
footer: false
---

<script setup lang="ts">
import {
  commandPaletteAsk,
  commandPaletteAsync,
  commandPaletteDrillIn,
  commandPaletteFilterChips,
  commandPaletteFooter,
  commandPaletteGrouped,
  commandPalettePicker,
  commandPaletteRich,
} from '../../../../components/demos/command-palette'
</script>

## 使用方法

`CommandPalette`（命令面板）是一个可以通过键盘全局唤起、支持即时搜索的指令弹窗，类似于 VS Code 或 Mac 上的 Spotlight 搜索。它把居中弹窗、输入搜索框、指令分组、键盘上下选行、以及搜不到时的空状态都封装在了一起。只要传入数据源 `SearchSource`，输入框为空时它会展示推荐列表（`bootstrap`），用户打字时则会即时进行关键词搜索（`search`）。

**什么时候用：**
- 需要为高级用户提供全局快捷键（如 `Cmd + K` 或 `Ctrl + K`），让他们能够秒级搜索页面、执行快捷操作或跳转路由时。

**什么时候不要用：**
- 普通表单里的局部下拉选择，请使用 [Selector](/components/selector) 或下拉菜单。
- 站内文章的全文搜索结果页，更适合使用带翻页的专属搜索大页面。

配合 `useHotkeys` 监听快捷键，控制 `isOpen` 开关即可打开面板：

```vue
<script setup lang="ts">
import { createStaticSource, useHotkeys } from '@astryx-vue/core'
import { CommandPalette } from '@astryx-vue/core/CommandPalette'
import { ref } from 'vue'

const isOpen = ref(false)
const source = createStaticSource([
  { id: 'home', label: 'Home' },
  { id: 'settings', label: 'Settings' },
])

function openPalette() {
  isOpen.value = true
}

useHotkeys([{ keys: 'mod+k', onPress: openPalette }])
</script>

<template>
  <CommandPalette
    :is-open="isOpen"
    :search-source="source"
    @open-change="isOpen = $event"
  />
</template>
```

其他常见配置：

- `v-model:value`：可以把命令面板变成单选选择器，当前选中的项会保留打勾标记。
- 在数据项里配置 `auxiliaryData.group`，组件就会自动将菜单整理成带标题的分类区域。
- 上下方向键在选项间移动高亮，到头就停住。Home 和 End 留在输入框里，不改高亮。Page Up 跳到第一项可用项，Page Down 跳到最后一项可用项。Enter 执行当前高亮行。Escape 关掉面板，并丢掉还没回来的异步搜索。鼠标划过只会移动高亮，不会把列表滚走。面板打开时换了搜索源，会用当前输入框里的查询重新搜一次，所以请让搜索源保持稳定。每次搜索开始时，输入框在对话框里念一次「加载中」；搜索被拒绝（reject）按没有结果处理。
- 只有在做组件文档演示或特殊内嵌时才开启 `isInline`（将面板平铺在页面里），一般项目中请保持默认的模态弹窗形式。


<ComponentAnatomy />

## 示例

<DemoExample
  :demo="commandPaletteAsync"
  description="搜索会稍等一下再按文件名过滤。还没输入时提示输入文件名。"
  locale="zh"
  title="异步搜索"
/>

<DemoExample
  :demo="commandPaletteGrouped"
  description="Home 和 Settings 在 Navigation 下，New File 和 Save 在 Actions 下。"
  locale="zh"
  title="分组"
/>

<DemoExample
  :demo="commandPaletteFooter"
  description="底部提示换成一句说明。"
  locale="zh"
  title="自定义页脚"
/>

<DemoExample
  :demo="commandPalettePicker"
  description="Light、Dark、System。当前主题保留勾选标记。"
  locale="zh"
  title="选择模式"
/>

<DemoExample
  :demo="commandPaletteRich"
  description="行上显示命令；设置了快捷键时，右侧会显示按键。"
  locale="zh"
  title="带附加信息的条目"
/>

<DemoExample
  :demo="commandPaletteFilterChips"
  description="输入的 `key:value` 筛选会变成输入框下方的可移除标签。输入框为空时按 Backspace 取回最后一个标签，写错的键会变成红色标签，并给出「你是不是想输入」的修正按钮。"
  locale="zh"
  title="筛选标签"
/>

<DemoExample
  :demo="commandPaletteDrillIn"
  description="选中某个结果后，在同一个面板里打开它的操作。「Preview」打开预览，按 Escape 或点「Back」退回上一层。"
  locale="zh"
  title="钻入"
/>

<DemoExample
  :demo="commandPaletteAsk"
  description="「Try asking」下是推荐的问题，输入任何内容都会在最后固定一行「Ask」。回答流式出现，带「Stop」、「Copy」和追问输入框。"
  locale="zh"
  title="提问"
/>
