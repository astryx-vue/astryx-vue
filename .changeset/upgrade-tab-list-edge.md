---
'@astryx-vue/cli': patch
---

`upgrade` 的升级指南新增「TabList 的 `isFullBleed` 改名 `edge="bleed"`」，讲清 `false` 直接删、已有固定 `edge` 时删掉旧属性、算出来的值要自己判断。指南里以组件名开头的改名只在那个组件的标签上报告：TabList 的 `isFullBleed`、`edgeCompensation="inline"` 会列出来，Divider、ScrollableArea 自己的 `isFullBleed` 和 List 上的 `edgeCompensation` 不会被当成 TabList 的旧写法。
