---
'@astryx-vue/core': patch
'@astryx-vue/cli': patch
---

主题给 `tab` 写左右相同的 `padding` 简写时，选中下划线和 TabList `edge` 的边缘内缩也跟着变；只写在 `@dark`、`@light` 块里的 `tab` 内边距，在那种配色下也会带动 `edge`。`paddingLeft`、`paddingRight` 和左右不同的简写不设置这两个值，并清掉同一块里前面写的内缩。
