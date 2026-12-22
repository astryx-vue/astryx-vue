---
layout: component-docs
title: Code Diff
outline: false
footer: false
---

`CodeDiff` and `splitUnifiedDiff` are exported from `@astryx-vue/core/CodeDiff`.

## CodeDiff props

<div class="component-api-table" role="region" aria-label="CodeDiff props" tabindex="0">
<table><thead><tr><th>Name</th><th>Type</th><th>Default</th><th>Description</th></tr></thead><tbody>
<tr><td><code>source</code></td><td><code>CodeDiffSource</code></td><td>—</td><td><code>{ before, after, path?, oldPath?, contextLines? }</code> or <code>{ patch, path?, oldPath? }</code>.</td></tr>
<tr><td><code>viewMode</code></td><td><code>'unified' | 'split'</code></td><td><code>'unified'</code></td><td>Single-column unified layout or side-by-side split layout.</td></tr>
<tr><td><code>language</code></td><td><code>string | CodeLanguage</code></td><td>Inferred</td><td>Syntax language; inferred from the file path and <code>codeLanguages</code> when omitted.</td></tr>
<tr><td><code>codeLanguages</code></td><td><code>ReadonlyArray&lt;CodeLanguage&gt;</code></td><td>—</td><td>Extra language values eligible for file-name/extension inference (later entries win).</td></tr>
<tr><td><code>hasLineNumbers</code></td><td><code>boolean</code></td><td><code>true</code></td><td>Whether to show line-number gutters.</td></tr>
<tr><td><code>isWrapped</code></td><td><code>boolean</code></td><td><code>false</code></td><td>Wrap long lines instead of scrolling horizontally; unwrapped gutters and markers stay pinned.</td></tr>
<tr><td><code>changeIndicator</code></td><td><code>'classic' | 'bars' | 'none'</code></td><td><code>'classic'</code></td><td>How changes are marked: <code>+</code>/<code>-</code> glyphs, solid/dashed bars, or none (forced-colors mode still draws bars, and screen readers keep Added/Removed labels).</td></tr>
<tr><td><code>inlineHighlight</code></td><td><code>'word' | 'char' | 'none'</code></td><td><code>'word'</code></td><td>Granularity of inline highlights inside paired removed/added lines.</td></tr>
<tr><td><code>hasChangeBackground</code></td><td><code>boolean</code></td><td><code>true</code></td><td>Whether changed rows are tinted.</td></tr>
<tr><td><code>collapsible</code></td><td><code>boolean | CollapsibleConfig</code></td><td><code>true</code></td><td>Whether the header toggles the hunk area; pass a config object for controlled state or <code>false</code> to disable.</td></tr>
<tr><td><code>endContent</code></td><td><code>VNodeChild</code></td><td>—</td><td>Content at the end of the header (also supported via <code>#endContent</code> slot).</td></tr>
<tr><td><code>renderLineAnnotation</code></td><td><code>(ref: CodeDiffLineRef) =&gt; VNodeChild</code></td><td>—</td><td>Annotation row below a line (also supported via <code>#renderLineAnnotation</code> scoped slot).</td></tr>
<tr><td><code>onLineNumberClick</code></td><td><code>(ref: CodeDiffLineRef, event: MouseEvent) =&gt; void</code></td><td>—</td><td>Callback when an anchor line-number button is clicked (also emits <code>lineNumberClick</code>).</td></tr>
<tr><td><code>maxHeight</code></td><td><code>number | string</code></td><td>—</td><td>Maximum height of the hunk area before scrolling vertically.</td></tr>
<tr><td><code>syntaxTheme</code></td><td><code>SyntaxThemeDefinition</code></td><td>—</td><td>Per-instance syntax theme.</td></tr>
</tbody></table>
</div>

## CodeDiff slots

- `endContent`: content at the end of the header, such as a "Viewed" checkbox.
- `renderLineAnnotation`: scoped slot rendering a full-width annotation row below a line, receiving `CodeDiffLineRef` (`{ side, lineNumber, kind, text }`).

## CodeDiff events

- `lineNumberClick`: emitted when an anchor line-number button is clicked, with `(ref: CodeDiffLineRef, event: MouseEvent)`.

## Utilities

- `splitUnifiedDiff(text: string): UnifiedDiffFile[]`: splits a multi-file unified diff into entries containing `patch`, `path?`, `oldPath?`, `change` (`'modified' | 'added' | 'deleted' | 'renamed' | 'binary'`), `added`, and `removed`.

## Theme targets

- `.astryx-code-diff` (`visualProps`: `viewMode`)
- `.astryx-code-diff-header`
- `.astryx-code-diff-path`
