---
'@astryx-vue/lab': minor
---

DiffViewer 的文件折叠改用和 Banner、Collapsible 一样的 `collapsible`、`defaultIsOpen`、`v-model:isOpen`（替换 `isCollapsible`、`isCollapsed`、`defaultIsCollapsed` 和 `collapsedChange`）；CommentPin 支持非受控选中（`defaultIsSelected`、`v-model:isSelected`、`selectedChange`），参与者改用 Comments 的 `CommentUser`（`avatarSrc` 改为 `src`，`CommentUser.avatarUrl` 也改为 `src`），`size` 用 `ElementSize`，去掉 `isDimmed` 和 `isResolved`，哪些图钉显示由宿主决定。
