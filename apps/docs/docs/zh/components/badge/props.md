---
layout: component-docs
title: 徽标
outline: false
footer: false
---

## Props

<div class="component-api-table" role="region" aria-label="Badge Props" tabindex="0">
  <table>
    <thead>
      <tr><th>名称</th><th>类型</th><th>默认值</th><th>说明</th></tr>
    </thead>
    <tbody>
      <tr>
        <td><code>variant</code></td>
        <td><code>BadgeVariant</code></td>
        <td><code>'neutral'</code></td>
        <td>徽标的视觉变体。每一项都显示的状态用 <code>StatusDot</code> 加 <code>Text</code> 更安静（Resolved 这类已完成状态用 <code>neutral</code> 圆点），实色语义徽标只留给少数需要注意的项。语义变体：neutral、info、success、warning、error；分类颜色：blue、cyan、green、orange、pink、purple、red、teal、yellow。</td>
      </tr>
      <tr>
        <td><code>label</code></td>
        <td><code>string | number</code></td>
        <td>-</td>
        <td>徽标文字。用它或默认插槽给出文字，两者都给时以插槽为准。徽标只占一行，高度至少是这一行文字的高度，字号变大时跟着长高；宽度和文字一样，不会在网格单元格或栈里被拉满；放不下时文字末尾显示省略号，字符串或数字还会写进 title。</td>
      </tr>
    </tbody>
  </table>
</div>

## 插槽

<div class="component-api-table" role="region" aria-label="Badge 插槽" tabindex="0">
  <table>
    <thead>
      <tr><th>名称</th><th>说明</th></tr>
    </thead>
    <tbody>
      <tr><td><code>default</code></td><td>徽标的文字内容。</td></tr>
      <tr><td><code>icon</code></td><td>可选的前置图标。不得用图标代替文字。</td></tr>
    </tbody>
  </table>
</div>

## 原生属性

根元素为 `<span>`。

以下内容传入根元素：

- HTML 属性。
- `aria-*` 属性。
- `data-*` 属性。
- `class`。
- `style`。
- 原生事件监听器。

`Badge` 是只读指示器。不得为徽标添加交互行为。
