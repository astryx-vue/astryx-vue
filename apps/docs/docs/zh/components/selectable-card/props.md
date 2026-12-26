---
layout: component-docs
title: 可选卡片
outline: false
footer: false
---

## 属性

<div class="component-api-table" role="region" aria-label="SelectableCard Props" tabindex="0">
  <table>
    <thead>
      <tr><th>名称</th><th>类型</th><th>默认值</th><th>说明</th></tr>
    </thead>
    <tbody>
      <tr><td><code>label</code></td><td><code>string</code></td><td>-</td><td>卡片复选框的无障碍名称。写卡片代表的那个选项：读屏会连同选中状态一起读出它。</td></tr>
      <tr><td><code>isSelected</code></td><td><code>boolean</code></td><td>-</td><td>是否选中。用 <code>v-model:isSelected</code> 绑定。带 <code>value</code> 的卡片不要传它。</td></tr>
      <tr><td><code>value</code></td><td><code>string</code></td><td>-</td><td>这张卡片在外层 <code>SelectableCardGroup</code> 的值里代表什么。不传 <code>isSelected</code> 时，卡片就是这个组的成员：选没选中、输入框和默认的禁用状态都由组给。</td></tr>
      <tr><td><code>isDisabled</code></td><td><code>boolean</code></td><td><code>false</code></td><td>卡片不再响应激活。组禁用时，组里每张卡片都禁用；组没禁用，也不会把自己禁用的卡片重新打开。</td></tr>
      <tr><td><code>variant</code></td><td><code>CardVariant</code></td><td><code>'default'</code></td><td>背景变体。选中后的描边用这个色相。</td></tr>
      <tr><td><code>elevation</code></td><td><code>CardElevation</code></td><td><code>'none'</code></td><td>静止阴影。选中描边和它叠在一起。</td></tr>
      <tr><td><code>padding</code></td><td><code>SpacingStep</code></td><td>-</td><td>传给 <code>Card</code> 的内边距。</td></tr>
      <tr><td><code>width</code></td><td><code>number | string</code></td><td>-</td><td>宽度。数字按像素。</td></tr>
      <tr><td><code>height</code></td><td><code>number | string</code></td><td>-</td><td>高度。数字按像素。</td></tr>
      <tr><td><code>labelField</code></td><td><code>VNodeChild</code></td><td>-</td><td>替代标签位置的 <code>TextInput</code> 或 <code>TextArea</code>，用于「其他」选项场景。卡片的 <code>label</code> 作为输入框的可访问名和占位符；聚焦或键入时自动选中卡片；仅在卡片选中时留在 Tab 序内；在起点按 ArrowUp 返回卡片控件；输入文本（密码除外）作为卡片控件的描述。也可通过 <code>labelField</code> 插槽传入。</td></tr>
      <tr><td><code>renderIndicator</code></td><td><code>(props, details) =&gt; VNodeChild</code></td><td>主题指示器</td><td>自定义卡片起始位置的装饰性指示器（<code>aria-hidden</code>），返回 <code>null</code> 可隐藏。默认绘制主题的 <code>RadioIndicator</code>（单选组）或 <code>CheckboxIndicator</code>（复选/独立）。可在其中使用 <code>SelectableCardIndicatorState</code> 订阅 <code>isHovered</code>、<code>isFocused</code> 与 <code>index</code>。</td></tr>
      <tr><td><code>maxWidth</code></td><td><code>number | string</code></td><td>-</td><td>最大宽度。</td></tr>
    </tbody>
  </table>
</div>

## 事件

<div class="component-api-table" role="region" aria-label="SelectableCard Events" tabindex="0">
  <table>
    <thead>
      <tr><th>名称</th><th>参数</th><th>说明</th></tr>
    </thead>
    <tbody>
      <tr><td><code>update:isSelected</code></td><td><code>boolean</code></td><td>独立卡片下一次的选中状态。组里的成员卡片通过组来报告。</td></tr>
      <tr><td><code>change</code></td><td><code>boolean</code></td><td>和 <code>update:isSelected</code> 一起发出。</td></tr>
    </tbody>
  </table>
</div>

## 插槽

默认插槽是卡片内容。里面的按钮和链接仍走自己的点击。点卡片里的只读控件、或在它上面按空格，不会选中卡片。<code>labelField</code> 插槽可传入替代标签位置的 <code>TextInput</code> 或 <code>TextArea</code>（作用同 <code>labelField</code> 属性）。<code>indicator</code> 作用域插槽可接收 <code>{ state, isDisabled, inputType, defaultIndicator }</code> 自定义或隐藏起始指示器。
