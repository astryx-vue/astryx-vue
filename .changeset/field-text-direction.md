---
'@astryx-vue/core': patch
---

右到左页面上，字段的标签、描述和状态文字里没有右到左字母时保持写下的顺序（`Prefix https://`、`+3` 不再显示成 `//:Prefix https`、`3+`），文字放进一个 `dir="ltr"` 的内层 span，对齐和标记仍跟页面；隐藏的标签原样输出；Selector、MultiSelector 状态图标的提示文字同样保持写下的顺序。
