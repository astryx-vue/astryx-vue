---
'@astryx-vue/core': patch
---

useScrollOverflow 和 useScrollableArea 挂载时不再读布局，第一次测量等尺寸观察器在排版之后送来的第一次通知。
