---
'@astryx-vue/core': patch
---

Table：`useTableStickyColumns` 挂上滚动容器时不再在更新过程中读取布局，改由尺寸观察器在排版之后测量边缘阴影；拉宽、增加列时阴影也会跟着更新。
