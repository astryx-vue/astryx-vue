// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file markdownExtensionExport.ts
 * @input Uses lexical, @lexical/markdown's Transformer type, and
 *   RichTextExtensionNode.
 * @output Exports the transformers that write every plugin node back as its
 *   exact source, the text view Lexical's exporter reads an inline node
 *   through, and withExtensionExport, which puts that export first.
 * @position Implements spec:AST-064 FR10 for RichText's Markdown export.
 *   Server-safe: imports no DOM or client module.
 */

import type { Transformer } from '@lexical/markdown'
import type { ElementNode, LexicalNode } from 'lexical'
import { TextNode } from 'lexical'
import {
  $isRichTextExtensionNode,
  RichTextExtensionNode,
} from './markdownExtensionNode.js'

// eslint-disable-next-line regexp/no-empty-lookarounds-assertion -- 永不匹配，表示只导出不导入。
const NEVER = /(?!)/

/**
 * Exports every plugin node as its exact source (spec:AST-064 FR10). Always
 * part of RichText's export, whatever transformers the caller passes, so no
 * transformer set can drop a plugin node's source.
 */
export const EXTENSION_EXPORT_TRANSFORMERS: ReadonlyArray<Transformer> = [
  {
    dependencies: [RichTextExtensionNode],
    export: (node: LexicalNode) =>
      $isRichTextExtensionNode(node) && !node.isInline()
        ? node.getSource()
        : null,
    regExp: NEVER,
    replace: () => false,
    type: 'element',
  },
  {
    dependencies: [RichTextExtensionNode],
    export: (node: LexicalNode) =>
      $isRichTextExtensionNode(node) && node.isInline()
        ? node.getSource()
        : null,
    importRegExp: NEVER,
    regExp: NEVER,
    replace: () => {},
    type: 'text-match',
  },
]

/**
 * A text view of an inline plugin node for Lexical's exporter: it reads as
 * text holding `placeholder`, with the node's formats, so emphasis, strong, or
 * strikethrough around the node wraps it instead of closing before it. The
 * caller writes the node's source in place of the placeholder.
 */
export function extensionTextView(
  node: RichTextExtensionNode,
  placeholder: string,
): TextNode {
  const view = Object.create(TextNode.prototype) as TextNode
  // Reads of the view's format go to the node itself through its key.
  Object.assign(view, { __key: node.getKey() })
  view.getTextContent = () => placeholder
  view.getParent = <T extends ElementNode>() => node.getParent<T>()
  return view
}

const withExport = new WeakMap<
  ReadonlyArray<Transformer>,
  Array<Transformer>
>()

/**
 * `transformers` with the plugin node export first, the same array for the
 * same transformers so callers that cache by transformer list keep hitting.
 */
export function withExtensionExport(
  transformers: ReadonlyArray<Transformer>,
): Array<Transformer> {
  let combined = withExport.get(transformers)
  if (combined == null) {
    combined = [...EXTENSION_EXPORT_TRANSFORMERS, ...transformers]
    withExport.set(transformers, combined)
  }
  return combined
}
