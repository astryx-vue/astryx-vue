---
layout: component-docs
title: 富文本编辑器
outline: false
footer: false
---

## `<RichTextEditor>` 属性

| 属性名 | 类型 | 默认值 | 说明 |
| :--- | :--- | :--- | :--- |
| `label` | `string` | 必填 | 编辑器标签文字，供无障碍读屏使用。 |
| `isLabelHidden` | `boolean` | `false` | 视觉上隐藏标签，读屏软件仍可读取。 |
| `description` | `string` | - | 标签与编辑区之间的说明文字。 |
| `isOptional` | `boolean` | `false` | 标记为选填（与 `isRequired` 互斥）。 |
| `isRequired` | `boolean` | `false` | 标记为必填（与 `isOptional` 互斥）。 |
| `defaultValue` | `string` | - | 初始内容 JSON 字符串，仅在挂载时读取一次。 |
| `placeholder` | `string` | - | 内容为空时的提示文字。 |
| `isReadOnly` | `boolean` | `false` | 是否只读。不可编辑但文字清晰，仍可通过 Tab 键聚焦。 |
| `isDisabled` | `boolean` | `false` | 是否禁用。不可编辑、颜色变淡、读作禁用，但仍留在 Tab 顺序里并在键盘聚焦时显示焦点环（内部链接仍不可点且不入 Tab 顺序）；与 `isReadOnly` 均设为 true 时以禁用为准。 |
| `status` | `RichTextEditorStatus` | - | 校验状态 `{ type, message? }`，决定边框颜色并在下方提示。 |
| `statusVariant` | `'attached' \| 'detached' \| 'tooltip'` | `'attached'` | 状态提示的呈现位置。 |
| `width` | `number \| string` | - | 字段宽度，数字为像素，字符串为 CSS 长度。 |
| `minHeight` | `number \| string` | `'4.5rem'` | 编辑区最小高度，内容超出自动增高。 |
| `labelTooltip` | `string` | - | 标签右侧提示图标中的文字。 |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | 编辑器尺寸，影响内部内边距。 |
| `nodes` | `ReadonlyArray<Klass<LexicalNode>>` | - | 额外注册的 Lexical 节点类型。 |
| `extensions` | `ReadonlyArray<AnyLexicalExtensionArgument>` | - | 额外的 Lexical 扩展插件数组。 |
| `markdownExtensions` | `ReadonlyArray<RichTextMarkdownExtension>` | - | 要识别的 Markdown 插件扩展数组。每一项是普通对象 `{ name, plugin }`，用 `createRichTextExtension` 做，或者自己手写；声明了 `transform` 的插件会被拒绝。 |
| `codeLanguages` | `ReadonlyArray<CodeLanguage>` | - | 代码围栏可以写的语言值。围栏的语言词是某个值的标识符时，用这个值上色，标题栏显示它的名字，优先于同名的内置语言；后面的条目优先。 |
| `plugins` | `RichTextEditorPlugins` | - | 命名插件对象。键为 `history`、`list`、`link`、`markdownShortcuts`、`table`、`tabIndentation` 时替换对应内置插件（传 `h(Fragment)` 可关闭；缺失、`null`、`false` 保留内置插件）。其余键按对象键顺序渲染在内置插件之后。 |
| `hasMarkdownShortcuts` | `boolean` | `true` | **（已弃用）** 是否开启 Markdown 快捷输入（如 `# ` 变标题）。请改用 `plugins: { markdownShortcuts: h(Fragment) }`；两者同时设置时 `plugins.markdownShortcuts` 优先。 |
| `transformers` | `ReadonlyArray<Transformer>` | 默认转换器 | 自定义 Markdown 转换规则。 |
| `hasAutoFocus` | `boolean` | `false` | 挂载后是否自动聚焦编辑区。 |
| `tabEscapeHint` | `string` | 本地化文案 | 读屏提示：按 Escape 再按 Tab 移出焦点；传 `""` 可隐藏。 |
| `maxLength` | `number` | - | 纯文字字数上限，超出后计数显示错误样式。 |
| `namespace` | `string` | `'astryx-editor'` | 底层 Lexical 实例命名空间。 |

- 想在网址和邮箱之外再识别别的写法，传 `:matchers="[...DEFAULT_LINK_MATCHERS, myMatcher]"`；只传 `:matchers="[myMatcher]"` 就只链接你的写法。
- **事件**：`@change="(editorState, editor) => void"` 在内容改变时触发，用于保存状态。
- **插槽**：`#toolbar` 顶部工具栏插槽；`#default` 内部插件插槽（如放置 `<RichTextEditorAutoLinkPlugin>`）。
- **模板引用方法**：`focus()` 聚焦；`clear()` 清空；`getEditorState()` 获取状态；`getMarkdown()` 导出 Markdown；`getHTML()` 导出 HTML；`getEditor()` 获取底层 Lexical 实例。

### `<RichTextEditorToolbar>` 属性与插槽

| 属性名 | 类型 | 默认值 | 说明 |
| :--- | :--- | :--- | :--- |
| `label` | `string` | 本地化文案 | 工具栏无障碍名称。 |
| `headingLevels` | `ReadonlyArray<'h1' \| 'h2' \| 'h3'>` | `['h1', 'h2', 'h3']` | 块格式下拉中包含的标题级别。 |
| `size` | `'sm' \| 'md' \| 'lg'` | `'sm'` | 工具栏尺寸。 |
| `hasLink` | `boolean` | `true` | 是否显示链接按钮及启用 Cmd/Ctrl+K 快捷键。它们会打开锚定在按钮上的非模态弹出层，里面一个网址输入框。 |
| `promptForUrl` | `(selectedText: string) => string \| null \| undefined` | - | 自定义获取网址的回调函数。 |
| `hasNewTabLinks` | `boolean` | `true` | 插入的链接是否在新标签页打开。 |

- **插槽**：`#end` 尾部自定义插槽，渲染在默认按钮右侧，前面有一条竖分隔线。
- **图标**：每个控件按固定的 `richtext:*` 键（见 `RICHTEXT_ICON_KEYS`）取图标：主题的 `icons` 映射了这个键就用它，否则用包内自带的图形。主题不用复制工具栏就能换掉任意图标，例如 `defineTheme({ icons: { 'richtext:bold': 'lucide:bold' } })`。撤销和重做指向时间的前后，从右往左排版时会镜像，不管是哪个图形画的。

### `<RichTextView>` 属性、事件与插槽

| 属性名 | 类型 | 默认值 | 说明 |
| :--- | :--- | :--- | :--- |
| `value` | `string` | 必填 | 要渲染的编辑器状态 JSON 字符串。 |
| `nodes` | `ReadonlyArray<Klass<LexicalNode>>` | - | 额外注册的 Lexical 节点，需与写入时一致。 |
| `markdownExtensions` | `ReadonlyArray<RichTextMarkdownExtension>` | - | 要识别的 Markdown 插件扩展数组。每一项是普通对象 `{ name, plugin }`，用 `createRichTextExtension` 做，或者自己手写；声明了 `transform` 的插件会被拒绝。 |
| `codeLanguages` | `ReadonlyArray<CodeLanguage>` | - | 代码围栏可以写的语言值。围栏的语言词是某个值的标识符时，用这个值上色，标题栏显示它的名字，优先于同名的内置语言；后面的条目优先。 |
| `plugins` | `RichTextViewPlugins` | - | 命名插件对象。键为 `table` 时替换内置表格插件（传 `h(Fragment)` 可关闭）。其余键按对象键顺序渲染在内置插件之后。 |
| `namespace` | `string` | `'astryx-view'` | 底层 Lexical 实例命名空间。 |

- **事件**：`@parseError="(error: Error) => void"` 在内容解析失败时触发。
- **插槽**：`#errorFallback` 解析失败时的降级显示内容（第一个值和之后换的值都一样，不会抛错）；`#default` 内部扩展插槽。
- **模板 ref**：`element` 是视图的根元素，显示 `#errorFallback` 时也是。

视图是文档内容，不是表单控件，不接受标签。需要带标签的只读字段时，用 `<RichTextEditor is-read-only>`，不要用 `RichTextView`。

### `<RichTextEditorAutoLinkPlugin>` 属性与事件

放在 `<RichTextEditor>` 的默认插槽里，输入或粘贴的网址、邮箱会自动变成链接。它要通过编辑器的上下文找到编辑器，所以必须放在编辑器里面。生成的链接在新标签页打开，链接节点里写入了 `target="_blank"` 和 `rel="noopener noreferrer"`。

| 属性名 | 类型 | 默认值 | 说明 |
| :--- | :--- | :--- | :--- |
| `matchers` | `LinkMatcher[]` | `DEFAULT_LINK_MATCHERS` | 要识别哪些写法，默认识别网址和邮箱，链接在新标签页打开。传入的数组会替换默认值；要保留网址和邮箱链接，把 `DEFAULT_LINK_MATCHERS`（由 `@astryx-vue/richtext` 导出）展开进去。自己的匹配器用 `@lexical/link` 的 `createLinkMatcherWithRegExp` 生成，它生成的链接在当前标签页打开，除非匹配器自己给出 target，比如把 `NEW_TAB_LINK_ATTRIBUTES` 作为 `attributes`。匹配器给出的网址必须是相对地址，或用 http、https、mailto、tel 协议（和手动输入链接允许的协议一致），否则那段文字保持为文本。 |

- 想在网址和邮箱之外再识别别的写法，传 `:matchers="[...DEFAULT_LINK_MATCHERS, myMatcher]"`；只传 `:matchers="[myMatcher]"` 就只链接你的写法。
- **事件**：`@change="(url: string | null, prevUrl: string | null) => void"` 在自动创建、更新或去掉链接时触发，参数是新网址（去掉链接时为 `null`）和原来的网址。

### `<RichTextEditorTablePlugin>` 属性

`RichTextEditor` 与 `RichTextView` 默认挂载的表格插件。通过 `plugins: { table: h(RichTextEditorTablePlugin, { hasCellMerge: true }) }` 可保留横向滚动等默认行为并定制合并单元格。

| 属性名 | 类型 | 默认值 | 说明 |
| :--- | :--- | :--- | :--- |
| `hasCellMerge` | `boolean` | `true` | 是否保留合并单元格（`colspan` / `rowspan`）。默认为 `true`；设为 `false` 时在打开或粘贴表格时自动拆分。 |

## RichTextEditorLinkPopoverPlugin

| 属性名 | 类型 | 默认值 | 说明 |
| :--- | :--- | :--- | :--- |
| `hasNewTabLinks` | `boolean` | `true` | 通过浮层编辑后的链接是否在新标签页打开（写入 `target="_blank"` 与 `rel="noopener noreferrer"`）。 |

## RichTextEditorSelectionToolbar

| 属性名 | 类型 | 默认值 | 说明 |
| :--- | :--- | :--- | :--- |
| `hasNewTabLinks` | `boolean` | `true` | 通过本工具栏新建的链接是否在新标签页打开（写入 `target="_blank"` 与 `rel="noopener noreferrer"`）。 |
