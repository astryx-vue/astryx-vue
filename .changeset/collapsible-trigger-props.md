---
'@astryx-vue/core': minor
'@astryx-vue/cli': patch
---

`useCollapsible` 可以把开合接线交给页面别处的按钮：新增返回 `triggerProps`（点击、`aria-expanded`、`aria-controls`）、`regionProps`（`{ id }`）和 `setIsOpen`。把 `triggerProps` 用 `v-bind` 绑到按钮上、`regionProps` 绑到页内区域或它打开的 `Drawer` 上，读屏软件就能听到区域是否展开，`aria-controls` 也指向它，不用自己写 `aria-*`。`Drawer` 会把调用方传的 `id` 放到根 dialog 上。`useCollapsible` 文档新增「Side Panel Trigger」示例，「Custom Disclosure」示例改用这些属性，CLI 的组件目录随之更新。
