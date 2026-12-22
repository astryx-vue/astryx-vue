---
layout: component-docs
title: Code Diff
outline: false
footer: false
---

<script setup lang="ts">
import { Badge } from '@astryx-vue/core/Badge'
import { codeDiffShowcase, codeDiffViewedFiles } from '../../../../components/demos/code-diff'
</script>

## Usage

`CodeDiff` renders a read-only, syntax-highlighted diff of one file for code review surfaces. Import it from `@astryx-vue/core/CodeDiff`. It pairs a file header (path, Added/Deleted/Renamed token, `+/−` line counts, `endContent` slot, and an optional disclosure) with either a unified table (`unified`) or side-by-side panes (`split`).

Pass the file as a single `source` object:

- **Two versions**: `{ before, after, path?, oldPath?, contextLines? }` (`before: null` for an added file, `after: null` for a deleted file).
- **One unified diff**: `{ patch, path?, oldPath? }` (the text `git diff` prints).

For a full multi-file `git diff`, call `splitUnifiedDiff(text)` to get `UnifiedDiffFile[]`; each entry can be passed directly as `source`:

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

Code colors and diff-marking slots reuse `CodeBlock`'s syntax-theme tokens (`--astryx-code-syntax-*`). `onLineNumberClick` turns each line's anchor gutter into a button (hover underlines apply only under `@media (hover: hover)`). `renderLineAnnotation` (prop or scoped slot) places a full-width annotation row below any line.

## Best practices

| Guidance | Practices |
| --- | --- |
| <Badge variant="success">Do</Badge> | Split multi-file patches with `splitUnifiedDiff` and render one `CodeDiff` per file. |
| <Badge variant="success">Do</Badge> | Combine `collapsible` and `endContent` to wire a "Viewed" toggle on review pages. |
| <Badge variant="success">Do</Badge> | Use `syntaxTheme` or a parent `SyntaxTheme` so `CodeDiff` and `CodeBlock` share colors. |
| <Badge variant="error">Don't</Badge> | Pass a multi-file `git diff` directly to a single `CodeDiff` (only the first file is shown, with a warning). |

<ComponentAnatomy />

## Examples

<DemoExample
  :demo="codeDiffShowcase"
  description="Toggle between unified and split view, and click a line number to show an annotation row under that line."
  locale="en"
  title="CodeDiff — Showcase"
/>

<DemoExample
  :demo="codeDiffViewedFiles"
  description="A review file list where checking Viewed collapses the file through a controlled collapsible config."
  locale="en"
  title="CodeDiff — Viewed files"
/>

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `source` | `CodeDiffSource` | Required | `{ before, after, path?, oldPath?, contextLines? }` or `{ patch, path?, oldPath? }`. |
| `viewMode` | `'unified' \| 'split'` | `'unified'` | Single-column unified layout or side-by-side split layout. |
| `language` | `string \| CodeLanguage` | Inferred | Syntax language; inferred from the file path and `codeLanguages` when omitted. |
| `codeLanguages` | `ReadonlyArray<CodeLanguage>` | — | Extra language values eligible for file-name/extension inference (later entries win). |
| `hasLineNumbers` | `boolean` | `true` | Whether to show line-number gutters. |
| `isWrapped` | `boolean` | `false` | Wrap long lines instead of scrolling horizontally; unwrapped gutters and markers stay pinned. |
| `changeIndicator` | `'classic' \| 'bars' \| 'none'` | `'classic'` | How changes are marked: `+`/`-` glyphs, solid/dashed bars, or none (forced-colors mode still draws bars, and screen readers keep Added/Removed labels). |
| `inlineHighlight` | `'word' \| 'char' \| 'none'` | `'word'` | Granularity of inline highlights inside paired removed/added lines. |
| `hasChangeBackground` | `boolean` | `true` | Whether changed rows are tinted. |
| `collapsible` | `boolean \| CollapsibleConfig` | `true` | Whether the header toggles the hunk area; pass a config object for controlled state or `false` to disable. |
| `endContent` | `VNodeChild` | — | Content at the end of the header (also supported via `#endContent` slot). |
| `renderLineAnnotation` | `(ref: CodeDiffLineRef) => VNodeChild` | — | Annotation row below a line (also supported via `#renderLineAnnotation` scoped slot). |
| `onLineNumberClick` | `(ref: CodeDiffLineRef, event: MouseEvent) => void` | — | Callback when an anchor line-number button is clicked (also emits `lineNumberClick`). |
| `maxHeight` | `number \| string` | — | Maximum height of the hunk area before scrolling vertically. |
| `syntaxTheme` | `SyntaxThemeDefinition` | — | Per-instance syntax theme. |

## Utilities

- `splitUnifiedDiff(text: string): UnifiedDiffFile[]`: splits a multi-file unified diff into entries containing `patch`, `path?`, `oldPath?`, `change` (`'modified' | 'added' | 'deleted' | 'renamed' | 'binary'`), `added`, and `removed`.

## Theme targets

- `.astryx-code-diff` (`visualProps`: `viewMode`)
- `.astryx-code-diff-header`
- `.astryx-code-diff-path`
