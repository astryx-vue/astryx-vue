---
'@astryx-vue/core': patch
---

Selector、MultiSelector、ComplexSelector 的 ghost 和 secondary 触发器有了按压反馈：按下时画按压色、缩到 0.98，松手回弹；手指按压走和 Button 一样的触屏按压模型。列表开着、禁用或只读时不缩放，主题设了 `motion.reducedMotion: 'always'` 时也不缩放。
