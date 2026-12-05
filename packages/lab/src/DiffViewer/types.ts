/**
 * @file types.ts
 * @input diffTypes.ts and the shared syntax-theme type
 * @output DiffViewerProps, DiffViewerEmits, DiffViewerSlots, DiffViewerViewMode,
 *   DiffViewerInlineHighlight
 * @position Lab component contract; re-exported by index.ts and the lab root
 */

import type { CodeLanguage, SyntaxThemeDefinition } from '@astryx-vue/core'
import type { VNodeChild } from 'vue'
import type { DiffViewerFile, DiffViewerLineRef } from './diffTypes.js'

/** How hunks are laid out: one column, or old and new side by side. */
export type DiffViewerViewMode = 'unified' | 'split'

/**
 * How finely to highlight what changed inside a removed line and the added
 * line that replaced it: by `word`, by `char`acter, or `none`.
 */
export type DiffViewerInlineHighlight = 'word' | 'char' | 'none'

/** 行内变化标记：经典加减号、实线/虚线条，或不显示可见标记。 */
export type DiffViewerChangeIndicator = 'classic' | 'bars' | 'none'

export interface DiffViewerProps {
  /**
   * The file to render. Build one with `parseUnifiedDiff(patch)` (one per file
   * in the patch) or `createDiffFile({oldValue, newValue})`.
   */
  file: DiffViewerFile
  /**
   * `unified` shows one column with removed lines above their replacements;
   * `split` shows the old file on the left and the new file on the right,
   * pairing each removed line with the added line that replaced it.
   * @default 'unified'
   */
  viewMode?: DiffViewerViewMode
  /**
   * Syntax-highlighting language: a built-in identifier such as `'rust'`, or
   * a language value — a module imported on its own, such as `graphql` from
   * `@astryx-vue/core/Code/languages/graphql`, or one made with
   * `createCodeLanguage`. Defaults to one inferred from the file's name or
   * extension among the built-ins and `codeLanguages`; an unmatched file
   * renders as plain text.
   */
  language?: string | CodeLanguage
  /**
   * Language values the file's name or extension may infer, such as
   * `[graphql, dockerfile]`; a later entry wins. Pass the same list to every
   * DiffViewer on a review page.
   */
  codeLanguages?: ReadonlyArray<CodeLanguage>
  /**
   * Show the old and new line-number gutters.
   * @default true
   */
  hasLineNumbers?: boolean
  /**
   * Wrap long lines instead of scrolling them horizontally.
   * @default false
   */
  isWrapped?: boolean
  /**
   * Highlight the changed words (or characters) inside each removed line and
   * the added line that replaced it. Lines that share nothing but whitespace
   * get no inline highlight; the row tint already marks them.
   * @default 'word'
   */
  inlineHighlight?: DiffViewerInlineHighlight
  /**
   * How changed lines are marked beside the code: classic +/− glyphs, a solid
   * bar for additions and a dashed bar for removals, or no visible marker.
   * Screen readers keep the Added/Removed label in every mode.
   * @default 'classic'
   */
  changeIndicator?: DiffViewerChangeIndicator
  /**
   * Tint added and removed rows. When false, line numbers, the indicator and
   * inline highlights still carry the change.
   * @default true
   */
  hasChangeBackground?: boolean
  /**
   * Whether the file header is a disclosure that hides and shows the hunks.
   * Needs a file path to name the control. `false` keeps the hunks showing
   * and the path as plain text. Configured like Banner and Collapsible:
   * `defaultIsOpen` sets the uncontrolled start, `v-model:isOpen` controls it.
   * @default true
   */
  collapsible?: boolean
  /** Controlled open state of the file disclosure, bound with `v-model:isOpen`. */
  isOpen?: boolean
  /**
   * Open state the disclosure starts in while `isOpen` stays unbound.
   * @default true
   */
  defaultIsOpen?: boolean
  /** Maximum height of the hunk area before it scrolls. */
  maxHeight?: number | string
  /**
   * Per-instance syntax theme. Without it the nearest `SyntaxTheme` or the
   * theme's syntax colors apply.
   */
  syntaxTheme?: SyntaxThemeDefinition
  /** Accessible name for the scrollable hunk area. @default 'Diff' */
  label?: string
  /**
   * Render content in a full-width row under a line, e.g. review comments.
   * Return `null` for lines with nothing to show. In split view the row sits
   * under the line's own side.
   */
  renderLineAnnotation?: (ref: DiffViewerLineRef) => VNodeChild
}

export interface DiffViewerEmits {
  /**
   * The header disclosure was toggled; carries the open state it asks for.
   * Uncontrolled it reports the change, controlled it requests it.
   */
  'openChange': [isOpen: boolean]
  /** v-model:isOpen support. */
  'update:isOpen': [isOpen: boolean]
  /**
   * A line number was clicked. Only the number on the line's anchor side is a
   * button, so a context line reports its new side.
   */
  'lineNumberClick': [ref: DiffViewerLineRef, event: MouseEvent]
}

export interface DiffViewerSlots {
  /** Content at the end of the file header, e.g. a "Viewed" checkbox. */
  headerEnd?: () => VNodeChild
}
