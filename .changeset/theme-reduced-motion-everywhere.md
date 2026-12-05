---
'@astryx-vue/core': patch
'@astryx-vue/lab': patch
'@astryx-vue/charts': patch
'@astryx-vue/cli': patch
---

主题设了 `motion.reducedMotion: 'always'` 时，所有响应「减少动态效果」的组件样式和脚本都同样生效：旋转、滑动、过渡立即落定，浮层在手指操作下原地淡入，按压淡出、吸附翻页、标签栏回顶、3D 图表自动旋转等也不再只看系统设置。
