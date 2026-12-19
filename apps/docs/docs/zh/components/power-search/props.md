---
layout: component-docs
title: 结构化搜索
outline: false
footer: false
---

## 属性

<div class="component-api-table" role="region" aria-label="PowerSearch 属性" tabindex="0">
  <table>
    <thead><tr><th>名称</th><th>类型</th><th>默认值</th><th>说明</th></tr></thead>
    <tbody>
      <tr><td><code>config</code></td><td><code>PowerSearchConfig</code></td><td>必需</td><td>有哪些字段、运算符，以及每种运算符要什么值。</td></tr>
      <tr><td><code>filters</code></td><td><code>PowerSearchFilter[]</code></td><td>-</td><td>当前条件。传入之后由外面保存，配合更新事件使用。</td></tr>
      <tr><td><code>label</code></td><td><code>string</code></td><td>搜索</td><td>输入框的无障碍名称。</td></tr>
      <tr><td><code>isLabelHidden</code></td><td><code>boolean</code></td><td><code>true</code></td><td>视觉上藏起标签，读屏仍然读得到。不传就隐藏；传 <code>false</code> 会显示。旧名 <code>labelHidden</code> 同样可用。两个都传时听正名。</td></tr>
      <tr><td><code>placeholder</code></td><td><code>string</code></td><td>搜索……</td><td>还没有条件时的占位文字。</td></tr>
      <tr><td><code>autofocus</code></td><td><code>boolean</code></td><td><code>false</code></td><td>挂载后立刻聚焦。</td></tr>
      <tr><td><code>hasClear</code></td><td><code>boolean</code></td><td><code>true</code></td><td>有可编辑的筛选条件时显示全部清除；它移除所有可编辑的条件，只读条件保留。旧名 <code>clearable</code> 同样可用。</td></tr>
      <tr><td><code>readOnly</code></td><td><code>boolean</code></td><td><code>false</code></td><td>不能新增、修改或删除。</td></tr>
      <tr><td><code>disabled</code></td><td><code>boolean</code></td><td><code>false</code></td><td>整个搜索停用。</td></tr>
      <tr><td><code>disabledMessage</code></td><td><code>string</code></td><td>-</td><td>停用原因。和 <code>disabled</code> 一起用时，悬停或键盘聚焦会显示这段提示，输入框仍可聚焦（带 <code>aria-disabled</code>）。旧名 <code>disabledReason</code> 同样可用。</td></tr>
      <tr><td><code>status</code></td><td><code>'default' | 'success' | 'warning' | 'error'</code></td><td><code>default</code></td><td>校验状态。</td></tr>
      <tr><td><code>statusMessage</code></td><td><code>string</code></td><td>-</td><td>状态说明。</td></tr>
      <tr><td><code>statusVariant</code></td><td><code>'attached' | 'detached' | 'tooltip'</code></td><td><code>attached</code></td><td>说明贴在输入框下面、隔开一段，或收进输入框里的信息按钮。三种都会正确描述输入框。</td></tr>
      <tr><td><code>maxTokenLength</code></td><td><code>number</code></td><td><code>40</code></td><td>标签里的值最多显示多少个字符。</td></tr>
      <tr><td><code>maxSearchResults</code></td><td><code>number</code></td><td><code>10</code></td><td>输入了文字之后，字段菜单最多几条。空查询最多浏览 1000 个字段。只按值匹配的行不算在内。</td></tr>
      <tr><td><code>maxOperatorMenuItems</code></td><td><code>number</code></td><td><code>10</code></td><td>字符串和实体的值补全最多几条。不影响字段菜单和枚举菜单。只按值匹配时，每个搜索源也最多加这么多条。</td></tr>
      <tr><td><code>menuWidth</code></td><td><code>number</code></td><td>-</td><td>字段菜单的宽度，单位是像素，菜单不会窄于输入框。不作用于值编辑器。</td></tr>
      <tr><td><code>popoverSaveButtonLabel</code></td><td><code>string</code></td><td>应用</td><td>筛选编辑器里保存按钮的文字。旧名 <code>saveLabel</code> 同样可用。</td></tr>
      <tr><td><code>timezoneID</code></td><td><code>string</code></td><td>-</td><td>日期读写所用的时区 ID，例如 America/New_York。只有日期的值按它里面的那一天显示、编辑，并以那天的零点存储；没设置时是 UTC 的那一天。<code>isDateOnly: false</code> 的值在这个时区里保留时刻，没设置时用查看者的时区。旧名 <code>timeZone</code> 同样可用。绝对日期按 provider 的 <code>calendar</code> 写。</td></tr>
      <tr><td><code>overflow</code></td><td><code>'none' | 'unfocused-inline' | 'unfocused-layer'</code></td><td><code>none</code></td><td>标签放不下时换行、失焦收成一行，或失焦后浮层展开。</td></tr>
      <tr><td><code>presentation</code></td><td><code>'popover' | 'bottom-sheet' | 'adaptive'</code></td><td><code>'adaptive'</code></td><td>条件在哪里编辑。<code>popover</code> 是行内输入框加字段菜单和浮层编辑器。<code>bottom-sheet</code> 让字段变成触发器，点开触屏底部弹层：在「筛选条件」里看、改、删条件，在「添加筛选条件」里挑字段，在值那一步选运算符和值，全部改动按「完成」一次提交。<code>adaptive</code> 在紧凑触屏上用底部弹层（主指针是手指这类粗略指针，并且视口宽度小于主题的 <code>md</code> 断点或高度小于 500px），其余用浮层；服务端渲染和水合时是浮层。打开那一刻定下用哪种，退场播完才重新判断。底部弹层里 <code>menuWidth</code> 和 <code>overflow</code> 没有地方生效，开发期会提示一次；<code>editor</code> 插槽也不用，值那一步只认 <code>components[type].editor</code>。想在所有设备上保留行内字段就传 <code>popover</code>。</td></tr>
      <tr><td><code>resultCount</code></td><td><code>number | string</code></td><td>-</td><td>匹配数量。数字会按结果的单复数格式化。</td></tr>
      <tr><td><code>size</code></td><td><code>'sm' | 'md' | 'lg'</code></td><td><code>md</code></td><td>输入框和标签的尺寸。</td></tr>
      <tr><td><code>components</code></td><td><code>PowerSearchComponents</code></td><td>-</td><td>按值的类型覆盖筛选标签和筛选编辑器。键是运算符的值类型，例如 <code>'string'</code>、<code>'enum'</code> 或 <code>'date_absolute'</code>。条目的 <code>token</code> 替换该类型筛选的标签，<code>editor</code> 替换编辑器内容。</td></tr>
      <tr><td><code>containerClass</code></td><td><code>string</code></td><td>-</td><td>加到字段外壳，也就是标签和状态说明那一层。不会进到画边框的外框，也不会进到原生 input。</td></tr>
      <tr><td><code>containerStyle</code></td><td><code>StyleValue</code></td><td>-</td><td>字段外壳的行内样式。落点和 <code>containerClass</code> 相同。</td></tr>
      <tr><td><code>controlClass</code></td><td><code>string</code></td><td>-</td><td>加到画边框的外框。写在组件上的 <code>class</code> 也落在这里，不会进到原生 input。</td></tr>
      <tr><td><code>controlStyle</code></td><td><code>StyleValue</code></td><td>-</td><td>外框的行内样式。写在组件上的 <code>style</code> 也落在这里。</td></tr>
    </tbody>
  </table>
</div>

## 事件

<div class="component-api-table" role="region" aria-label="PowerSearch 事件" tabindex="0">
  <table>
    <thead><tr><th>名称</th><th>载荷</th><th>说明</th></tr></thead>
    <tbody>
      <tr><td><code>update:filters</code></td><td>新的条件列表</td><td>条件变化。可以配合双向绑定。</td></tr>
      <tr><td><code>change</code></td><td>条件、变更类型、下标</td><td>类型是新增、修改或删除，下标是被碰到的那一条。</td></tr>
      <tr><td><code>focus</code></td><td>焦点事件</td><td>焦点进入输入框。</td></tr>
      <tr><td><code>blur</code></td><td>焦点事件</td><td>焦点离开输入框。</td></tr>
    </tbody>
  </table>
</div>

## 插槽

图标放在条件前面。<code>endContent</code>（也接受旧名 <code>end</code>）放在清除按钮之前，适合再放一个操作。标签和编辑器插槽优先于按类型注册的替换组件。

组件还暴露聚焦和取消聚焦两个方法，给外面的按钮把光标送回输入框。

## PowerSearchFilterEditor

PowerSearch 打开的内置筛选编辑器包含字段、运算符和值控件，以及保存和取消操作。

- 保存按钮默认显示本地化的「应用」。只有编辑已有条件时才显示「删除」，只读时不显示；删除会以 `null` 保存，表示移除这个条件。
- 点「取消」，或在编辑器内按 Escape，都不保存并离开。
- 只读时字段、运算符和值控件都禁用。
- PowerSearch 会把自己的 `timezoneID` 交给编辑器。没有传时，仅日期的值按 UTC 的那一天处理，带时间的值按查看者的时区处理。

## 字段定义

`createPowerSearchConfig` 接受字符串、数字、布尔、日期、枚举、枚举列表和字符串列表。字符串有包含、开头、结尾和等于。数字有大小比较。日期有早于、晚于和介于。布尔值不需要再填值。

手写配置时还可以使用时间、相对日期、实体列表、自定义编辑器和嵌套条件。相对日期从一组固定选项里挑：1、3、7、14、30 天，1、2、4 周，1、3、6、12 个月，前后两个方向都有，值写成 `3d_ago`、`2w_from_now` 这样；把 `isPastAllowed` 或 `isFutureAllowed` 设成 false 就去掉对应方向。自定义编辑器要同时提供怎么把值读成文字。

`custom` 运算符的 `Editor` 会收到 `modelValue`（同值的 `value`）、`placeholder` 和 `disabled`（同值的 `isDisabled`），发 `update:modelValue`（或 `change`）带上文字来改值。它还可以发 `save` 带上值：在浮层里的顶层条件上，一步改值并保存。在编辑器自己元素的 keydown 里发时，浮层跳过这次按键自己的 Enter 保存，条件只存一次；`save` 带 `null` 什么都不存。输入法确认文字用的 Enter 要自己跳过。想晚些提交（keyup 时，或异步之后），在自己元素的 keydown 里阻止 Enter 的默认行为。在嵌套条件的行里，`save` 只改这一行的值，由编辑器的「应用」保存；在底部弹层的值那一步只暂存，由这一步的确认按钮生效。不发 `save` 的编辑器照旧工作。

给运算符设 `isValueOnlyMatchAllowed: true`，只打值、前面不带字段名时，联想里也会给出它的完整条件：打“fiction”，在字段行和“字段 运算符”行后面给出 `Genre is Fiction`。没有 `searchSource` 的 `string`、`string_list` 运算符给出打的文字，`enum`、`enum_list` 运算符给出有词以它开头的值（不分大小写和变音符号，整个标签相等的排前面），带 `searchSource` 的运算符给出数据源返回的条目。每个不同的数据源在文字停稳 150ms 后每次查询只问一次，它的行接在其他行下面。从两个字符起（或字段的 `typeaheadMinQueryLength`）每个字段最多列三行；还有更多时最后跟一行「更多匹配“{text}”的{字段}」，选它打开这个字段的值编辑器：文字字段把这段文字当值，会搜索的编辑器打开时就在搜它。这些行不算进 `maxSearchResults`。这个选项默认关闭。字段设了 `isValueMatchAllowed: false` 也会关掉这些行，同时又选择加入的运算符在开发期警告一次。

在底部弹层里，“添加筛选条件”的内容搜索列出同样的行。不用等数据源的行马上显示，数据源回答后它的行接在下面；等待期间搜索框显示忙碌，不显示“没有结果”，落定时念一次条数。人员字段（第一个选择加入的运算符取带 `searchSource` 的 `entity_list` 值）的“更多”行直接在“添加筛选条件”上面打开这个运算符的 Tokenizer 弹层，已经在搜这段文字。保存加一个条件并回到“筛选条件”；什么都没选就保存或关掉，回到“添加筛选条件”，文字还在。
