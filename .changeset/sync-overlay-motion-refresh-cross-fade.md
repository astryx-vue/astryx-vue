---
'@astryx-vue/lab': patch
'@astryx-vue/core': patch
---

开了「减少动态效果」时，手机上 RefreshControl 松手和刷新结束改为通过列表副本交叉淡化，列表不再先淡出成空白再淡入（最多 1500 个元素，带读不出像素的 canvas 的列表照旧）。
