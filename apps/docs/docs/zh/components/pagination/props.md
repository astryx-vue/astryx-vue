---
layout: component-docs
title: 分页
outline: false
footer: false
---

## Pagination Props

<div class="component-api-table" role="region" aria-label="Pagination Props" tabindex="0">
  <table>
    <thead><tr><th>名称</th><th>类型</th><th>默认值</th><th>说明</th></tr></thead>
    <tbody>
      <tr><td><code>page</code></td><td><code>number</code></td><td><code>1</code></td><td>当前页码，从 1 开始。</td></tr>
      <tr><td><code>pageSize</code></td><td><code>number</code></td><td><code>10</code></td><td>每页条目数。</td></tr>
      <tr><td><code>total</code></td><td><code>number</code></td><td><code>0</code></td><td>总条目数。没给 <code>totalPages</code> 时用来算页数。</td></tr>
      <tr><td><code>totalItems</code></td><td><code>number</code></td><td>—</td><td>总条目数，<code>total</code> 的原版名字，优先于 <code>total</code>。没给 <code>totalPages</code> 时用来算页数；两个都给时只用于显示总数。</td></tr>
      <tr><td><code>totalPages</code></td><td><code>number</code></td><td>—</td><td>总页数。知道页数、不知道条目数时用，例如圆点。和 <code>totalItems</code>、<code>total</code> 同时给时，页数以它为准。</td></tr>
      <tr><td><code>label</code></td><td><code>string</code></td><td><code>Pagination</code> / <code>分页</code></td><td>导航区的无障碍名称。</td></tr>
      <tr><td><code>showSizeChanger</code></td><td><code>boolean</code></td><td><code>false</code></td><td>是否显示每页数量选择器。</td></tr>
      <tr><td><code>pageSizeOptions</code></td><td><code>number[]</code></td><td><code>[10, 20, 50, 100]</code></td><td>每页数量选项。</td></tr>
      <tr><td><code>showTotal</code></td><td><code>boolean</code></td><td><code>false</code></td><td>是否显示总条目数。</td></tr>
      <tr><td><code>isDisabled</code></td><td><code>boolean</code></td><td><code>false</code></td><td>是否禁用。</td></tr>
      <tr><td><code>disabled</code></td><td><code>boolean</code></td><td><code>false</code></td><td><code>isDisabled</code> 的旧名字，任一为真即禁用。</td></tr>
      <tr><td><code>prevLabel</code></td><td><code>string</code></td><td><code>Previous</code> / <code>上一页</code></td><td>上一页按钮文字。未设置语言时为英文，提供 <code>zh-CN</code> 后为中文。</td></tr>
      <tr><td><code>nextLabel</code></td><td><code>string</code></td><td><code>Next</code> / <code>下一页</code></td><td>下一页按钮文字。未设置语言时为英文，提供 <code>zh-CN</code> 后为中文。</td></tr>
      <tr><td><code>pageSizeLabel</code></td><td><code>string</code></td><td><code>Per page</code> / <code>每页</code></td><td>每页数量选择器的标签。未设置语言时为英文，提供 <code>zh-CN</code> 后为中文。</td></tr>
      <tr><td><code>variant</code></td><td><code>'pages' | 'count' | 'compact' | 'dots' | 'input' | 'none'</code></td><td><code>'pages'</code></td><td>中间区域。<code>dots</code> 显示圆点指示器（方向键在独立使用时直接切页；放在 Toolbar 行内时仅移动焦点，Space/Enter 或点击才切页，且唯一 Tab 停靠点留在当前页）。<code>input</code> 是可输入的页码（一个只收整数的 <code>NumberInput</code>：超过最后一页会收到最后一页，被拒的输入留在框里，说明显示在状态图标上）；<code>compact</code> 的「第几页 / 共几页」可以用 <code>hasFirstLast</code> 加上首尾按钮。</td></tr>
      <tr><td><code>getPageHref</code></td><td><code>(page: number, pageSize?: number) =&gt; string</code></td><td>—</td><td>返回某一页的地址。设置后，页码、上一页、下一页、首页和末页控件渲染成指向该地址的链接，页面可以在新标签页打开、可以复制地址，脚本加载前也能用。普通点击仍会触发 <code>change</code>：用它更新状态或上报统计，不要在里面再导航，链接会自己导航。要在别处打开的点击（带修饰键、中键、<code>target</code> 不是本页）在这里不换页。只有设了 <code>pageSize</code> 或 <code>pageSizeOptions</code> 时才会传 <code>pageSize</code>。圆点、页码输入框和每页条数选择器不是链接。选每页条数时，请在 <code>pageSizeChange</code> 里导航到新条数下的第 1 页。被导航规则拒绝的地址不会写进 <code>href</code>，那个控件的点击也不换页。</td></tr>
      <tr><td><code>as</code></td><td><code>NavLinkComponent</code></td><td>—</td><td>给 <code>getPageHref</code> 生成的链接用的链接组件，例如路由链接。优先于 <code>LinkProvider</code> 给的默认值。</td></tr>
      <tr><td><code>siblingCount</code></td><td><code>number</code></td><td><code>1</code></td><td>页码形态下，当前页两侧各留几个页码。窄容器会再收一档。</td></tr>
      <tr><td><code>step</code></td><td><code>number</code></td><td><code>1</code></td><td>上一页和下一页每次跳几页。</td></tr>
      <tr><td><code>hasMore</code></td><td><code>boolean</code></td><td>—</td><td>总数未知时，后面是否还有内容。<code>total</code> 大于 0 时以总条目数为准。</td></tr>
      <tr><td><code>pageLabel</code></td><td><code>string</code></td><td><code>Page</code> / <code>页</code></td><td><code>input</code> 形态里，输入框前面的名词。</td></tr>
      <tr><td><code>hasFirstLast</code></td><td><code>boolean</code></td><td><code>input</code> 为 <code>true</code>；<code>compact</code> 为 <code>false</code></td><td>是否在上一页和下一页外侧放跳到首尾的按钮。<code>input</code> 形态默认显示（传 <code>false</code> 关闭）；<code>compact</code> 形态只在传 <code>true</code> 时显示；其他形态忽略。总页数未知时两个按钮都不显示。</td></tr>
      <tr><td><code>changeAction</code></td><td><code>(page: number) =&gt; void | Promise&lt;void&gt;</code></td><td>—</td><td>页码提交后再跑的动作。结束前控件标成忙碌，失败也不会把页码改回去。</td></tr>
    </tbody>
  </table>
</div>

## Pagination 事件

<div class="component-api-table" role="region" aria-label="Pagination 事件" tabindex="0">
  <table>
    <thead><tr><th>名称</th><th>载荷</th><th>说明</th></tr></thead>
    <tbody>
      <tr><td><code>update:page</code></td><td><code>page: number</code></td><td>页码变化时触发。</td></tr>
      <tr><td><code>update:pageSize</code></td><td><code>pageSize: number</code></td><td>每页数量变化时触发。</td></tr>
      <tr><td><code>pageSizeChange</code></td><td><code>pageSize: number</code></td><td>每页数量变化时触发，在页码回到第一页之前发出。</td></tr>
      <tr><td><code>change</code></td><td><code>page: number, pageSize: number</code></td><td>页码或每页数量变化时触发。</td></tr>
    </tbody>
  </table>
</div>

## Pagination 插槽

<div class="component-api-table" role="region" aria-label="Pagination 插槽" tabindex="0">
  <table>
    <thead><tr><th>名称</th><th>参数</th><th>说明</th></tr></thead>
    <tbody>
      <tr><td><code>total</code></td><td><code>{ total, from, to }</code></td><td>自定义总数显示。</td></tr>
    </tbody>
  </table>
</div>

## 主题

这一排控件里的第一个和最后一个，在 `pagination-button` 目标上带 `data-first="first"` 和 `data-last="last"`。主题把控件连成一条时，可以只给这两头加外侧圆角：`components: { 'pagination-button': { 'first:first': { borderStartStartRadius: '8px' } } }`。
