---
'@astryx-vue/charts': minor
'@astryx-vue/cli': patch
---

ChartAxis 新增 `formatTick`，拿到刻度值、语言和历法，内置格式化函数可直接传入（`tickFormat` 保留为已弃用的旧名）；没有格式时连续刻度显示 `String(value)`，年份不再写成 `2,019`；图例在左右两侧时绘图区按剩下的宽度定尺寸，末端的柱子不再被裁掉。
