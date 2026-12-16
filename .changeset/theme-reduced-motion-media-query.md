---
'@astryx-vue/core': patch
'@astryx-vue/cli': patch
---

在 `motion.reducedMotion: 'always'` 的主题里，`useMediaQuery('(prefers-reduced-motion: reduce)')` 现在返回匹配（服务端渲染也一样），`no-preference` 查询返回不匹配；查询里的其他特性照常决定结果。
