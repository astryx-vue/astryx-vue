import { describe, expect, it } from 'vitest'
import {
  diffDocs,
  indexTestFile,
  namesInEntry,
  parseChangelog,
  testTitlesFromDiff,
} from '../.agents/skills/upstream-sync/scripts/component-brief.mjs'

const CHANGELOG = `# @xds/core

# 0.7.18

#### Fixes

- Newer than the range.

# 0.7.17

#### New Features

- Table gains a prop.
  A second line of the same entry.
  - A nested point of the same entry.

#### Fixes

- Selector fix.
- useTableSortable fix.

#### Contributors

- someone

# 0.7.16

#### Fixes

- Older than the range.
`

describe('parseChangelog', () => {
  it('keeps only versions after the start tag up to the end tag', () => {
    const versions = new Set(parseChangelog(CHANGELOG, 'v0.7.16', 'v0.7.17').map(entry => entry.version))
    expect([...versions]).toEqual(['0.7.17'])
  })

  it('numbers entries from 1 across sections and folds indented lines into their entry', () => {
    const entries = parseChangelog(CHANGELOG, 'v0.7.16', 'v0.7.17')
    expect(entries.map(entry => [entry.ordinal, entry.section])).toEqual([
      [1, 'New Features'],
      [2, 'Fixes'],
      [3, 'Fixes'],
      [4, 'Contributors'],
    ])
    expect(entries[0]!.text).toBe('Table gains a prop.\n  A second line of the same entry.\n  - A nested point of the same entry.')
  })

  it('spans several versions when the range does', () => {
    const versions = parseChangelog(CHANGELOG, 'v0.7.15', 'v0.7.18').map(entry => entry.version)
    expect(new Set(versions)).toEqual(new Set(['0.7.18', '0.7.17', '0.7.16']))
  })
})

describe('namesInEntry', () => {
  it('matches whole names only, ordered by where they first appear', () => {
    expect(namesInEntry('useTableSortable sorts a Table', ['Table', 'useTableSortable'])).toEqual(['useTableSortable', 'Table'])
    expect(namesInEntry('the table-row target and TableRow', ['Table'])).toEqual([])
  })
})

describe('diffDocs', () => {
  it('reports added, changed and removed props and theme parts', () => {
    const before = {
      props: [{ name: 'a', type: 'boolean', default: 'false' }, { name: 'gone', type: 'string' }],
      theming: { targets: [{ className: 'astryx-row' }], vars: [] },
    }
    const after = {
      props: [{ name: 'a', type: 'boolean', default: 'true' }, { name: 'added', type: 'ReactNode', required: true }],
      theming: { targets: [{ className: 'astryx-row', states: ['selected'] }], vars: [{ name: '--x', default: 'unset' }] },
    }
    const diff = diffDocs(before, after)
    expect(diff.props.map(row => [row.change, row.name])).toEqual([['改动', 'a'], ['新增', 'added'], ['删除', 'gone']])
    expect(diff.targets).toEqual([{ change: '改动', name: 'astryx-row', was: 'states 无；visualProps 无', now: 'states selected；visualProps 无' }])
    expect(diff.vars.map(row => [row.change, row.name])).toEqual([['新增', '--x']])
  })

  it('treats a doc file that does not exist on one side as empty', () => {
    expect(diffDocs(undefined, { props: [{ name: 'a', type: 'string' }] }).props).toHaveLength(1)
  })
})

describe('testTitlesFromDiff', () => {
  const diff = `diff --git a/src/Table/Table.test.tsx b/src/Table/Table.test.tsx
--- a/src/Table/Table.test.tsx
+++ b/src/Table/Table.test.tsx
@@ -1,2 +1,3 @@
-  it('keeps its title', () => {
+  it('keeps its title', async () => {
+  it.each(cases)('adds a title', () => {
-  test("drops a title", () => {
diff --git a/src/Table/Gone.test.tsx b/src/Table/Gone.test.tsx
--- a/src/Table/Gone.test.tsx
+++ /dev/null
@@ -1 +0,0 @@
-  it('was deleted with its file', () => {
diff --git a/src/Table/Table.tsx b/src/Table/Table.tsx
--- a/src/Table/Table.tsx
+++ b/src/Table/Table.tsx
@@ -1 +1 @@
+  it('is not in a test file', () => {
`

  it('lists real additions and removals per test file and skips source files', () => {
    expect(testTitlesFromDiff(diff)).toEqual([
      { path: 'src/Table/Table.test.tsx', added: ['adds a title'], removed: ['drops a title'] },
      { path: 'src/Table/Gone.test.tsx', added: [], removed: ['was deleted with its file'] },
    ])
  })
})

describe('indexTestFile', () => {
  it('gives each test its line and enclosing describe blocks', () => {
    const source = `describe('table', () => {
  describe('sorting', () => {
    it('sorts', () => {})
  })
  it('renders', () => {})
})
it('stands alone', () => {})
`
    expect(indexTestFile(source)).toEqual([
      { line: 3, describe: 'table › sorting', title: 'sorts' },
      { line: 5, describe: 'table', title: 'renders' },
      { line: 7, describe: '', title: 'stands alone' },
    ])
  })
})
