// Copyright (c) Meta Platforms, Inc. and affiliates.

import { TableCellHeaderStates } from '@lexical/table'
import { describe, expect, it } from 'vitest'
import {
  editorStateJSONToMarkdown,
  markdownToEditorStateJSON,
} from './markdownSerializers.js'

interface SerializedNode {
  type: string
  children?: Array<SerializedNode>
  text?: string
  format?: string | number
  headerState?: number
}

function roundTrip(markdown: string): string {
  return editorStateJSONToMarkdown(markdownToEditorStateJSON(markdown))
}

function topLevel(markdown: string): Array<SerializedNode> {
  const state = JSON.parse(markdownToEditorStateJSON(markdown)) as {
    root: SerializedNode
  }
  return state.root.children ?? []
}

function onlyTable(markdown: string): SerializedNode {
  const tables = topLevel(markdown).filter(node => node.type === 'table')
  expect(tables).toHaveLength(1)
  return tables[0]
}

function rows(table: SerializedNode): Array<Array<SerializedNode>> {
  return (table.children ?? []).map(row => row.children ?? [])
}

function textOf(node: SerializedNode): string {
  if (node.text != null) {
    return node.text
  }
  return (node.children ?? []).map(textOf).join('')
}

describe('gFM tables', () => {
  it('imports a pipe table with a header row', () => {
    const table = onlyTable(
      '| Name | Role |\n| --- | --- |\n| Ada | Engineer |',
    )
    const [header, body] = rows(table)
    expect(header.map(textOf)).toEqual(['Name', 'Role'])
    expect(body.map(textOf)).toEqual(['Ada', 'Engineer'])
    expect(header.map(cell => cell.headerState)).toEqual([
      TableCellHeaderStates.ROW,
      TableCellHeaderStates.ROW,
    ])
    expect(body.map(cell => cell.headerState)).toEqual([
      TableCellHeaderStates.NO_STATUS,
      TableCellHeaderStates.NO_STATUS,
    ])
  })

  it('exports the canonical form unchanged', () => {
    const source = '| Name | Role |\n| --- | --- |\n| Ada | Engineer |'
    expect(roundTrip(source)).toBe(source)
  })

  it('keeps each column alignment', () => {
    const source
      = '| Left | Center | Right | None |\n| :--- | :---: | ---: | --- |\n| a | b | c | d |'
    const [header, body] = rows(onlyTable(source))
    expect(header.map(cell => cell.format)).toEqual([
      'start',
      'center',
      'end',
      '',
    ])
    expect(body.map(cell => cell.format)).toEqual([
      'start',
      'center',
      'end',
      '',
    ])
    expect(roundTrip(source)).toBe(source)
  })

  it('keeps escaped pipes inside cells, including inline code', () => {
    const source = '| a \\| b | c |\n| --- | --- |\n| `x \\| y` | d |'
    const [header, body] = rows(onlyTable(source))
    expect(textOf(header[0])).toBe('a | b')
    expect(textOf(body[0])).toBe('x | y')
    expect(roundTrip(source)).toBe(source)
  })

  it('keeps inline formatting and links inside cells', () => {
    const source
      = '| **Bold** | [Link](https://example.com) |\n| --- | --- |\n| `code` | *em* |'
    expect(roundTrip(source)).toBe(source)
  })

  it('recognizes a table without outer pipes, as core Markdown does', () => {
    const source = 'Name | Role\n--- | ---\nAda | Engineer'
    expect(rows(onlyTable(source)).map(row => row.map(textOf))).toEqual([
      ['Name', 'Role'],
      ['Ada', 'Engineer'],
    ])
    // Imported tables come back exactly as written (spec:AST-062).
    expect(roundTrip(source)).toBe(source)
  })

  it('leaves a line with pipes but no delimiter row as text', () => {
    const nodes = topLevel('a | b\n\nNext paragraph')
    expect(nodes.map(node => node.type)).toEqual(['paragraph', 'paragraph'])
    expect(textOf(nodes[0])).toBe('a | b')
  })

  it('pads short rows so every row has every column and no cell is dropped', () => {
    const table = onlyTable(
      '| A | B | C |\n| --- | --- | --- |\n| 1 |\n| 1 | 2 | 3 | 4 |',
    )
    expect(rows(table).map(row => row.map(textOf))).toEqual([
      ['A', 'B', 'C', ''],
      ['1', '', '', ''],
      ['1', '2', '3', '4'],
    ])
  })

  it('ends a table at a blank line or at a line without a pipe', () => {
    expect(
      topLevel('| A |\n| --- |\n| 1 |\n\nAfter').map(node => node.type),
    ).toEqual(['table', 'paragraph'])
    const nodes = topLevel('| A |\n| --- |\n| 1 |\nAfter')
    expect(nodes.map(node => node.type)).toEqual(['table', 'paragraph'])
    expect(rows(nodes[0])).toHaveLength(2)
  })

  it('keeps the blocks around a table', () => {
    const source = '# Title\n\n| A | B |\n| --- | --- |\n| 1 | 2 |\n\nAfter'
    expect(topLevel(source).map(node => node.type)).toEqual([
      'heading',
      'table',
      'paragraph',
    ])
    expect(roundTrip(source)).toBe(source)
  })

  it('exports merged cells at their origin with empty covered slots and header alignment only at origin', () => {
    const mergedState = JSON.stringify({
      root: {
        type: 'root',
        version: 1,
        direction: null,
        format: '',
        indent: 0,
        children: [{
          type: 'table',
          version: 1,
          direction: null,
          format: '',
          indent: 0,
          children: [
            {
              type: 'tablerow',
              version: 1,
              direction: null,
              format: '',
              indent: 0,
              children: [
                {
                  type: 'tablecell',
                  version: 1,
                  direction: null,
                  format: 'center',
                  indent: 0,
                  headerState: TableCellHeaderStates.ROW,
                  colSpan: 2,
                  rowSpan: 1,
                  children: [{ type: 'paragraph', version: 1, direction: null, format: '', indent: 0, children: [{ type: 'text', version: 1, text: 'Span', format: 0, detail: 0, mode: 'normal', style: '' }] }],
                },
                {
                  type: 'tablecell',
                  version: 1,
                  direction: null,
                  format: 'end',
                  indent: 0,
                  headerState: TableCellHeaderStates.ROW,
                  colSpan: 1,
                  rowSpan: 1,
                  children: [{ type: 'paragraph', version: 1, direction: null, format: '', indent: 0, children: [{ type: 'text', version: 1, text: 'End', format: 0, detail: 0, mode: 'normal', style: '' }] }],
                },
              ],
            },
            {
              type: 'tablerow',
              version: 1,
              direction: null,
              format: '',
              indent: 0,
              children: [
                {
                  type: 'tablecell',
                  version: 1,
                  direction: null,
                  format: '',
                  indent: 0,
                  headerState: TableCellHeaderStates.NO_STATUS,
                  colSpan: 1,
                  rowSpan: 2,
                  children: [{ type: 'paragraph', version: 1, direction: null, format: '', indent: 0, children: [{ type: 'text', version: 1, text: 'Tall', format: 0, detail: 0, mode: 'normal', style: '' }] }],
                },
                {
                  type: 'tablecell',
                  version: 1,
                  direction: null,
                  format: '',
                  indent: 0,
                  headerState: TableCellHeaderStates.NO_STATUS,
                  colSpan: 1,
                  rowSpan: 1,
                  children: [{ type: 'paragraph', version: 1, direction: null, format: '', indent: 0, children: [{ type: 'text', version: 1, text: 'B1', format: 0, detail: 0, mode: 'normal', style: '' }] }],
                },
                {
                  type: 'tablecell',
                  version: 1,
                  direction: null,
                  format: '',
                  indent: 0,
                  headerState: TableCellHeaderStates.NO_STATUS,
                  colSpan: 1,
                  rowSpan: 1,
                  children: [{ type: 'paragraph', version: 1, direction: null, format: '', indent: 0, children: [{ type: 'text', version: 1, text: 'C1', format: 0, detail: 0, mode: 'normal', style: '' }] }],
                },
              ],
            },
            {
              type: 'tablerow',
              version: 1,
              direction: null,
              format: '',
              indent: 0,
              children: [
                {
                  type: 'tablecell',
                  version: 1,
                  direction: null,
                  format: '',
                  indent: 0,
                  headerState: TableCellHeaderStates.NO_STATUS,
                  colSpan: 1,
                  rowSpan: 1,
                  children: [{ type: 'paragraph', version: 1, direction: null, format: '', indent: 0, children: [{ type: 'text', version: 1, text: 'B2', format: 0, detail: 0, mode: 'normal', style: '' }] }],
                },
                {
                  type: 'tablecell',
                  version: 1,
                  direction: null,
                  format: '',
                  indent: 0,
                  headerState: TableCellHeaderStates.NO_STATUS,
                  colSpan: 1,
                  rowSpan: 1,
                  children: [{ type: 'paragraph', version: 1, direction: null, format: '', indent: 0, children: [{ type: 'text', version: 1, text: 'C2', format: 0, detail: 0, mode: 'normal', style: '' }] }],
                },
              ],
            },
          ],
        }],
      },
    })
    expect(editorStateJSONToMarkdown(mergedState)).toBe(
      [
        '| Span |  | End |',
        '| :---: | --- | ---: |',
        '| Tall | B1 | C1 |',
        '|  | B2 | C2 |',
      ].join('\n'),
    )
  })

  it('clamps huge colSpan values to MAX_SPAN (1000)', () => {
    const hugeSpanState = JSON.stringify({
      root: {
        type: 'root',
        version: 1,
        direction: null,
        format: '',
        indent: 0,
        children: [{
          type: 'table',
          version: 1,
          direction: null,
          format: '',
          indent: 0,
          children: [{
            type: 'tablerow',
            version: 1,
            direction: null,
            format: '',
            indent: 0,
            children: [
              {
                type: 'tablecell',
                version: 1,
                direction: null,
                format: '',
                indent: 0,
                headerState: TableCellHeaderStates.ROW,
                colSpan: 1_000_000,
                rowSpan: 1,
                children: [{ type: 'paragraph', version: 1, direction: null, format: '', indent: 0, children: [{ type: 'text', version: 1, text: 'Wide', format: 0, detail: 0, mode: 'normal', style: '' }] }],
              },
              {
                type: 'tablecell',
                version: 1,
                direction: null,
                format: '',
                indent: 0,
                headerState: TableCellHeaderStates.ROW,
                colSpan: 1,
                rowSpan: 1,
                children: [{ type: 'paragraph', version: 1, direction: null, format: '', indent: 0, children: [{ type: 'text', version: 1, text: 'Last', format: 0, detail: 0, mode: 'normal', style: '' }] }],
              },
            ],
          }],
        }],
      },
    })
    const exported = editorStateJSONToMarkdown(hugeSpanState)
    const [header] = exported.split('\n')
    const cells = header!.slice(2, -2).split(' | ')
    expect(cells).toHaveLength(1001)
    expect(cells[0]).toBe('Wide')
    expect(cells[cells.length - 1]).toBe('Last')
  })
})
