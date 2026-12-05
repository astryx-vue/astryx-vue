---
layout: component-docs
title: 侧边导航收起按钮
outline: false
footer: false
---

## 属性

<div class="component-api-table" role="region" aria-label="SideNavCollapseButton 属性" tabindex="0">
<table><thead><tr><th>属性</th><th>类型</th><th>默认值</th><th>说明</th></tr></thead><tbody>
<tr><td><code>label</code></td><td><code>string</code></td><td>—</td><td>只有图标的按钮给读屏的名字，收起和展开两种状态都用它，不显示成文字。不传时，名字跟着状态走：展开侧栏或收起侧栏。</td></tr>
<tr><td><code>collapsible</code></td><td><code>SideNavControlledCollapsible</code></td><td>—</td><td>和 <code>SideNav</code> 收到的同一份受控 <code>collapsible</code> 配置，包含它的全部键（<code>isCollapsed</code> 和 <code>onCollapsedChange</code> 必填；<code>defaultIsCollapsed</code>、<code>hasButton</code>、<code>buttonLabel</code>、<code>hotkey</code> 可选）。按钮渲染在 <code>SideNav</code> 外面、读不到侧栏上下文时用它，并把同一个对象交给 <code>SideNav</code>。它优先于 <code>isCollapsed</code>。</td></tr>
<tr><td><code>isCollapsed</code></td><td><code>boolean</code></td><td>—</td><td>受控的收起状态，给放在 <code>SideNav</code> 外面的按钮用。用 <code>v-model:is-collapsed</code> 绑上，并给侧栏同一个值，两边才不会打架。</td></tr>
<tr><td><code>size</code></td><td><code>'sm' | 'md' | 'lg'</code></td><td>在 <code>SideNav</code> 里是 <code>'sm'</code>，外面是 <code>'md'</code></td><td>按钮大小。默认跟着容器走。</td></tr>
</tbody></table>
</div>

这个按钮就是一个 ghost 的 <code>Button</code>：按解析出来的尺寸渲染成方形，箭头放在按钮的图标插槽里。它用 <code>aria-expanded</code> 报告侧栏的状态；在 <code>SideNav</code> 里面时还用 <code>aria-controls</code> 指向这条侧栏。用自己的 <code>collapsible</code> 配置时它不知道是哪条侧栏，不写 <code>aria-controls</code>。

## 事件

- `update:isCollapsed(isCollapsed: boolean)`：绑了 `isCollapsed` 时，点按钮触发。在 `SideNav` 里面时，点击交给侧栏自己的开关处理；传了 `collapsible` 时，点击会调 `collapsible.onCollapsedChange`。

## 插槽

- `default`：替换箭头图标。按钮仍然只有图标，名字不变。
