---
layout: component-docs
title: Rich Text Editor
outline: false
footer: false
---

## `<RichTextEditor>` props

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `label` | `string` | Required | Editor label text for accessibility and screen readers. |
| `isLabelHidden` | `boolean` | `false` | Visually hides the label while keeping it accessible to screen readers. |
| `description` | `string` | - | Helper text displayed between the label and the editing area. |
| `isOptional` | `boolean` | `false` | Marks the field as optional (mutually exclusive with `isRequired`). |
| `isRequired` | `boolean` | `false` | Marks the field as required (mutually exclusive with `isOptional`). |
| `defaultValue` | `string` | - | Initial content JSON string, read only once on mount. |
| `placeholder` | `string` | - | Placeholder text shown when content is empty. |
| `isReadOnly` | `boolean` | `false` | Whether the editor is read-only. Non-editable, text stays clear, and still focusable via Tab. |
| `isDisabled` | `boolean` | `false` | Whether the editor is disabled. Non-editable, dimmed, and announced as disabled. Stays in the tab order and shows the field focus ring on keyboard focus; its links remain inert and out of the tab order. Takes precedence when both `isReadOnly` and `isDisabled` are true. |
| `status` | `RichTextEditorStatus` | - | Validation status `{ type, message? }`. Sets border color and displays a message below. |
| `statusVariant` | `'attached' \| 'detached' \| 'tooltip'` | `'attached'` | Display placement of the status message. |
| `width` | `number \| string` | - | Field width. Numbers are in pixels; strings are CSS lengths. |
| `minHeight` | `number \| string` | `'4.5rem'` | Minimum height of the editing area. Expands automatically with content. |
| `labelTooltip` | `string` | - | Tooltip text for the info icon next to the label. |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Editor size, affecting internal padding. |
| `nodes` | `ReadonlyArray<Klass<LexicalNode>>` | - | Additional Lexical node types to register. |
| `extensions` | `ReadonlyArray<AnyLexicalExtensionArgument>` | - | Additional Lexical extension plugin array. |
| `markdownExtensions` | `ReadonlyArray<RichTextMarkdownExtension>` | - | Markdown extension plugins to recognize. Each is a plain `{ name, plugin }` object, made with `createRichTextExtension` or written by hand; a plugin that declares a `transform` is refused. |
| `codeLanguages` | `ReadonlyArray<CodeLanguage>` | - | Language values a code fence may name. A fence whose language word is one of a value's identifiers is coloured with that value and shows its name in the header, ahead of a built-in with the same identifier; a later entry wins. |
| `plugins` | `RichTextEditorPlugins` | - | Named plugin object. Entries keyed `history`, `list`, `link`, `markdownShortcuts`, `table`, or `tabIndentation` replace that built-in plugin (pass `h(Fragment)` to turn it off; absent, `null`, or `false` keeps the built-in). Other entries render after built-in plugins in key order. |
| `hasMarkdownShortcuts` | `boolean` | `true` | **(Deprecated)** Whether to enable Markdown shortcuts (such as `# ` for headings). Prefer `plugins: { markdownShortcuts: h(Fragment) }`; a `markdownShortcuts` entry wins when both are set. |
| `transformers` | `ReadonlyArray<Transformer>` | Default transformers | Custom Markdown transformation rules. |
| `hasAutoFocus` | `boolean` | `false` | Whether to automatically focus the editing area on mount. |
| `tabEscapeHint` | `string` | Localized text | Screen reader hint to press Escape then Tab to leave; pass `""` to hide. |
| `maxLength` | `number` | - | Character limit for plain text. Exceeding it shows an error style on the counter. |
| `namespace` | `string` | `'astryx-editor'` | Namespace for the underlying Lexical instance. |

- To link another pattern too, pass `:matchers="[...DEFAULT_LINK_MATCHERS, myMatcher]"`; `:matchers="[myMatcher]"` alone links only your pattern.
- **Events**: `@change="(editorState, editor) => void"` fires when content changes, used for saving state.
- **Slots**: `#toolbar` top toolbar slot; `#default` internal plugin slot (such as placing `<RichTextEditorAutoLinkPlugin>`).
- **Template ref methods**: `focus()` focuses; `clear()` clears; `getEditorState()` gets state; `getMarkdown()` exports Markdown; `getHTML()` exports HTML; `getEditor()` gets underlying Lexical instance.

### `<RichTextEditorToolbar>` props and slots

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `label` | `string` | Localized text | Accessible name for the toolbar. |
| `headingLevels` | `ReadonlyArray<'h1' \| 'h2' \| 'h3'>` | `['h1', 'h2', 'h3']` | Heading levels included in the block format dropdown. |
| `size` | `'sm' \| 'md' \| 'lg'` | `'sm'` | Toolbar size. |
| `hasLink` | `boolean` | `true` | Whether to show the link button and enable Cmd/Ctrl+K shortcut. They open a non-modal popover anchored to the button with one URL field. |
| `promptForUrl` | `(selectedText: string) => string \| null \| undefined` | - | Custom callback function to prompt for a URL. |
| `hasNewTabLinks` | `boolean` | `true` | Whether inserted links open in a new tab. |

- **Slots**: `#end` custom slot at the end, rendered to the right of default buttons after a vertical divider.
- **Icons**: each control resolves its glyph by a stable `richtext:*` key (see `RICHTEXT_ICON_KEYS`): the theme's `icons` map wins when it names the key, else the bundled drawing. A theme restyles any glyph without forking the toolbar, such as `defineTheme({ icons: { 'richtext:bold': 'lucide:bold' } })`. Undo and redo point backward and forward in time, so they mirror under right-to-left direction, whichever glyph draws them.

### `<RichTextView>` props, events and slots

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `value` | `string` | Required | Editor state JSON string to render. |
| `nodes` | `ReadonlyArray<Klass<LexicalNode>>` | - | Additional Lexical nodes to register, matching those used when saving. |
| `markdownExtensions` | `ReadonlyArray<RichTextMarkdownExtension>` | - | Markdown extension plugins to recognize. Each is a plain `{ name, plugin }` object, made with `createRichTextExtension` or written by hand; a plugin that declares a `transform` is refused. |
| `codeLanguages` | `ReadonlyArray<CodeLanguage>` | - | Language values a code fence may name. A fence whose language word is one of a value's identifiers is coloured with that value and shows its name in the header, ahead of a built-in with the same identifier; a later entry wins. |
| `plugins` | `RichTextViewPlugins` | - | Named plugin object. An entry keyed `table` replaces the built-in table plugin (pass `h(Fragment)` to turn it off). Other entries render after built-in plugins in key order. |
| `namespace` | `string` | `'astryx-view'` | Namespace for the underlying Lexical instance. |

- **Events**: `@parseError="(error: Error) => void"` fires when parsing content fails.
- **Slots**: `#errorFallback` fallback content when parsing fails, for the first value and for a later one alike, without throwing; `#default` internal extension slot.
- **Template ref**: `element` is the view's root element, also while it shows `#errorFallback`.

The view is document content, not a form field, and takes no label. Where people need a labelled, read-only field, use `<RichTextEditor is-read-only>` instead of `RichTextView`.

### `<RichTextEditorAutoLinkPlugin>` props and events

Render it in the default slot of `<RichTextEditor>`. It turns typed and pasted URLs and email addresses into links, and it must live inside the editor because it reaches the editor through the editor's context. Its links open in a new tab, with `target="_blank"` and `rel="noopener noreferrer"` written into the link node.

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `matchers` | `LinkMatcher[]` | `DEFAULT_LINK_MATCHERS` | Link matchers to use. The default recognizes URLs and email addresses and opens the links in a new tab. An array you pass is used instead; spread `DEFAULT_LINK_MATCHERS` (exported by `@astryx-vue/richtext`) into it to keep URL and email links. Build extra matchers with `createLinkMatcherWithRegExp` from `@lexical/link`; their links open in the same tab unless the matcher sets a target, for example `NEW_TAB_LINK_ATTRIBUTES` as `attributes`. The URL a matcher returns must be relative or use the http, https, mailto or tel scheme, the schemes a link entered by hand may use; text whose URL does not stays text. |

- To link another pattern too, pass `:matchers="[...DEFAULT_LINK_MATCHERS, myMatcher]"`; `:matchers="[myMatcher]"` alone links only your pattern.
- **Events**: `@change="(url: string | null, prevUrl: string | null) => void"` fires when auto-linking creates, updates or removes a link. It gets the new URL, or `null` when the link is removed, and the previous URL.

### `<RichTextEditorTablePlugin>` props

The built-in table plugin used by `RichTextEditor` and `RichTextView`. Pass it through `plugins: { table: h(RichTextEditorTablePlugin, { hasCellMerge: true }) }` to customize table behavior while keeping horizontal scroll scrolling.

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `hasCellMerge` | `boolean` | `true` | Whether to keep merged cells (`colspan` / `rowspan`). Enabled by default; set to `false` to split merged cells when opening or pasting a table. |

## RichTextEditorLinkPopoverPlugin

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `hasNewTabLinks` | `boolean` | `true` | Whether links edited in the popover open in a new tab (`target="_blank"` and `rel="noopener noreferrer"`). |

## RichTextEditorSelectionToolbar

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `hasNewTabLinks` | `boolean` | `true` | Whether links created from this toolbar open in a new tab (`target="_blank"` and `rel="noopener noreferrer"`). |
