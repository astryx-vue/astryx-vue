---
'@astryx-vue/core': patch
---

只渲染 `MediaTheme`、`Lightbox` 这类会测量背景的组件、而没有调用 `useTheme` 的页面少加载一些代码：背景测量改为按主题和深浅模式决定何时重测，不再展开整套主题 token，也不再加载默认 token 表。重测的时机和以前一样。
