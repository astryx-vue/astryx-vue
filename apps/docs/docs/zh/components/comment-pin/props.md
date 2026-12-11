---
layout: component-docs
title: 批注锚点
outline: false
footer: false
---

## 属性

<div class="component-api-table" role="region" aria-label="CommentPin Props" tabindex="0">
  <table>
    <thead>
      <tr><th>名称</th><th>类型</th><th>默认值</th><th>说明</th></tr>
    </thead>
    <tbody>
      <tr><td><code>label</code></td><td><code>string</code></td><td>-</td><td>必填的无障碍操作名，也是悬停或聚焦时的提示。分组或未读会改变操作含义时，要写进去。</td></tr>
      <tr><td><code>participants</code></td><td><code>readonly [CommentUser, ...CommentUser[]]</code></td><td>-</td><td>非空的参与者列表，领头的放第一个。单线程图钉显示第一个；分组图钉按不重复的 ID 最多显示三个圆：不超过三人时全部显示，否则显示前两个加一个省略号。图钉读取每个人的 <code>id</code>、<code>name</code> 和可选的 <code>src</code>。</td></tr>
      <tr><td><code>size</code></td><td><code>'sm' | 'md' | 'lg'</code></td><td><code>'sm'</code></td><td>按元素尺寸档的图钉高度：28、32、36px，对应 20、24、28px 的头像圆。四边内边距相等。</td></tr>
      <tr><td><code>threadCount</code></td><td><code>number</code></td><td><code>1</code></td><td>图钉代表的线程总数。大于 1 时按分组显示，并显示准确的总数。非法值按 1 处理。</td></tr>
      <tr><td><code>unreadCount</code></td><td><code>number</code></td><td><code>0</code></td><td>有未读动态的线程数，最多到 <code>threadCount</code>。大于 0 时图钉末尾出现一个强调色圆点，不显示数字。非法值会被忽略。</td></tr>
      <tr><td><code>isHighlighted</code></td><td><code>boolean</code></td><td><code>false</code></td><td>用 2px 强调色描边把图钉画成当前批注目标。只是视觉状态：传入图钉所打开区域的打开状态。</td></tr>
      <tr><td><code>isDisabled</code></td><td><code>boolean</code></td><td><code>false</code></td><td>不能激活。图钉仍占一个 Tab 停靠点，并带上 <code>aria-disabled</code>；你的监听只有 focus 和 blur 还会运行。</td></tr>
    </tbody>
  </table>
</div>

`aria-expanded`、`aria-controls` 等属性落在按钮上。

## 事件

<div class="component-api-table" role="region" aria-label="CommentPin Events" tabindex="0">
  <table>
    <thead>
      <tr><th>名称</th><th>参数</th><th>说明</th></tr>
    </thead>
    <tbody>
      <tr><td><code>click</code></td><td><code>MouseEvent</code></td><td>图钉被点击、按 Enter 或空格激活。在这里打开或关闭它批注的区域。禁用时不触发。</td></tr>
    </tbody>
  </table>
</div>

## CommentUser

<div class="component-api-table" role="region" aria-label="CommentUser" tabindex="0">
  <table>
    <thead>
      <tr><th>字段</th><th>类型</th><th>说明</th></tr>
    </thead>
    <tbody>
      <tr><td><code>id</code></td><td><code>string</code></td><td>稳定的身份标识。分组图钉里同一个 ID 只显示一次。</td></tr>
      <tr><td><code>name</code></td><td><code>string</code></td><td>显示名，也用来生成头像的首字母。</td></tr>
      <tr><td><code>src</code></td><td><code>string</code></td><td>可选的头像图片。</td></tr>
      <tr><td><code>kind</code></td><td><code>'person' | 'agent'</code></td><td>可选的作者类型，评论系列会读它。图钉对所有参与者画法一样。</td></tr>
      <tr><td><code>href</code></td><td><code>string</code></td><td>可选的个人主页链接，评论系列会读它。</td></tr>
    </tbody>
  </table>
</div>
