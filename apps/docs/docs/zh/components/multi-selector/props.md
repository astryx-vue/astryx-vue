---
layout: component-docs
title: 多选器
outline: false
footer: false
---

## MultiSelector Props

<div class="component-api-table" role="region" aria-label="MultiSelector Props" tabindex="0">
  <table>
    <thead><tr><th>名称</th><th>类型</th><th>默认值</th><th>说明</th></tr></thead>
    <tbody>
      <tr><td><code>modelValue</code></td><td><code>(string | number)[]</code></td><td><code>[]</code></td><td>已选值。</td></tr>
      <tr><td><code>options</code></td><td><code>MultiSelectorOption[]</code></td><td>必需</td><td>字符串、选项对象、分隔线或分组。</td></tr>
      <tr><td><code>label</code></td><td><code>string</code></td><td>必需</td><td>字段标签。</td></tr>
      <tr><td><code>isLabelHidden</code></td><td><code>boolean</code></td><td><code>false</code></td><td>视觉上隐藏标签，读屏仍然读得到。旧名 <code>labelHidden</code> 同样可用，两者任一为真就隐藏。</td></tr>
      <tr><td><code>labelTooltip</code></td><td><code>string</code></td><td>—</td><td>标签末尾信息图标里的提示文字。在 InputGroup 内（请设置该组的 <code>labelTooltip</code>）或使用 <code>trigger</code> 插槽时无效，因为此时 MultiSelector 不渲染自己的标签。</td></tr>
      <tr><td><code>placeholder</code></td><td><code>string</code></td><td><code>Select…</code> / <code>请选择</code></td><td>没有选中项时的占位符。</td></tr>
      <tr><td><code>searchable</code></td><td><code>boolean</code></td><td><code>false</code></td><td>在列表里显示搜索框。</td></tr>
      <tr><td><code>selectAll</code></td><td><code>boolean</code></td><td><code>false</code></td><td>显示全选行。跳过禁用项。</td></tr>
      <tr><td><code>triggerDisplay</code></td><td><code>'count' | 'labels' | 'badges'</code></td><td><code>'count'</code></td><td>关闭后如何展示已选项。</td></tr>
      <tr><td><code>maxBadges</code></td><td><code>number</code></td><td><code>3</code></td><td><code>badges</code> 和 <code>labels</code> 最多露出几项，更窄时还会按宽度再收。</td></tr>
      <tr><td><code>clearable</code></td><td><code>boolean</code></td><td><code>false</code></td><td>是否可清除。</td></tr>
      <tr><td><code>hasClear</code></td><td><code>boolean</code></td><td><code>false</code></td><td>有选中项时显示清除按钮。和旧名 <code>clearable</code> 等价，两者任一为真即生效。</td></tr>
      <tr><td><code>checkboxPosition</code></td><td><code>'start' | 'end'</code></td><td><code>'start'</code></td><td>勾选标记的位置。</td></tr>
      <tr><td><code>presentation</code></td><td><code>'popover' | 'bottom-sheet' | 'adaptive'</code></td><td><code>'popover'</code></td><td><code>popover</code> 是锚定在触发器旁的浮层。<code>bottom-sheet</code> 在任何屏幕上都用底部弹层。<code>adaptive</code> 在紧凑触屏上用底部弹层：主指针是粗略指针（手指），并且视口宽度小于主题的 <code>md</code> 断点（默认 768px）或高度小于 500px。打开那一刻定下用哪种，开着的时候转屏也不换，退场播完才重新判断。</td></tr>
      <tr><td><code>variant</code></td><td><code>'input' | 'secondary' | 'ghost'</code></td><td><code>'input'</code></td><td><code>input</code> 带边框。<code>secondary</code> 对齐次要按钮。<code>ghost</code> 适合工具栏。后两种上的 attached 状态会收成独立说明。</td></tr>
      <tr><td><code>containerClass</code> / <code>controlClass</code></td><td><code>class</code></td><td>—</td><td>分别加到字段外壳和触发器本体。根上的 class 落在本体。选项上的 <code>action</code> 和单选一样：点它不改选择，面板变成两列网格。</td></tr>
      <tr><td><code>disabled</code></td><td><code>boolean</code></td><td><code>false</code></td><td>是否禁用。</td></tr>
      <tr><td><code>disabledMessage</code></td><td><code>string</code></td><td>—</td><td>禁用原因。和 <code>disabled</code> 一起用时，鼠标悬停或键盘聚焦会弹出提示，触发器靠 <code>aria-disabled</code> 保持可聚焦，但仍然打不开列表。不用再在外面套 Tooltip：禁用的控件收不到悬停事件。旧名 <code>disabledReason</code> 等价。</td></tr>
      <tr><td><code>disabledReason</code></td><td><code>string</code></td><td>—</td><td>禁用原因。有值时控件仍可聚焦。和 <code>disabledMessage</code> 等价。</td></tr>
      <tr><td><code>isDefaultOpen</code></td><td><code>boolean</code></td><td><code>false</code></td><td>挂载后就展开列表。</td></tr>
      <tr><td><code>status</code></td><td><code>'default' | 'success' | 'warning' | 'error'</code></td><td><code>'default'</code></td><td>状态样式。</td></tr>
      <tr><td><code>statusMessage</code></td><td><code>string</code></td><td>—</td><td>字段下方的状态说明。</td></tr>
      <tr><td><code>statusVariant</code></td><td><code>'attached' | 'detached' | 'tooltip'</code></td><td><code>'attached'</code></td><td>状态说明的位置。ghost 会把 attached 收成独立说明。tooltip 把说明留在字段里的图标上。</td></tr>
      <tr><td><code>size</code></td><td><code>'sm' | 'md' | 'lg'</code></td><td><code>'md'</code></td><td>尺寸。</td></tr>
      <tr><td><code>name</code></td><td><code>string</code></td><td>—</td><td>表单字段名。每个已选值提交一次。</td></tr>
      <tr><td><code>isReadOnly</code></td><td><code>boolean</code></td><td><code>false</code></td><td>只读。已选值还在，可以聚焦并提交，但不能打开或清除。不变暗。</td></tr>
      <tr><td><code>isLoading</code></td><td><code>boolean</code></td><td><code>false</code></td><td>触发器显示加载指示。加载时没有创建行，也不显示空状态。</td></tr>
      <tr><td><code>formatValue</code></td><td><code>(items) =&gt; string</code></td><td>—</td><td>自定义关闭后的文字。只用于数量和标签两种展示，标签徽章会忽略。没有选中项时不调用。</td></tr>
      <tr><td><code>hasCreate</code></td><td><code>boolean</code></td><td><code>false</code></td><td>和搜索一起用。输入和任何标签都不相同（忽略大小写）时，第一行是创建。</td></tr>
      <tr><td><code>handleRef</code></td><td><code>Ref | (handle) =&gt; void</code></td><td>—</td><td>从外面打开、关闭或查询。模板里传函数。只读和禁用时打开无效。</td></tr>
      <tr><td><code>emptyText</code></td><td><code>string</code></td><td>无匹配项 / No matches</td><td>列表里没有任何选项时的文案。</td></tr>
      <tr><td><code>emptySearchText</code></td><td><code>string</code></td><td>未找到结果 / No results found</td><td>搜索没有命中时的文案。</td></tr>
    </tbody>
  </table>
</div>

## MultiSelector Emits

<div class="component-api-table" role="region" aria-label="MultiSelector Emits" tabindex="0">
  <table>
    <thead><tr><th>名称</th><th>载荷</th><th>说明</th></tr></thead>
    <tbody>
      <tr><td><code>update:modelValue</code></td><td><code>value: (string | number)[]</code></td><td>选中项变化时触发。</td></tr>
      <tr><td><code>change</code></td><td><code>value, change?</code></td><td>选中项变化时触发。创建时第二参是 <code>{ type: 'create', query }</code>。</td></tr>
      <tr><td><code>search</code></td><td><code>query: string</code></td><td>搜索文字变化时触发。</td></tr>
      <tr><td><code>openChange</code></td><td><code>isOpen: boolean</code></td><td>列表打开或关闭时触发。</td></tr>
      <tr><td><code>click</code></td><td><code>event: MouseEvent</code></td><td>触发器上的点击，在列表切换之后触发。取消不了切换。</td></tr>
      <tr><td><code>focus</code></td><td><code>event: FocusEvent</code></td><td>触发器获得焦点时触发。</td></tr>
      <tr><td><code>keydown</code></td><td><code>event: KeyboardEvent</code></td><td>触发器上内置键盘模型没处理的按键才触发。它处理并取消的按键不再透出。</td></tr>
    </tbody>
  </table>
</div>

## MultiSelector Slots

<div class="component-api-table" role="region" aria-label="MultiSelector Slots" tabindex="0">
  <table>
    <thead><tr><th>名称</th><th>参数</th><th>说明</th></tr></thead>
    <tbody>
      <tr><td><code>icon</code></td><td>—</td><td>触发器开头的图标。</td></tr>
      <tr><td><code>option</code></td><td><code>{ option, selected, active }</code></td><td>自定义选项。</td></tr>
      <tr><td><code>empty</code></td><td>—</td><td>自定义空状态。</td></tr>
      <tr><td><code>trigger</code></td><td><code>{ id, onClick, onKeyDown, onFocus, aria-haspopup, aria-expanded, aria-controls, aria-busy, triggerRef }；只读时：role、aria-label、aria-labelledby、aria-describedby、aria-readonly</code></td><td>用一个自制控件（行内图标、芯片、图标按钮）替掉整个字段和触发器。把绑定铺到控件上，并把 <code>triggerRef</code> 作为 <code>:ref</code> 传进去，列表就以它为锚点。字段外壳（标签、状态、清除、加载）都不再渲染。只读时控件打不开，不再带弹出相关的属性，而是得到 <code>role="combobox"</code>、<code>aria-readonly</code>、<code>aria-expanded="false"</code>，以字段的 <code>label</code> 命名（MultiSelector 上写了 <code>aria-label</code> 或 <code>aria-labelledby</code> 时用它们），并由 <code>aria-describedby</code> 指向一段隐藏的「只读」说明。</td></tr>
    </tbody>
  </table>
</div>
