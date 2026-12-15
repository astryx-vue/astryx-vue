---
layout: component-docs
title: 列表输入
outline: false
footer: false
---

## 属性

<div class="component-api-table" role="region" aria-label="ListInput Props" tabindex="0">
  <table>
    <thead>
      <tr><th>名称</th><th>类型</th><th>默认值</th><th>说明</th></tr>
    </thead>
    <tbody>
      <tr><td><code>label</code></td><td><code>string</code></td><td>-</td><td>列表的可见标签，也是整组的无障碍名。</td></tr>
      <tr><td><code>modelValue</code></td><td><code>T[]</code></td><td><code>[]</code></td><td>按顺序排好的记录，用 <code>v-model</code> 绑定。ListInput 从不改动这个数组和里面的记录。</td></tr>
      <tr><td><code>getItemKey</code></td><td><code>(item: T) =&gt; string | number</code></td><td>-</td><td>给每条记录返回稳定、唯一的键，焦点和播报靠它跟住记录。</td></tr>
      <tr><td><code>createItem</code></td><td><code>() =&gt; T</code></td><td>-</td><td>造出「添加」要追加的那条记录，键要先设好。</td></tr>
      <tr><td><code>columns</code></td><td><code>ListInputColumn&lt;T&gt;[]</code></td><td>-</td><td>每条记录的字段：<code>key</code>、<code>header</code>、可选的 <code>width</code>（用 Table 的 <code>proportional()</code> 或 <code>pixel()</code> 写，默认是最窄 140px 的比例列），以及 <code>renderInput</code>。渲染器拿到当前记录、无障碍名 <code>label</code>、<code>isLabelHidden</code>、这一格的 <code>status</code>、<code>statusVariant: 'tooltip'</code>、<code>isDisabled</code>、<code>isLoading</code> 和 <code>updateItem(nextItem, columnKey?)</code>。宽度 640px 以下时每条记录把字段叠起来，并重复显示列名。</td></tr>
      <tr><td><code>itemName</code></td><td><code>string</code></td><td>翻译好的「条目」</td><td>一条记录的单数名词，用在操作名和播报里，比如「Add guest」里的 guest。</td></tr>
      <tr><td><code>description</code></td><td><code>string</code></td><td>-</td><td>标签和记录之间的说明文字。</td></tr>
      <tr><td><code>status</code></td><td><code>{ type: 'error' | 'warning' | 'success', message?: string }</code></td><td>-</td><td>整个列表的校验状态，关联到整组上。</td></tr>
      <tr><td><code>getItemStatus</code></td><td><code>(item: T, index: number) =&gt; status | undefined</code></td><td>-</td><td>单条记录的校验状态，显示在这条下方并关联到它。</td></tr>
      <tr><td><code>getFieldStatus</code></td><td><code>(item: T, columnKey: string, index: number) =&gt; status | undefined</code></td><td>-</td><td>单格的校验状态，交给这一格的渲染器。</td></tr>
      <tr><td><code>reorderable</code></td><td><code>Reorderable</code></td><td>-</td><td>用 <code>useReorderable</code> 或 <code>createReorderable</code> 做的对象，键就是 <code>getItemKey</code> 的返回值。每条记录在「删除」后面多一个 core <code>List</code> 的重排手柄：鼠标直接拖，手指按住片刻再拖，点一下进入重排模式，用方向键挪、按 Escape 结束。每次挪动交给对象的 <code>onReorder({ key, to })</code>，不走 <code>change</code>。对象的 <code>isReorderable</code> 拒绝的记录没有手柄。它的 <code>handle</code> 选项决定手柄怎么摆：默认手柄随「删除」在记录悬停或含焦点时出现；<code>revealBehavior: 'always'</code> 让它一直显示，<code>placement: 'start'</code> 把它放到第一个字段前面。</td></tr>
      <tr><td><code>animatedLayout</code></td><td><code>AnimatedLayout</code></td><td>-</td><td><code>useAnimatedLayout({ containerRef })</code> 返回的句柄。传了它，添加和删除走和 <code>List</code> 一样的布局动效：新记录入场，删掉的记录原地收起，后面的记录和列表之后、那个容器以内的内容滑到新位置。不传时列表立即变化。</td></tr>
      <tr><td><code>isDisabled</code></td><td><code>boolean</code></td><td><code>false</code></td><td>禁用列表和它的操作，渲染器以 <code>isDisabled</code> 收到。</td></tr>
      <tr><td><code>isLoading</code></td><td><code>boolean</code></td><td><code>false</code></td><td>列表正忙，挡住所有改动，渲染器以 <code>isLoading</code> 收到。</td></tr>
      <tr><td><code>maxItems</code></td><td><code>number</code></td><td>-</td><td>「添加」最多加到几条。到上限时「添加」不可用，删除照常可用。</td></tr>
      <tr><td><code>isLabelHidden</code></td><td><code>boolean</code></td><td><code>false</code></td><td>视觉上隐藏标签，它仍然给整组命名。</td></tr>
      <tr><td><code>isOptional</code> / <code>isRequired</code></td><td><code>boolean</code></td><td><code>false</code></td><td>在标签旁显示可选或必填标记。</td></tr>
      <tr><td><code>containerClass</code> / <code>containerStyle</code></td><td><code>string | object | array</code> / <code>StyleValue</code></td><td>-</td><td>字段外框（包着标签、记录和状态）的 class 和样式。<code>class</code>、<code>style</code> 也落在这里。在 <code>horizontal-labels</code> 的 FormLayout 里不生效。</td></tr>
      <tr><td><code>controlClass</code> / <code>controlStyle</code></td><td><code>string | object | array</code> / <code>StyleValue</code></td><td>-</td><td>放记录和「添加」的 <code>role="group"</code> 元素的 class 和样式。</td></tr>
    </tbody>
  </table>
</div>

其余属性，包括 `id`、`data-*` 和事件监听，落在 `role="group"` 元素上；`aria-labelledby` 和 `aria-describedby` 接在它自己的标签和说明后面。

## 事件

<div class="component-api-table" role="region" aria-label="ListInput Events" tabindex="0">
  <table>
    <thead>
      <tr><th>名称</th><th>参数</th><th>说明</th></tr>
    </thead>
    <tbody>
      <tr><td><code>update:modelValue</code></td><td><code>T[]</code></td><td>新的记录数组，每次都是新数组。</td></tr>
      <tr><td><code>change</code></td><td><code>(value: T[], change: ListInputChange&lt;T&gt;)</code></td><td>和 <code>update:modelValue</code> 一起发出。<code>change</code> 是 <code>{ type: 'add', item, index }</code>、<code>{ type: 'update', item, previousItem, index, columnKey? }</code> 或 <code>{ type: 'remove', item, index }</code>。</td></tr>
    </tbody>
  </table>
</div>
