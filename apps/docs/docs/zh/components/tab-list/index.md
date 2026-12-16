---
layout: component-docs
title: 标签列表
outline: false
footer: false
---

<script setup lang="ts">
import { Badge } from '@astryx-vue/core/Badge'
import { tabListActions, tabListBadges, tabListEdge, tabListFill, tabListIcons, tabListOverflow, tabListScroll, tabListStatus } from '../../../../components/demos/tab-list'
</script>

## 使用方法

`TabList` 把一组 `Tab` 组织成标签页，让用户在同一区域内切换相关内容，常用于设置页、详情页的分区浏览。从独立入口导入组件后，通过 `v-model:value` 控制当前选中项：

```vue
<script setup lang="ts">
import { Tab, TabList } from '@astryx-vue/core/TabList'
import { ref } from 'vue'

const value = ref('overview')
</script>

<template>
  <TabList v-model:value="value">
    <Tab value="overview">
      总览
    </Tab>
    <Tab value="props">
      属性
    </Tab>
    <Tab value="examples">
      示例
    </Tab>
  </TabList>
</template>
```


<ComponentAnatomy />

## 最佳实践

| 指引 | 实践 |
| --- | --- |
| <Badge variant="success">推荐</Badge> | 不传 `role` 时，标签条是导航地标，当前项用 `aria-current="true"`。写成 `role="tablist"` 才进入标签页模式，带 `role="tab"` 和 `aria-selected`。标签比条宽时默认横向滚动。 |
| <Badge variant="success">推荐</Badge> | 为每个 `Tab` 提供唯一的 `value`：它是选中状态的标识，也是键盘导航定位标签的依据。 |
| <Badge variant="success">推荐</Badge> | 需要暂时不可用的标签时设置 `disabled`，键盘导航会自动跳过，用户也不会误点。 |
| <Badge variant="success">推荐</Badge> | 标签条放在带内边距的 Card、Section 或页面区域里、上面有标题或下面有内容时，设 `edge="outset"`，第一个标签的文字就和它们对齐；分隔线也要伸到容器边上时用 `edge="bleed"`。同一行还有别的内容时，内容在标签后面用 `edge="outsetStart"`，在前面用 `edge="outsetEnd"`。 |
| <Badge variant="error">避免</Badge> | 避免在单个 TabList 中放入过多标签：标签过多会增加查找成本，超出容器时应考虑滚动或重新组织内容。 |
| <Badge variant="error">避免</Badge> | 避免用 TabList 承担页面级导航：标签页适合切换同页内容，跨页面跳转应使用链接或面包屑。 |

## 示例

<DemoExample
  :demo="tabListFill"
  description="layout 设为 fill 后，标签平分整行宽度，底下再加一条分隔线。"
  locale="zh"
  title="撑满宽度"
/>

<DemoExample
  :demo="tabListEdge"
  description="在 Card 里，edge 设为 outset 时第一个标签的文字和标题、正文对齐，标签的悬停和焦点底色伸进卡片的内边距；设为 bleed 时分隔线也伸到卡片边上。"
  locale="zh"
  title="和内容对齐"
/>

`edge` 读取最近一个公布内边距的容器：Card、Section、Dialog、BottomSheet、Drawer、Layout 区域，或带内边距的 ScrollableArea。不在这样的容器里，或者是 `layout="fill"`、在工具栏和横幅里时，几个 outset 值和 `padded` 一样摆放。容器的内边距比标签自己的内缩还小时，文字只挪到内边距那么远。主题在 `tab` 的基础块上写 `paddingInline`、`paddingInlineStart`、`paddingInlineEnd` 或左右相同的 `padding` 简写时，边上的标签按这个内边距挪，只写在 `@dark` 或 `@light` 块里也一样；`paddingLeft`、`paddingRight` 和左右不同的简写不算。状态、尺寸或 TabMenu 上更宽的内边距只挪到基础块内边距那么远，文字离内容线差多少就留多少。`isFullBleed` 和 `edgeCompensation="inline"` 仍然可用，是 `edge="bleed"` 的弃用写法；新代码请写 `edge`，两者同时写时以 `edge` 为准。

<DemoExample
  :demo="tabListActions"
  description="标签靠左，筛选和新建按钮靠右。底部分隔线打开时，按钮尺寸跟标签一致。"
  locale="zh"
  title="带操作"
/>

<DemoExample
  :demo="tabListBadges"
  description="标签文字后面放徽标。需要马上处理的数量用 error，普通计数用 neutral。"
  locale="zh"
  title="带徽标"
/>

<DemoExample
  :demo="tabListIcons"
  description="标签文字前面放一个图标，用来区分页面。"
  locale="zh"
  title="带图标"
/>

<DemoExample
  :demo="tabListScroll"
  description="标签比条宽时横向滚动。被挡住的一端淡出，鼠标悬停时出现翻页箭头；选中项会滚回可见区域。"
  locale="zh"
  title="横向滚动"
/>

<DemoExample
  :demo="tabListOverflow"
  description="放不下的标签收进 TabMenu。选中菜单里的一项后，它会成为当前标签。"
  locale="zh"
  title="溢出菜单"
/>

<DemoExample
  :demo="tabListStatus"
  description="标签文字后面放状态点，一眼看出环境是否正常。"
  locale="zh"
  title="带状态点"
/>
