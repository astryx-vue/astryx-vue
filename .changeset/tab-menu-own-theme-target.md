---
'@astryx-vue/core': patch
'@astryx-vue/cli': patch
---

TabMenu 的触发器不再带 `.astryx-tab` 类，主题写给 `tab` 的样式不会再落到菜单触发器上，触发器只认 `tab-menu` 挂点；它的选中下划线改用图标主色（`--astryx-color-icon-primary`），和菜单里的勾选标记一致；`layout="fill"` 时触发器不再跟着标签拉伸。
