---
layout: component-docs
title: 可选卡片组
outline: false
footer: false
---

## 属性

<div class="component-api-table" role="region" aria-label="SelectableCardGroup Props" tabindex="0">
  <table>
    <thead>
      <tr><th>名称</th><th>类型</th><th>默认值</th><th>说明</th></tr>
    </thead>
    <tbody>
      <tr><td><code>label</code></td><td><code>string</code></td><td>-</td><td>组的可见标签，也是它的无障碍名称。</td></tr>
      <tr><td><code>modelValue</code></td><td><code>string | null | readonly string[]</code></td><td>-</td><td>选中的值（<code>single</code> 和 <code>singleClearable</code>，没选时为 <code>null</code>）；<code>type="multiple"</code> 时是选中值的列表。用 <code>v-model</code> 绑定。</td></tr>
      <tr><td><code>type</code></td><td><code>'single' | 'singleClearable' | 'multiple'</code></td><td><code>'single'</code></td><td><code>single</code> 是单选组，只有一个值。<code>singleClearable</code> 同上，并且在已选中的卡片上点击、轻点或按 Space 会取消选中，值变成 <code>null</code>；Enter、方向键和获得焦点都不会取消。<code>multiple</code> 是复选框组，可以有任意多个值。</td></tr>
      <tr><td><code>isLabelHidden</code></td><td><code>boolean</code></td><td><code>false</code></td><td>视觉上藏起标签；它仍然给组命名。</td></tr>
      <tr><td><code>description</code></td><td><code>string</code></td><td>-</td><td>标签下方的辅助文字，会关联到组上。</td></tr>
      <tr><td><code>htmlName</code></td><td><code>string</code></td><td>自动生成</td><td>随表单提交时，组的值用的名称。</td></tr>
      <tr><td><code>isDisabled</code></td><td><code>boolean</code></td><td><code>false</code></td><td>禁用所有卡片。它们仍可聚焦，并读出禁用状态。</td></tr>
      <tr><td><code>orientation</code></td><td><code>'horizontal' | 'vertical'</code></td><td><code>'horizontal'</code></td><td><code>horizontal</code> 让卡片按行排、放不下就换行；<code>vertical</code> 纵向堆叠。</td></tr>
      <tr><td><code>containerClass</code> / <code>containerStyle</code></td><td><code>string | object | array</code> / <code>StyleValue</code></td><td>-</td><td>包住标签、说明和卡片的字段外壳的类名和样式。<code>class</code> 和 <code>style</code> 也落在这里。</td></tr>
      <tr><td><code>controlClass</code> / <code>controlStyle</code></td><td><code>string | object | array</code> / <code>StyleValue</code></td><td>-</td><td>排列卡片的组元素（<code>role="radiogroup"</code> 或 <code>role="group"</code>）的类名和样式。不会落到卡片或它的输入框上。</td></tr>
    </tbody>
  </table>
</div>

其他属性，包括 `aria-labelledby` 和 `aria-describedby`（会和标签、说明并列），都落在组元素上。

## 事件

<div class="component-api-table" role="region" aria-label="SelectableCardGroup Events" tabindex="0">
  <table>
    <thead>
      <tr><th>名称</th><th>参数</th><th>说明</th></tr>
    </thead>
    <tbody>
      <tr><td><code>update:modelValue</code></td><td><code>string | string[] | null</code></td><td>选中的值；<code>type="singleClearable"</code> 取消选中时是 <code>null</code>；<code>type="multiple"</code> 时是新的值列表，最新选的排在最后。</td></tr>
      <tr><td><code>change</code></td><td><code>string | string[] | null</code></td><td>和 <code>update:modelValue</code> 一起发出。</td></tr>
    </tbody>
  </table>
</div>

## 插槽

默认插槽放卡片：带 `value`、不传 `isSelected` 的 `SelectableCard`。
