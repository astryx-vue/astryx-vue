---
layout: component-docs
title: useTableSortable
outline: false
footer: false
---

配置对象是 `MaybeRefOrGetter`：传一个 getter 或 ref，插件才会跟着当前排序状态走。

## 参数

<div class="component-api-table" role="region" aria-label="useTableSortable 参数" tabindex="0">
  <table>
    <thead>
      <tr><th>参数</th><th>类型</th><th>默认值</th><th>说明</th></tr>
    </thead>
    <tbody>
      <tr>
        <td><code>sort</code></td>
        <td><code>TableSortState&lt;TSortKey&gt;</code></td>
        <td>—</td>
        <td>当前排序状态：一个有序数组，每项是 <code>{ sortKey, direction }</code>。第一项是主排序，后面的是次级排序。空数组表示不排序。方向写全词：<code>'ascending'</code> / <code>'descending'</code>，不是 <code>'asc'</code> / <code>'desc'</code>。</td>
      </tr>
      <tr>
        <td><code>onSortChange</code></td>
        <td><code>(sort: TableSortState&lt;TSortKey&gt;) =&gt; void</code></td>
        <td>—</td>
        <td>用户点表头改变排序时调用，参数是下一个排序状态。</td>
      </tr>
      <tr>
        <td><code>allowUnsortedState</code></td>
        <td><code>boolean</code></td>
        <td><code>true</code></td>
        <td>是否允许转回不排序。为 true 时依次是升序、降序、不排序；为 false 时是升序、降序、升序。</td>
      </tr>
      <tr>
        <td><code>isMultiSortEnabled</code></td>
        <td><code>boolean</code></td>
        <td><code>false</code></td>
        <td>允许按住 Shift 再点来加多列排序。普通点击仍然整体替换排序状态。</td>
      </tr>
    </tbody>
  </table>
</div>

## 返回值

<div class="component-api-table" role="region" aria-label="useTableSortable 返回值" tabindex="0">
  <table>
    <thead>
      <tr><th>字段</th><th>类型</th><th>说明</th></tr>
    </thead>
    <tbody>
      <tr>
        <td><code>sortFor</code></td>
        <td><code>(column: TableColumn&lt;T&gt;) =&gt; TableSortContribution | null</code></td>
        <td>给出某个表头该用的排序信息；这一列不能排序时返回 <code>null</code>。列上写了 <code>sortable: true</code> 或 <code>sortable: { sortKey }</code> 才算能排序。</td>
      </tr>
      <tr>
        <td><code>sortFor().direction</code></td>
        <td><code>'ascending' | 'descending' | null</code></td>
        <td>这一列当前的方向，没有排序时是 <code>null</code>。</td>
      </tr>
      <tr>
        <td><code>sortFor().rank</code></td>
        <td><code>number | null</code></td>
        <td>多列排序时它排第几（从 1 计），显示在箭头旁边。只排了一列时是 <code>null</code>。</td>
      </tr>
      <tr>
        <td><code>sortFor().description</code></td>
        <td><code>string | null</code></td>
        <td>多列排序时这一列排第几的本地化说明，例如「排序优先级 2/3」；其余时候是 <code>null</code>。排序按钮由列标签命名，方向由表头的 <code>aria-sort</code> 表达。</td>
      </tr>
      <tr>
        <td><code>sortFor().nextAction</code></td>
        <td><code>string | undefined</code></td>
        <td>下一次按排序按钮会做什么的本地化说明：「升序排序」「降序排序」或「清除排序」。它排在排序按钮描述的最前面，后面才是多列排序的优先级。</td>
      </tr>
      <tr>
        <td><code>sortFor().onClick</code></td>
        <td><code>(event: MouseEvent) =&gt; void</code></td>
        <td>点击处理函数，按排序按钮、点列标签，或在触屏上点表头格的其他空白处时调用。普通点击整体替换排序状态；按住 Shift 点击会加上、改向或去掉这一列，已在排序里的列留在原位。Shift 从事件上读。</td>
      </tr>
    </tbody>
  </table>
</div>

## useTableSortableState

托住排序状态并返回排好的行。把 `sortConfig` 交给 `useTableSortable`，把 `sortedData` 交给表格。`data`、`columns`、`defaultSort` 可以是值、ref 或 getter。

<div class="component-api-table" role="region" aria-label="useTableSortableState 参数" tabindex="0">
  <table>
    <thead>
      <tr><th>参数</th><th>类型</th><th>默认值</th><th>说明</th></tr>
    </thead>
    <tbody>
      <tr><td><code>data</code></td><td><code>MaybeRefOrGetter&lt;readonly T[]&gt;</code></td><td>—</td><td>要排序的行。</td></tr>
      <tr><td><code>columns</code></td><td><code>MaybeRefOrGetter&lt;readonly TableColumn&lt;T&gt;[]&gt;</code></td><td>—</td><td>表格的列。<code>sortable</code> 里带了 <code>compare</code> 的列，按那个比较函数排它的键。</td></tr>
      <tr><td><code>defaultSort</code></td><td><code>MaybeRefOrGetter&lt;TableSortState&gt;</code></td><td><code>[]</code></td><td>首次渲染时的排序，按多列排序的先后：第一项是主排序。</td></tr>
    </tbody>
  </table>
</div>

<div class="component-api-table" role="region" aria-label="useTableSortableState 返回值" tabindex="0">
  <table>
    <thead>
      <tr><th>字段</th><th>类型</th><th>说明</th></tr>
    </thead>
    <tbody>
      <tr><td><code>sortedData</code></td><td><code>ComputedRef&lt;T[]&gt;</code></td><td>排好序的 <code>data</code> 副本。只有数据、排序或语言变了才重新排。</td></tr>
      <tr><td><code>sort</code></td><td><code>Ref&lt;TableSortState&gt;</code></td><td>当前的排序。在代码里改它就能排序。</td></tr>
      <tr><td><code>sortConfig</code></td><td><code>UseTableSortableConfig</code></td><td>交给 <code>useTableSortable</code>。</td></tr>
    </tbody>
  </table>
</div>

比较函数（`sortable: { compare }`）按升序写，降序时钩子自己反过来。没有比较函数的键：数字按大小比，其余按当前语言、开了数字排序的 collator 当文字比。`Date` 按时间先后排。`null`、`undefined`、`NaN` 和 Invalid Date 是缺失值：升序排最后，降序排最前。数组和普通对象没有可排序的文字，彼此算相等，升序时排在文字前面，所以 `tags` 这种键要给比较函数。状态等级这类顺序也要：

```ts
const statusRank = { blocked: 0, active: 1, done: 2 }
const columns: TableColumn<Task>[] = [
  { key: 'title', header: 'Title' },
  { key: 'status', header: 'Status', sortable: { compare: (a, b) => statusRank[a.status] - statusRank[b.status] } },
  { key: 'tags', header: 'Tags', sortable: { compare: (a, b) => a.tags.join(', ').localeCompare(b.tags.join(', ')) }, renderCell: task => task.tags.join(', ') },
]
const { sortedData, sortConfig } = useTableSortableState<Task>({
  data: tasks,
  columns,
  defaultSort: [{ sortKey: 'status', direction: 'ascending' }, { sortKey: 'title', direction: 'ascending' }],
})
const sortPlugin = useTableSortable<Task>(() => ({ ...sortConfig, isMultiSortEnabled: true }))
```

开了 `isMultiSortEnabled` 后，Shift 加点击把一列加进排序，每个已排序的表头显示它排第几。
