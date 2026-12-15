---
'@astryx-vue/core': minor
'@astryx-vue/cli': patch
---

TabList 新增 `edge`，可选 `padded`（默认）、`outset`、`outsetStart`、`outsetEnd`、`bleed`。`outset` 让首尾标签的文字落在外层 Card、Section、Dialog 等容器的内容线上，和上面的标题、下面的内容对齐，标签的悬停、按压和焦点底色伸进容器内边距；同一行还有别的内容时用只挪一边的 `outsetStart` 或 `outsetEnd`；`bleed` 就是原来的 `isFullBleed`。`isFullBleed` 和 `edgeCompensation` 已弃用但仍然可用，和 `edge` 同时写时以 `edge` 为准，开发环境会提示一次。主题给 `tab` 或 `tab-menu` 设 `paddingInline`、`paddingInlineStart` 或 `paddingInlineEnd` 时，选中下划线跟文字同宽，`tab` 基础块里的内边距也决定 `edge` 把边上的标签挪多远；想要别的下划线缩进，在 `tab-indicator` 上写 `insetInline`。
