---
'@astryx-vue/core': patch
---

没给 `animatedLayout` 句柄的 List 不再把行布局动效模块打进包里；这部分代码由 `useAnimatedLayout` 建的句柄带进来。
