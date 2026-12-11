---
layout: component-docs
title: 发送按钮
outline: false
footer: false
---

## 属性

<div class="component-api-table" role="region" aria-label="ChatSendButton 属性" tabindex="0">
<table><thead><tr><th>属性</th><th>类型</th><th>默认值</th><th>说明</th></tr></thead><tbody>
<tr><td><code>isStopShown</code></td><td><code>boolean</code></td><td>跟随外层输入区</td><td>显示停止而不是发送。放在输入区里不传，就让外层决定。</td></tr>
<tr><td><code>isDisabled</code></td><td><code>boolean</code></td><td>取决于草稿能不能发</td><td>禁用发送，不禁用停止。放在输入区里不传，就跟着外层能不能发走。</td></tr>
<tr><td><code>size</code></td><td><code>'sm' | 'md'</code></td><td><code>'md'</code></td><td>按钮尺寸，直接交给 <code>Button</code>。</td></tr>
</tbody></table>
</div>

## 事件

<div class="component-api-table" role="region" aria-label="ChatSendButton 事件" tabindex="0">
<table><thead><tr><th>事件</th><th>参数</th><th>说明</th></tr></thead><tbody>
<tr><td><code>send</code></td><td>—</td><td>按了发送。在输入区里没监听这个事件时，它会把当前草稿提交掉。</td></tr>
<tr><td><code>stop</code></td><td>—</td><td>按了停止。在输入区里没监听这个事件时，会走外层的停止逻辑。</td></tr>
<tr><td><code>click</code></td><td><code>MouseEvent</code></td><td>发送或停止之后跟着触发。</td></tr>
</tbody></table>
</div>

## 插槽

<div class="component-api-table" role="region" aria-label="ChatSendButton 插槽" tabindex="0">
<table><thead><tr><th>插槽</th><th>说明</th></tr></thead><tbody>
<tr><td><code>sendIcon</code></td><td>换掉发送图标。传了就只用它，主题的 <code>chat-send-button-send</code> 图标槽位不再起作用；传一个空插槽会隐藏图标。图标是按钮唯一看得见的内容，读屏软件仍会念出“发送”，所以只在你用按钮自身的样式画出发送图形时才留空，并且别用 <code>background-image</code>（按下和悬停的高亮靠它），也只在发送状态画。</td></tr>
<tr><td><code>stopIcon</code></td><td>换掉那个停止方块。</td></tr>
</tbody></table>
</div>

## 主题

换肤挂点是 `chat-send-button`，落在按钮本身，没有状态和视觉属性。发送图标是组件图标槽位 `chat-send-button-send`：没传 `sendIcon` 插槽时，主题可以把它换成别的共享图标，写 `null` 隐藏图标，不影响别处的 `arrowUp`。主题换上的图标和默认箭头一样，取按钮给图标的尺寸。停止图标不受这个槽位影响。

```ts
defineTheme({
  name: 'brand',
  componentIcons: { 'chat-send-button-send': 'check' },
  components: { 'chat-send-button': { base: { boxShadow: 'none' } } },
})
```
