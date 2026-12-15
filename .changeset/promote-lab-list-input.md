---
'@astryx-vue/core': minor
'@astryx-vue/lab': minor
'@astryx-vue/cli': patch
---

`ListInput` 升入 `@astryx-vue/core`，`@astryx-vue/lab` 不再导出它和它的类型，改从 core 引入：

- 新增 `animatedLayout`：传入 `useAnimatedLayout({ containerRef })` 的句柄后，添加和删除走和 `List` 一样的布局动效（新记录入场，删掉的记录原地收起，后面的内容滑到新位置）；不传时列表立即变化。动效不推迟 `change`、焦点移动和播报。
- 新增 `containerClass`/`containerStyle`（Field 外框）和 `controlClass`/`controlStyle`（放记录的 `role="group"` 元素）样式入口；根上写的 `class`、`style` 仍落在 Field 外框。
- 不兼容变化：去掉已弃用的 `isReorderable` 和随它出现的 `type: 'reorder'` 改动，重排请传 `reorderable`，挪动只交给它的 `onReorder`；列的 `width` 改用 Table 的 `proportional()`、`pixel()` 返回的 `ColumnWidth`，不再导出 `ListInputColumnWidth`；`lab.css` 不再包含 ListInput 的样式，它随 core 的 `styles.css` 提供。
