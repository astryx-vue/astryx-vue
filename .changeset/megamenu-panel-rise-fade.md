---
'@astryx-vue/core': patch
---

TopNavMegaMenu 的面板打开时改为从上方 4px 处落下并淡入，关闭时原路退回并淡出，和上游一致；系统开了减少动态效果时不上浮（触屏上 200ms 淡入淡出，鼠标上立刻出现、立刻消失），主题设了 `motion.reducedMotion: 'always'` 时也不上浮。
