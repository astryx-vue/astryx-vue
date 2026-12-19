---
layout: component-docs
title: 提示框
outline: false
footer: false
---

## 属性

<div class="component-api-table" role="region" aria-label="Tooltip 属性" tabindex="0">
<table><thead><tr><th>属性</th><th>类型</th><th>默认值</th><th>说明</th></tr></thead><tbody>
<tr><td><code>content</code></td><td><code>string</code></td><td>—</td><td>提示文字。需要展示富文本时，改用 <code>content</code> 插槽。文字和触发元素的无障碍名称（<code>aria-label</code> 或可见文字）一样时不加 <code>aria-describedby</code>，读屏只念一遍名称。</td></tr>
<tr><td><code>placement</code></td><td><code>'above' | 'below' | 'start' | 'end'</code></td><td><code>'above'</code></td><td>提示相对触发元素的方向。所选方向空间不足时会自动翻转。</td></tr>
<tr><td><code>alignment</code></td><td><code>'start' | 'center' | 'end'</code></td><td><code>'center'</code></td><td>气泡沿位置方向的对齐方式：靠起始端、居中或靠末端。</td></tr>
<tr><td><code>delay</code></td><td><code>number</code></td><td><code>200</code></td><td>悬停或聚焦后，提示显示前的等待时间（毫秒）。悬停从鼠标或笔第一次在触发元素上移动算起，触发元素出现在一只不动的指针下面时不会打开。</td></tr>
<tr><td><code>hideDelay</code></td><td><code>number</code></td><td><code>0</code></td><td>鼠标或焦点离开后，提示隐藏前的等待时间（毫秒）。为 0 时使用 100 毫秒，给鼠标移入气泡留出时间。</td></tr>
<tr><td><code>focusTrigger</code></td><td><code>'auto' | 'always' | 'never'</code></td><td><code>'auto'</code></td><td>聚焦时是否显示提示：auto 在焦点到达时判断，焦点落在触发元素自己身上算，落在里面时要触发元素此刻可聚焦才算；always 里面任何焦点都算；never 从不算。鼠标按下之后挪到非文本触发器上的焦点不会打开提示。</td></tr>
<tr><td><code>touchTrigger</code></td><td><code>'auto' | 'tap' | 'none'</code></td><td><code>'auto'</code></td><td>触摸设备上轻点触发元素时的行为：auto 时轻点切换提示，但按钮、链接和表单控件自身的轻点不触发，设置了 aria-disabled 的控件除外，轻点它会显示禁用原因；tap 总是切换；none 不打开。轻点打开的提示在外面轻点即关闭；从触发元素上开始的滚动不会打开提示。</td></tr>
<tr><td><code>isEnabled</code></td><td><code>boolean</code></td><td><code>true</code></td><td>是否启用提示。为 false 时禁用悬停与聚焦触发。</td></tr>
<tr><td><code>hasHoverIndication</code></td><td><code>'auto' | boolean</code></td><td><code>'auto'</code></td><td>是否在纯文字触发元素上显示虚线下划线。auto 时仅对纯文字触发元素生效。</td></tr>
<tr><td><code>isOpen</code></td><td><code>boolean</code></td><td>—</td><td>受控显示状态。设置后悬停与聚焦不会改变它；为 false 时，本该打开提示的键盘焦点会发出 openChange(true)，但不显示。</td></tr>
<tr><td><code>isDefaultOpen</code></td><td><code>boolean</code></td><td><code>false</code></td><td>是否在挂载时就显示提示。仅在未设置 isOpen 时生效。</td></tr>
<tr><td><code>anchorsOnSelf</code></td><td><code>boolean</code></td><td><code>false</code></td><td>不再包一层 span，插槽的根元素自己当触发器。标题和段落必须这样用。</td></tr>
<tr><td><code>anchor</code></td><td><code>HTMLElement | null</code></td><td>—</td><td>用外部元素当触发器。这时不渲染外层 span，默认插槽可以不写，悬停、聚焦和 <code>aria-describedby</code> 都挂到该元素上。</td></tr>
<tr><td><code>maxWidth</code></td><td><code>SizeValue</code></td><td><code>300</code></td><td>气泡的最大宽度（含内边距），超过后文字换行。数字按像素计；字符串须是无正负号、无指数的正长度（如 <code>'24rem'</code>、<code>'50vw'</code>）。非正或非有限数、百分比、关键字、函数（<code>calc()</code>、<code>var()</code>）、无单位字符串和浏览器不认识的单位都会回退到 <code>300px</code>。</td></tr>
</tbody></table>
</div>

## 事件

- `openChange(isOpen: boolean)`：提示显示或隐藏时触发。受控模式下，按 Escape 会发出 `false`，由父组件决定是否关闭。

## 插槽

- `default`：触发元素。
- `content`：富文本提示内容。会替代 `content` 属性的文字。

## 主题

```css
.my-tooltip {
  --astryx-tooltip-background: #000;
  --astryx-tooltip-foreground: #fff;
}
```

- `--astryx-tooltip-background`：气泡背景色。
- `--astryx-tooltip-foreground`：气泡文字颜色。
- `--astryx-tooltip-indication-color`：虚线下划线颜色。
- `--astryx-tooltip-z-index`：气泡的层叠顺序。
