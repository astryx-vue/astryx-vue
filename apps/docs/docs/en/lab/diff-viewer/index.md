---
title: DiffViewer
---

# DiffViewer

A read-only code diff: one file's path, change counts, and hunks in unified or split view, with inline highlighting.

<script setup lang="ts">
import { labDiffViewer } from '../../../../components/lab-demos'
</script>

<ClientOnly><DemoExample :demo="labDiffViewer" description="Build a file diff from two texts with createDiffFile, then show it in unified and split view." locale="en" title="Basic usage" /></ClientOnly>

## Import

```ts
import { createDiffFile, DiffViewer, parseUnifiedDiff } from '@astryx-vue/lab'
```

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `file` | `DiffViewerFile` | Required | The file to render. Build it with `parseUnifiedDiff` or `createDiffFile`. |
| `viewMode` | `'unified' \| 'split'` | `'unified'` | One column, or old and new side by side. |
| `language` | `string \| CodeLanguage` | Inferred from the file name or extension | Syntax-highlighting language: a built-in identifier, or a language value imported on its own (such as `graphql` from `@astryx-vue/core/Code/languages/graphql`) or made with `createCodeLanguage`. Defaults to one inferred from the file name or extension among the built-ins and `codeLanguages`; an unmatched file renders as plain text. |
| `codeLanguages` | `ReadonlyArray<CodeLanguage>` | — | Language values the file name or extension may infer, such as `[graphql, dockerfile]`; a later entry wins. Pass the same list to every DiffViewer on a review page. |
| `hasLineNumbers` | `boolean` | `true` | Shows the old and new line-number gutters. |
| `isWrapped` | `boolean` | `false` | Wraps long lines instead of scrolling sideways. |
| `inlineHighlight` | `'word' \| 'char' \| 'none'` | `'word'` | Highlights changed words (or characters) inside paired removed/added lines. |
| `collapsible` | `boolean` | `true` | Makes the file header a disclosure, configured like Banner and Collapsible; needs a file path to name it. `false` keeps the hunks showing and the path as plain text. |
| `isOpen` | `boolean` | Uncontrolled | Controlled open state of the disclosure, bound with `v-model:isOpen`. |
| `defaultIsOpen` | `boolean` | `true` | Open state the disclosure starts in while `isOpen` stays unbound. |
| `maxHeight` | `number \| string` | `undefined` | Maximum height of the hunk area before it scrolls. |
| `syntaxTheme` | `SyntaxThemeDefinition` | `undefined` | Per-instance syntax theme. |
| `label` | `string` | `'Diff'` | Accessible name for the hunk area when the file has no path. |
| `renderLineAnnotation` | `(ref) => VNodeChild` | `undefined` | Renders a full-width row under a line, e.g. a review comment; in split view it sits on the line's own side. |

## Events

| Name | Payload | Description |
| --- | --- | --- |
| `openChange` | `(isOpen: boolean)` | The header disclosure was toggled; carries the open state it asks for. |
| `update:isOpen` | `(isOpen: boolean)` | Supports `v-model:isOpen`. |
| `lineNumberClick` | `(ref: DiffViewerLineRef, event: MouseEvent)` | A line number was clicked. Only the line's anchor side is a button. |

## Slots

| Name | Description |
| --- | --- |
| `headerEnd` | Content at the end of the file header, e.g. a "Viewed" checkbox. |

## Utilities

```ts
const files = parseUnifiedDiff(patch) // one record per file
const file = createDiffFile({
  path: 'src/app.ts',
  oldValue: before,
  newValue: after,
  contextLines: 3,
})
```

`parseUnifiedDiff` accepts `git diff`, `diff -u`, and bare hunks; unreadable input yields an empty array instead of throwing. `createDiffFile` computes a Myers line diff from two texts and returns the same `DiffViewerFile` shape. `contextLines` defaults to 3; pass `oldPath: null` or `newPath: null` to mark a file added or deleted.

Changes of up to 10,000 lines are compared line by line, in memory that grows with the text rather than with the change. A change too large for that is marked with `isReplacedBlock` on its hunk: every old line is listed as removed and every new line as added. DiffViewer folds those lines behind a "Large change: N lines" row, where N counts the removed plus added lines, with a Show full diff button. A file with more than 2,000 other changed lines starts folded the same way, because every row costs render time; its line diff is still there when the reader opens it. A fold that would hide an annotated line starts open, so no review comment is hidden. Rows are plain DOM with no virtualization: collapse or window very large files.
