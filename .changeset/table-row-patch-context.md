---
'@astryx-vue/core': minor
'@astryx-vue/cli': patch
---

Table 插件的 `rowPatch` 多了第四个参数 `context`：带着这一行的键 `key`，以及行结构 `kind`（平铺数据是 `product`，分组、树这类插件改了行结构时是 `unknown`），新导出类型 `TableRowContext`。
