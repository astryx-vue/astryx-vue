---
layout: component-docs
title: 穿梭列表
outline: false
footer: false
---

## TransferList 属性

<div class="component-api-table" role="region" aria-label="TransferList Props" tabindex="0">
  <table>
    <thead>
      <tr><th>名称</th><th>类型</th><th>默认值</th><th>说明</th></tr>
    </thead>
    <tbody>
      <tr><td><code>label</code></td><td><code>string</code></td><td>-</td><td>列表的无障碍名称。你自己传的 <code>aria-labelledby</code> 会和它并列。</td></tr>
      <tr><td><code>options</code></td><td><code>readonly TransferListOption&lt;T&gt;[]</code></td><td>-</td><td>全部选项，<code>value</code> 不能重复。</td></tr>
      <tr><td><code>modelValue</code></td><td><code>readonly T[]</code></td><td><code>[]</code></td><td>已选的值和它们的顺序。用 <code>v-model</code> 绑定。</td></tr>
      <tr><td><code>selectedLabel</code> / <code>availableLabel</code></td><td><code>string</code></td><td>内置文案</td><td>两个面板的标题。</td></tr>
      <tr><td><code>description</code></td><td><code>string</code></td><td>-</td><td>标签下方的说明。空字符串不会关联任何说明。</td></tr>
      <tr><td><code>isLabelHidden</code></td><td><code>boolean</code></td><td><code>false</code></td><td>视觉上藏起标签。</td></tr>
      <tr><td><code>isDisabled</code></td><td><code>boolean</code></td><td><code>false</code></td><td>禁用所有转移、重排、清空、全部添加和搜索。行上的按钮和搜索框仍可聚焦。</td></tr>
      <tr><td><code>hasSearch</code></td><td><code>boolean</code></td><td><code>false</code></td><td>显示两栏共用的搜索框。</td></tr>
      <tr><td><code>searchLabel</code> / <code>searchPlaceholder</code></td><td><code>string</code></td><td>内置文案</td><td>搜索框的名称和占位文字。</td></tr>
      <tr><td><code>reorderable</code></td><td><code>Reorderable&lt;T&gt;</code></td><td>-</td><td>自己接管已选项的重排：传 <code>useReorderable</code> 或 <code>createReorderable</code> 做的对象，每次挪动交给它的 <code>onReorder</code>，它的 <code>isReorderable</code> 决定哪些值能挪，它的 <code>handle</code> 选项决定手柄怎么摆。传了就不看 <code>isReorderable</code>。</td></tr>
      <tr><td><code>isReorderable</code></td><td><code>boolean</code></td><td><code>true</code></td><td>没传 <code>reorderable</code> 时，是否用内置重排，挪动走 <code>v-model</code> 提交。</td></tr>
      <tr><td><code>hasSelectAll</code> / <code>hasClear</code></td><td><code>boolean</code></td><td><code>false</code></td><td>显示「全部添加」和「清空」。已选的值都没有对应选项时，「清空」不可用。</td></tr>
      <tr><td><code>selectedEmptyText</code> / <code>availableEmptyText</code></td><td><code>string</code></td><td>内置文案</td><td>面板为空时的文案。</td></tr>
      <tr><td><code>emptySearchText</code></td><td><code>string</code></td><td>内置文案</td><td>搜索在某一栏里一个都没匹配到时显示并播报的文案。要放链接或按钮，改用 <code>#emptySearch</code> 插槽。</td></tr>
    </tbody>
  </table>
</div>

`TransferListOption` 有 `value`、`label`，以及可选的 `group`、`description`、`isTransferDisabled`、`isReorderDisabled` 和 `disabledMessage`。`isReorderDisabled` 的选项没有手柄，留在原位。

## TransferList 事件

<div class="component-api-table" role="region" aria-label="TransferList Events" tabindex="0">
  <table>
    <thead>
      <tr><th>名称</th><th>参数</th><th>说明</th></tr>
    </thead>
    <tbody>
      <tr><td><code>update:modelValue</code></td><td><code>T[]</code></td><td>下一次的已选值，每次都是一份新数组。</td></tr>
      <tr><td><code>change</code></td><td><code>T[]</code></td><td>和 <code>update:modelValue</code> 一起发出。</td></tr>
    </tbody>
  </table>
</div>

## TransferList 插槽

<div class="component-api-table" role="region" aria-label="TransferList Slots" tabindex="0">
  <table>
    <thead>
      <tr><th>名称</th><th>参数</th><th>说明</th></tr>
    </thead>
    <tbody>
      <tr><td><code>option</code></td><td><code>{ option }</code></td><td>一行的内容。</td></tr>
      <tr><td><code>emptySearch</code></td><td>-</td><td>搜索什么都没匹配到时，面板里显示的内容。</td></tr>
    </tbody>
  </table>
</div>

## TransferListSelector 属性

它接受上面 `TransferList` 的属性，其中 `label`、`description` 和 `isLabelHidden` 用来给字段命名；另外还有这些。

<div class="component-api-table" role="region" aria-label="TransferListSelector Props" tabindex="0">
  <table>
    <thead>
      <tr><th>名称</th><th>类型</th><th>默认值</th><th>说明</th></tr>
    </thead>
    <tbody>
      <tr><td><code>commitBehavior</code></td><td><code>'immediate' | 'staged'</code></td><td><code>'immediate'</code></td><td><code>immediate</code> 每次改动立刻提交。<code>staged</code> 先改草稿，并在底部加上 Apply 和 Cancel；按 Cancel、Escape 或关掉弹层，草稿作废。</td></tr>
      <tr><td><code>changeAction</code></td><td><code>(value: T[]) =&gt; void | Promise&lt;void&gt;</code></td><td>-</td><td>每次提交之后运行。返回的 Promise 没落定之前，触发器转圈，列表也不再接收转移。</td></tr>
      <tr><td><code>applyLabel</code> / <code>cancelLabel</code></td><td><code>string</code></td><td>内置文案</td><td><code>staged</code> 时底部按钮的文字。</td></tr>
      <tr><td><code>triggerLabel</code></td><td><code>string</code></td><td>已选数量</td><td>触发器里的文字。</td></tr>
      <tr><td><code>width</code></td><td><code>number | string</code></td><td><code>min(41rem, calc(100vw - 32px))</code></td><td>字段和弹层的宽度。数字按像素。</td></tr>
      <tr><td><code>placement</code></td><td><code>PopoverPlacement</code></td><td>-</td><td>弹层在哪一侧打开。</td></tr>
      <tr><td><code>size</code></td><td><code>'sm' | 'md' | 'lg'</code></td><td>-</td><td>触发器尺寸。</td></tr>
      <tr><td><code>isOptional</code> / <code>isRequired</code></td><td><code>boolean</code></td><td><code>false</code></td><td>字段的可选、必填标记。</td></tr>
      <tr><td><code>isLoading</code></td><td><code>boolean</code></td><td><code>false</code></td><td>字段显示为加载中。</td></tr>
      <tr><td><code>labelTooltip</code></td><td><code>string</code></td><td>-</td><td>标签旁边的提示。</td></tr>
      <tr><td><code>status</code> / <code>statusVariant</code></td><td><code>FieldStatusInput</code> / <code>'attached' | 'detached' | 'tooltip'</code></td><td>-</td><td>校验状态，以及它怎么显示。</td></tr>
      <tr><td><code>containerClass</code> / <code>containerStyle</code></td><td><code>string | object | array</code> / <code>StyleValue</code></td><td>-</td><td>字段外壳的类名和样式。</td></tr>
      <tr><td><code>controlClass</code> / <code>controlStyle</code></td><td><code>string | object | array</code> / <code>StyleValue</code></td><td>-</td><td>触发框的类名和样式。</td></tr>
    </tbody>
  </table>
</div>

`id`、`data-*` 和 `aria-*` 属性落在触发器上。

## TransferListSelector 事件

<div class="component-api-table" role="region" aria-label="TransferListSelector Events" tabindex="0">
  <table>
    <thead>
      <tr><th>名称</th><th>参数</th><th>说明</th></tr>
    </thead>
    <tbody>
      <tr><td><code>update:modelValue</code></td><td><code>T[]</code></td><td>提交的值，每次都是一份新数组。</td></tr>
      <tr><td><code>change</code></td><td><code>T[]</code></td><td>和 <code>update:modelValue</code> 一起发出。</td></tr>
      <tr><td><code>openChange</code></td><td><code>boolean</code></td><td>弹层打开或关闭。</td></tr>
    </tbody>
  </table>
</div>
