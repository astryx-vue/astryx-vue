---
layout: component-docs
title: 代码差异
outline: false
footer: false
---

<script setup lang="ts">
import { Badge } from '@astryx-vue/core/Badge'
import { codeDiffShowcase, codeDiffViewedFiles } from '../../../../components/demos/code-diff'
</script>

## 使用方法

`CodeDiff` 用于展示单个文件的只读语法高亮代码差异，从 `@astryx-vue/core/CodeDiff` 引入。它包含顶栏（路径、已添加/已删除/已重命名标签、`+`/`−` 行数统计、`endContent` 插槽和可选的折叠按钮）以及统一视图（`unified`）或左右分栏视图（`split`）的变更区域。

通过 `source` 传入单一数据源：

- **两份文本**：`{ before, after, path?, oldPath?, contextLines? }`（新增文件 `before: null`，删除文件 `after: null`）。
- **unified diff 文本**：`{ patch, path?, oldPath? }`（即 `git diff` 输出）。

如果手里是包含多个文件的完整 `git diff` 文本，可先调用 `splitUnifiedDiff(text)` 拆成 `UnifiedDiffFile[]`，每项都可以直接作为 `source` 传入：

```vue
<script setup lang="ts">
import { CodeDiff, splitUnifiedDiff } from '@astryx-vue/core/CodeDiff'

const files = splitUnifiedDiff(gitDiffOutput)
</script>

<template>
  <CodeDiff
    v-for="file in files"
    :key="file.path ?? file.oldPath"
    :source="file"
  />
</template>
```

所有代码着色与差异槽位都直接读取 `CodeBlock` 的语法主题变量（`--astryx-code-syntax-*`）。行号点击回调 `onLineNumberClick` 会将锚点侧的行号渲染为按钮（仅在支持悬停的设备上显示 hover 下划线）；`renderLineAnnotation`（prop 或同名作用域插槽）可在指定行下方插入评审批注行。

## 建议

| 建议 | 做法 |
| --- | --- |
| <Badge variant="success">推荐</Badge> | 多文件 patch 先用 `splitUnifiedDiff` 拆分，再为每个文件渲染一个 `CodeDiff`。 |
| <Badge variant="success">推荐</Badge> | 在代码评审列表中使用 `collapsible` 与 `endContent` 组合“已查看”勾选框。 |
| <Badge variant="success">推荐</Badge> | 结合 `syntaxTheme` 或外层 `SyntaxTheme` 统一 `CodeDiff` 与 `CodeBlock` 的配色。 |
| <Badge variant="error">避免</Badge> | 把包含多个文件的完整 `git diff` 直接塞给单个 `CodeDiff`（组件只会显示第一个文件并给出警告）。 |

<ComponentAnatomy />

## 示例

<DemoExample
  :demo="codeDiffShowcase"
  description="在统一视图与分栏视图之间切换，并点击行号在对应行下方显示批注。"
  locale="zh"
  title="CodeDiff — 展示"
/>

<DemoExample
  :demo="codeDiffViewedFiles"
  description="评审场景下的文件列表：勾选“Viewed”时自动折叠对应文件，并保持受控状态同步。"
  locale="zh"
  title="CodeDiff — 已查看文件"
/>

## 属性（Props）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `source` | `CodeDiffSource` | 必填 | `{ before, after, path?, oldPath?, contextLines? }` 或 `{ patch, path?, oldPath? }`。 |
| `viewMode` | `'unified' \| 'split'` | `'unified'` | 布局方式：单列统一视图或左右分栏视图。 |
| `language` | `string \| CodeLanguage` | 自动推断 | 语法高亮语言；未传时根据文件路径与 `codeLanguages` 自动推断。 |
| `codeLanguages` | `ReadonlyArray<CodeLanguage>` | — | 参与按文件名或扩展名推断的额外语言列表，后者优先。 |
| `hasLineNumbers` | `boolean` | `true` | 是否显示行号列。 |
| `isWrapped` | `boolean` | `false` | 长行是否自动换行；不换行时行号与变更标记会吸顶在视口左侧。 |
| `changeIndicator` | `'classic' \| 'bars' \| 'none'` | `'classic'` | 变更标记形式：`classic` 为 `+`/`-` 字符，`bars` 为实线/虚线竖条，`none` 不显示可见标记（强制颜色模式下仍绘制竖条，读屏始终保留标签）。 |
| `inlineHighlight` | `'word' \| 'char' \| 'none'` | `'word'` | 成对增删行内的差异高亮粒度。 |
| `hasChangeBackground` | `boolean` | `true` | 是否给新增与删除行铺底色。 |
| `collapsible` | `boolean \| CollapsibleConfig` | `true` | 顶栏是否可折叠；可传入受控配置对象或 `false` 关闭折叠。 |
| `endContent` | `VNodeChild` | — | 顶栏末尾内容（也可使用 `#endContent` 插槽）。 |
| `renderLineAnnotation` | `(ref: CodeDiffLineRef) => VNodeChild` | — | 在指定行下方渲染整行批注（也可使用 `#renderLineAnnotation` 作用域插槽）。 |
| `onLineNumberClick` | `(ref: CodeDiffLineRef, event: MouseEvent) => void` | — | 点击锚点侧行号按钮时的回调（也支持 `@line-number-click`）。 |
| `maxHeight` | `number \| string` | — | 差异内容区最大高度，超出后纵向滚动。 |
| `syntaxTheme` | `SyntaxThemeDefinition` | — | 实例级语法主题。 |

## 工具函数

- `splitUnifiedDiff(text: string): UnifiedDiffFile[]`：把包含多个文件的 unified diff 文本拆分为条目数组，每项含 `patch`、`path?`、`oldPath?`、`change`（`'modified' | 'added' | 'deleted' | 'renamed' | 'binary'`）、`added` 和 `removed`。

## 主题挂点

- `.astryx-code-diff`（`visualProps`: `viewMode`）
- `.astryx-code-diff-header`
- `.astryx-code-diff-path`
