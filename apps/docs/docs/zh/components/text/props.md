---
layout: component-docs
title: 文本
outline: false
footer: false
---

## Props

<div class="component-api-table" role="region" aria-label="Text Props" tabindex="0">
  <table>
    <thead>
      <tr><th>名称</th><th>类型</th><th>默认值</th><th>说明</th></tr>
    </thead>
    <tbody>
      <tr>
        <td><code>type</code></td>
        <td><code>TextType</code></td>
        <td><code>'body'</code></td>
        <td>语义文本类型，可选 body、large、label、supporting、code、display-1、display-2、display-3。</td>
      </tr>
      <tr>
        <td><code>size</code></td>
        <td><code>TextSize</code></td>
        <td>-</td>
        <td>显式字号覆盖，可选 sm、md、lg、xl。</td>
      </tr>
      <tr>
        <td><code>color</code></td>
        <td><code>TextColor</code></td>
        <td><code>'primary'</code></td>
        <td>文字颜色，可选 primary、secondary、accent、disabled、placeholder、inherit。</td>
      </tr>
      <tr>
        <td><code>weight</code></td>
        <td><code>TextWeight</code></td>
        <td>-</td>
        <td>字重覆盖，可选 regular、normal、medium、semibold、bold。normal 与 regular 相同。</td>
      </tr>
      <tr>
        <td><code>textWrap</code></td>
        <td><code>TextWrap</code></td>
        <td>-</td>
        <td>换行方式，可选 wrap、nowrap、balance、pretty。</td>
      </tr>
      <tr>
        <td><code>wordBreak</code></td>
        <td><code>TextWordBreak</code></td>
        <td>截断时为 <code>break-word</code></td>
        <td>截断时长词如何断开，可选 normal、break-word、break-all；要在词中间断开就传 <code>break-all</code>。没有截断时，比一行还长的串（URL、ID）会换行（<code>overflow-wrap: break-word</code>），普通文档流里不会撑出横向滚动。放在 flex 行里时，记得给 flex 子项设 <code>min-width: 0</code> 让它能收缩。你自己设了 <code>overflow-wrap: anywhere</code> 的容器管不到这里的文字；Astryx 自带的容器会把它们的换行方式传进来。</td>
      </tr>
      <tr>
        <td><code>hasCapsize</code></td>
        <td><code>boolean</code></td>
        <td><code>false</code></td>
        <td>用 <code>text-box-trim</code> 裁掉大写字母高度以上的空白和基线以下的空白，让字形贴住盒子边缘。打开后强制块级布局。</td>
      </tr>
      <tr>
        <td><code>hasStrikethrough</code></td>
        <td><code>boolean</code></td>
        <td><code>false</code></td>
        <td>给文字加删除线。</td>
      </tr>
      <tr>
        <td><code>hasTabularNumbers</code></td>
        <td><code>boolean</code></td>
        <td><code>false</code></td>
        <td>使用等宽数字，方便多行数字对齐。</td>
      </tr>
      <tr>
        <td><code>display</code></td>
        <td><code>TextDisplay</code></td>
        <td><code>'inline'</code></td>
        <td>显示类型：<code>inline</code> 或 <code>block</code>。当 <code>hasCapsize</code> 为 <code>true</code> 或 <code>maxLines &gt; 0</code> 时会被覆盖：<code>hasCapsize</code> 渲染为 <code>block</code>；否则 <code>maxLines &gt; 1</code> 渲染为 line-clamp 盒，<code>maxLines={1}</code> 渲染为 <code>block</code>。</td>
      </tr>
      <tr>
        <td><code>as</code></td>
        <td><code>TextAs</code></td>
        <td><code>'span'</code></td>
        <td>实际渲染的 HTML 元素，可选 span、p、div、label、h1、h2、h3、h4、h5、h6。标题标签渲染真正的标题元素，但保留 <code>Text</code> 的字号体系；要标题字号请用 <code>Heading</code>。</td>
      </tr>
      <tr>
        <td><code>justify</code></td>
        <td><code>'start' | 'center' | 'end'</code></td>
        <td><code>'start'</code></td>
        <td>对齐方式。<code>start</code> 和 <code>end</code> 跟随书写方向。</td>
      </tr>
      <tr>
        <td><code>hasTruncateTooltip</code></td>
        <td><code>boolean | 'above' | 'below' | 'start' | 'end'</code></td>
        <td><code>true</code></td>
        <td>截断之后要不要把全文放进提示。<code>false</code> 关掉，同时也不再测量。没被截断时不会弹出。提示等到第一次悬停、轻点或键盘聚焦才挂载，在那之前元素上没有提示层。提示的内容就是元素自己的文字，所以不加 <code>aria-describedby</code>，读屏只读一遍。</td>
      </tr>
      <tr>
        <td><code>maxLines</code></td>
        <td><code>number</code></td>
        <td><code>0</code></td>
        <td>最大显示行数，超出部分截断并显示省略号，0 表示不截断。内容被截断且 <code>hasTruncateTooltip</code> 不为 <code>false</code> 时，悬停或轻点会显示全文提示。</td>
      </tr>
    </tbody>
  </table>
</div>



## 原生属性

根元素由 `as` 决定，默认为 `<span>`。

以下内容传入根元素：

- HTML 属性。
- `aria-*` 属性。
- `data-*` 属性。
- `class`。
- `style`。
