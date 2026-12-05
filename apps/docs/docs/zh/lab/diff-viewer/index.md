---
title: DiffViewer
---

# DiffViewer

只读的代码 diff：按文件展示路径、增删行数和 hunks，支持统一视图、分栏视图和行内高亮。

<script setup lang="ts">
import { labDiffViewer } from '../../../../components/lab-demos'
</script>

<ClientOnly><DemoExample :demo="labDiffViewer" description="用 createDiffFile 从两段文本生成文件 diff，再分别以统一视图和分栏视图展示。" locale="zh" title="基本用法" /></ClientOnly>

## 导入

```ts
import { createDiffFile, DiffViewer, parseUnifiedDiff } from '@astryx-vue/lab'
```

## 属性

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `file` | `DiffViewerFile` | 必填 | 要展示的文件。用 `parseUnifiedDiff` 或 `createDiffFile` 生成。 |
| `viewMode` | `'unified' \| 'split'` | `'unified'` | 单列展示，或旧文件/新文件左右分栏。 |
| `language` | `string \| CodeLanguage` | 按文件名或扩展名推断 | 语法高亮语言：内置语言名，或单独引入的语言值（例如 `@astryx-vue/core/Code/languages/graphql` 的 `graphql`）、`createCodeLanguage` 做的自定义语言。不传时按文件名或扩展名在内置语言和 `codeLanguages` 里推断，都对不上就按纯文本展示。 |
| `codeLanguages` | `ReadonlyArray<CodeLanguage>` | — | 文件名或扩展名可以推断出的语言值，例如 `[graphql, dockerfile]`；同时命中时后面的优先。一个评审页上的所有 DiffViewer 传同一份列表。 |
| `hasLineNumbers` | `boolean` | `true` | 显示旧文件和新文件的行号列。 |
| `isWrapped` | `boolean` | `false` | 长行换行，而不是横向滚动。 |
| `inlineHighlight` | `'word' \| 'char' \| 'none'` | `'word'` | 成对删除/新增行内按词或按字符高亮变化。 |
| `collapsible` | `boolean` | `true` | 让文件头成为可折叠开关，配置方式和 Banner、Collapsible 一样；需要文件路径来命名控件。`false` 时代码块一直显示，路径是普通文字。 |
| `isOpen` | `boolean` | 非受控 | 受控的展开状态，用 `v-model:isOpen` 绑定。 |
| `defaultIsOpen` | `boolean` | `true` | 没绑定 `isOpen` 时的初始展开状态。 |
| `maxHeight` | `number \| string` | `undefined` | 代码区最大高度，超出后滚动。 |
| `syntaxTheme` | `SyntaxThemeDefinition` | `undefined` | 只给这个实例使用的语法主题。 |
| `label` | `string` | `'Diff'` | 没有文件路径时，代码区的无障碍名称。 |
| `renderLineAnnotation` | `(ref) => VNodeChild` | `undefined` | 在某一行下方渲染整行内容，例如评审评论；分栏时放在该行自己的一侧。 |

## 事件

| 名称 | 参数 | 说明 |
| --- | --- | --- |
| `openChange` | `(isOpen: boolean)` | 文件头开关被切换，参数是要变成的展开状态。 |
| `update:isOpen` | `(isOpen: boolean)` | 支持 `v-model:isOpen`。 |
| `lineNumberClick` | `(ref: DiffViewerLineRef, event: MouseEvent)` | 行号被点击。只有行锚点一侧的数字是按钮。 |

## 插槽

| 名称 | 说明 |
| --- | --- |
| `headerEnd` | 文件头右侧内容，例如“已查看”复选框。 |

## 工具函数

```ts
const files = parseUnifiedDiff(patch) // 一个文件一条记录
const file = createDiffFile({
  path: 'src/app.ts',
  oldValue: before,
  newValue: after,
  contextLines: 3,
})
```

`parseUnifiedDiff` 接受 `git diff`、`diff -u` 和单独的 hunk，读不出来时返回空数组，不会抛错。`createDiffFile` 用 Myers 行级 diff 从两段文本生成同一种 `DiffViewerFile`；`contextLines` 默认 3，可以用 `oldPath: null` 或 `newPath: null` 标记新增/删除文件。

不超过 10,000 行的改动都会逐行比较，占用的内存只跟文本长度有关，不随改动量变大。再大的改动会在它的 hunk 上标 `isReplacedBlock`：旧行全部列为删除，新行全部列为新增。DiffViewer 把这些行折在一行「Large change: N lines」后面（N 是删除加新增的行数），旁边有 Show full diff 按钮。其余改动超过 2,000 行的文件一开始也这样折起来，因为每一行都要花渲染时间；读者展开后仍是逐行 diff。如果折叠会藏住带批注的行，就一开始展开，评审意见不会被藏起来。行是普通 DOM，没有虚拟滚动：特别大的文件请折叠或分段展示。
