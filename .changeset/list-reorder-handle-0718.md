---
'@astryx-vue/core': minor
'@astryx-vue/cli': patch
---

`createReorderable` 新增 `handle: { placement, revealBehavior }`，可以把 List 的重排手柄放到行首，或者只在行悬停、聚焦时显示（挂在文字外面，不挤动内容）；手柄改成一个握把图标（主题槽位 `list-reorder-handle`），四周至少 24px 的点按范围；鼠标松手后各行也会滑到新位置，放下的行在滑行中浮在经过的行上面。
