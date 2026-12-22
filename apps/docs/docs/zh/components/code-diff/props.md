---
layout: component-docs
title: 代码差异
outline: false
footer: false
---

`CodeDiff` 和 `splitUnifiedDiff` 从 `@astryx-vue/core/CodeDiff` 导出。

## CodeDiff 属性

<div class="component-api-table" role="region" aria-label="CodeDiff 属性" tabindex="0">
<table><thead><tr><th>属性</th><th>类型</th><th>默认值</th><th>说明</th></tr></thead><tbody>
<tr><td><code>source</code></td><td><code>CodeDiffSource</code></td><td>—</td><td><code>{ before, after, path?, oldPath?, contextLines? }</code> 或 <code>{ patch, path?, oldPath? }</code>。</td></tr>
<tr><td><code>viewMode</code></td><td><code>'unified' | 'split'</code></td><td><code>'unified'</code></td><td>布局方式：单列统一视图或左右分栏视图。</td></tr>
<tr><td><code>language</code></td><td><code>string | CodeLanguage</code></td><td>自动推断</td><td>语法高亮语言；未传时根据文件路径与 <code>codeLanguages</code> 自动推断。</td></tr>
<tr><td><code>codeLanguages</code></td><td><code>ReadonlyArray&lt;CodeLanguage&gt;</code></td><td>—</td><td>参与按文件名或扩展名推断的额外语言列表，后者优先。</td></tr>
<tr><td><code>hasLineNumbers</code></td><td><code>boolean</code></td><td><code>true</code></td><td>是否显示行号列。</td></tr>
<tr><td><code>isWrapped</code></td><td><code>boolean</code></td><td><code>false</code></td><td>长行是否自动换行；不换行时行号与变更标记会吸顶在视口左侧。</td></tr>
<tr><td><code>changeIndicator</code></td><td><code>'classic' | 'bars' | 'none'</code></td><td><code>'classic'</code></td><td>变更标记形式：<code>classic</code> 为 <code>+</code>/<code>-</code> 字符，<code>bars</code> 为实线/虚线竖条，<code>none</code> 不显示可见标记（强制颜色模式下仍绘制竖条，读屏始终保留标签）。</td></tr>
<tr><td><code>inlineHighlight</code></td><td><code>'word' | 'char' | 'none'</code></td><td><code>'word'</code></td><td>成对增删行内的差异高亮粒度。</td></tr>
<tr><td><code>hasChangeBackground</code></td><td><code>boolean</code></td><td><code>true</code></td><td>是否给新增与删除行铺底色。</td></tr>
<tr><td><code>collapsible</code></td><td><code>boolean | CollapsibleConfig</code></td><td><code>true</code></td><td>顶栏是否可折叠；可传入受控配置对象或 <code>false</code> 关闭折叠。</td></tr>
<tr><td><code>endContent</code></td><td><code>VNodeChild</code></td><td>—</td><td>顶栏末尾内容（也可使用 <code>#endContent</code> 插槽）。</td></tr>
<tr><td><code>renderLineAnnotation</code></td><td><code>(ref: CodeDiffLineRef) =&gt; VNodeChild</code></td><td>—</td><td>在指定行下方渲染整行批注（也可使用 <code>#renderLineAnnotation</code> 作用域插槽）。</td></tr>
<tr><td><code>onLineNumberClick</code></td><td><code>(ref: CodeDiffLineRef, event: MouseEvent) =&gt; void</code></td><td>—</td><td>点击锚点侧行号按钮时的回调（也支持 <code>@line-number-click</code>）。</td></tr>
<tr><td><code>maxHeight</code></td><td><code>number | string</code></td><td>—</td><td>差异内容区最大高度，超出后纵向滚动。</td></tr>
<tr><td><code>syntaxTheme</code></td><td><code>SyntaxThemeDefinition</code></td><td>—</td><td>实例级语法主题。</td></tr>
</tbody></table>
</div>

## CodeDiff 插槽

- `endContent`：顶栏末尾内容，例如“已查看”复选框。
- `renderLineAnnotation`：行下方的整行批注作用域插槽，参数为 `CodeDiffLineRef`（`{ side, lineNumber, kind, text }`）。

## CodeDiff 事件

- `lineNumberClick`：点击锚点侧行号按钮时发出，参数为 `(ref: CodeDiffLineRef, event: MouseEvent)`。

## 工具函数

- `splitUnifiedDiff(text: string): UnifiedDiffFile[]`：把包含多个文件的 unified diff 文本拆分为条目数组，每项含 `patch`、`path?`、`oldPath?`、`change`（`'modified' | 'added' | 'deleted' | 'renamed' | 'binary'`）、`added` 和 `removed`。

## 主题挂点

- `.astryx-code-diff`（`visualProps`：`viewMode`）
- `.astryx-code-diff-header`
- `.astryx-code-diff-path`
