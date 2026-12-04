---
'@astryx-vue/lab': minor
---

新增三个给 Table 配的数据源：`useTableServerPagination` 按服务端的编号分页加载并画出分页控件和加载状态；`useTableRowExpansionDataSource` 在行详情面板打开时加载内容；`useTableTreeDataSource` 在树形行展开时加载子行。三者都带加载中和失败重试的状态，并为读屏播报（上游 #14000 #14002 #14003 #14127）。
