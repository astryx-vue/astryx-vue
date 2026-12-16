---
layout: component-docs
title: 列表输入
outline: false
footer: false
---

<script setup lang="ts">
import { Badge } from '@astryx-vue/core/Badge'
import { listInputBudgetAllocation, listInputFamilyMembers, listInputMailingList } from '../../../../components/demos/list-input'
</script>

## 使用方法

`ListInput` 用来编辑一小组有先后顺序、字段相同又简单的记录，比如访客、出行人或标签选项。每一列用 `renderInput` 画自己的输入控件；ListInput 负责列名、用 `createItem` 追加一条记录的「添加」按钮、每条记录上的「删除」按钮，以及单格、单条记录或整个列表三个层级的校验。每次改动都通过 `v-model` 和 `change` 事件交回来，`change` 会说明这次是 `add`（添加）、`update`（修改）还是 `remove`（删除）。

```vue
<script setup lang="ts">
import type { ListInputColumn } from '@astryx-vue/core/ListInput'
import { ListInput } from '@astryx-vue/core/ListInput'
import { TextInput } from '@astryx-vue/core/TextInput'
import { h, ref } from 'vue'

interface Guest { id: string, name: string }

const guests = ref<Guest[]>([{ id: 'ada', name: 'Ada Lovelace' }])
let nextId = 0
function createGuest(): Guest {
  nextId += 1
  return { id: `guest-${nextId}`, name: '' }
}
const columns: ListInputColumn<Guest>[] = [{
  key: 'name',
  header: 'Name',
  renderInput: ({ item, label, isLabelHidden, status, statusVariant, isDisabled, updateItem }) => h(TextInput, {
    label,
    isLabelHidden,
    modelValue: item.name,
    status,
    statusVariant,
    isDisabled,
    onChange: (name: string) => updateItem({ ...item, name }, 'name'),
  }),
}]
</script>

<template>
  <ListInput
    v-model="guests"
    label="Guests"
    item-name="guest"
    :columns="columns"
    :get-item-key="guest => guest.id"
    :create-item="createGuest"
  />
</template>
```

ListInput 跟着你的 `v-model` 走。添加或删除要等你传回来的值真的体现了这次改动，才会播报，焦点才移到新记录的第一个字段或下一个「删除」按钮上。你拒绝或暂时不接受的改动不会播报；这期间用户自己把焦点移到页面别处的，焦点就留在那里。

用鼠标点「添加」时，新记录插在按钮上方，ListInput 会滚动外面的滚动区域（从最近的一层往外，最后是页面），让「添加」停在指针下，连着点就能连着加；新记录的第一个字段被某一层滚动区域挡住时，改为把这个字段滚进视野。用键盘按「添加」不做这一步，焦点照常移到新字段上。

把 `useAnimatedLayout({ containerRef })` 返回的句柄传给 `animatedLayout`，添加和删除就走和 `List` 一样的布局动效：新记录入场，删掉的记录原地收起，后面的记录和列表之后的内容滑到新位置。不传句柄时列表立即变化。动效不会推迟 `change`、焦点移动和播报。

传 `reorderable`（用 `useReorderable` 或 `createReorderable` 做）后，每条记录有一个拖动排序手柄。挪动只交给它的 `onReorder({ key, to })`，不走 `v-model` 和 `change`，由你更新数组。手柄默认放在记录末尾「删除」的后面，记录悬停或含焦点时才出现（触屏上一直显示）；对象的 `handle.placement: 'start'` 把它放到记录开头、第一个字段前面，`handle.revealBehavior: 'always'` 让它一直显示。

ListInput 建在 `Field` 上。`containerClass`、`containerStyle` 作用在包着标签、记录和状态的字段外框上；`controlClass`、`controlStyle` 作用在放记录和「添加」按钮的 `role="group"` 元素上。这个分组用标签命名、用说明和列表状态描述，`list-input` 主题挂点也落在它上面。

从 `@astryx-vue/lab` 换过来：改从 `@astryx-vue/core` 导入 `ListInput`。已弃用的 `isReorderable` 和随它出现的 `reorder` 类型改动都去掉了，请传 `reorderable`。列的 `width` 改用 Table 的 `proportional()`、`pixel()` 返回的 `ColumnWidth`，不再有 `ListInputColumnWidth`。

## 最佳实践

| 指引 | 实践 |
| --- | --- |
| <Badge variant="success">推荐</Badge> | 控制在七条以内，每条记录最多三个简单字段。 |
| <Badge variant="success">推荐</Badge> | `getItemKey` 返回稳定、唯一的键，焦点、校验和播报才能跟住正确的记录。 |
| <Badge variant="success">推荐</Badge> | 校验放在最小的层级：一个值的问题用字段状态，组合不对用记录状态，整体要求用列表的 `status`。 |
| <Badge variant="success">推荐</Badge> | 每个渲染器把 `status` 和 `statusVariant` 一起交给它画的 Astryx 输入控件，字段消息就用控件自带的提示气泡。 |
| <Badge variant="error">避免</Badge> | 用它编辑七条以上的记录或很多复杂字段，这时改用 `Table` 或单独的编辑流程。 |
| <Badge variant="error">避免</Badge> | 为了保住最少条数而禁止删除。允许删除，再用列表的 `status` 说明要求。 |

## 示例

<DemoExample :demo="listInputMailingList" description="一列、起初为空的列表，最多添加六个地址。重复的地址是记录错误，格式不对的地址在失焦后给出字段错误，删光后显示必填的列表错误。" locale="zh" title="邮件列表" />

<DemoExample :demo="listInputBudgetAllocation" description="团队下拉框旁边是固定 132px 宽的百分比数字框。每个团队只能出现一次（记录错误），各行合计必须是 100%（列表错误），最多添加四个团队。" locale="zh" title="预算分配" />

<DemoExample :demo="listInputFamilyMembers" description="每条记录三个简单字段，是建议的上限。顺序无关紧要，所以列表不开重排。宽度 640px 以下时，每条记录把字段叠起来，并重复显示列名。" locale="zh" title="家庭成员申报" />
