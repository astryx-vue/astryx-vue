---
'@astryx-vue/core': patch
---

根入口不再导出只给 lab 用的重排内部名字：`unstable_ListReorderScope`、`unstable_useListReorderScope`、`unstable_adaptReorderable`、`unstable_reorderableOptions`、`unstable_isReorderHandle` 和类型 `unstable_ListReorderContextValue`。lab 已经不用它们（ListInput 搬进了 core），这几个名字本来就不写进文档、不在兼容承诺里。core 里的 ListInput 和 TransferList 照旧直接用背后的实现。
