// @vitest-environment node
/**
 * @file useAnimatedLayout.server.test.ts
 * @input useAnimatedLayout.ts, the layout motion module, and the components
 *   that take its handle, with no DOM
 * @output Importing them touches no DOM global (the file itself loads them
 *   in a node environment), and a page that passes a handle renders on the
 *   server exactly as one without it
 * @position Unit test beside useAnimatedLayout.ts: the server side of layout
 *   motion
 */

import { describe, expect, it } from 'vitest'
import { defineComponent, h, ref } from 'vue'
import { renderToString } from 'vue/server-renderer'
// 组件在收集阶段加载：第一次编译这几棵组件树的耗时不计进单个用例的超时。
import Collapsible from '../Collapsible/Collapsible.vue'
import { useTableRowExpansion } from '../Table/plugins/rowExpansion.js'
import Table from '../Table/Table.vue'
import TreeList from '../TreeList/TreeList.vue'
import { useAnimatedLayout } from './useAnimatedLayout.js'

describe('layout motion on the server', () => {
  it('the composable and the module import with no window or document', async () => {
    expect(typeof document).toBe('undefined')
    expect(Object.keys(await import('./useAnimatedLayout.js'))).toEqual(['useAnimatedLayout'])
    await expect(import('../motion/layout/index.js')).resolves.toBeDefined()
  })

  it('renders adopters with a handle the same as without one', async () => {
    const rows = [{ id: '1', name: 'Alice' }, { id: '2', name: 'Bob' }]
    const items = [{ id: 'a', label: 'A', isExpanded: true, children: [{ id: 'b', label: 'B' }] }]
    const page = (withHandle: boolean) => defineComponent({
      setup() {
        const container = ref<HTMLElement | null>(null)
        const handle = useAnimatedLayout({ containerRef: container })
        const animatedLayout = withHandle ? handle : undefined
        const expansion = useTableRowExpansion<Record<string, unknown>>({
          expandedKeys: new Set(['1']),
          onToggle: () => {},
          getRowKey: row => String(row.id),
          renderExpanded: row => `Detail ${String(row.name)}`,
          animatedLayout,
        })
        return () => h('div', { ref: container }, [
          h(Collapsible, { trigger: 'Details', animatedLayout }, () => 'Body'),
          h(TreeList, { items, label: 'Files', animatedLayout }),
          h(Table, { data: rows, columns: [{ key: 'name', header: 'Name' }], idKey: 'id', plugins: { expansion } }),
        ])
      },
    })

    const withHandle = await renderToString(h(page(true)))
    const withoutHandle = await renderToString(h(page(false)))
    expect(withHandle).toContain('Body')
    expect(withHandle).toContain('Detail Alice')
    expect(withHandle).toBe(withoutHandle)
  })
})
