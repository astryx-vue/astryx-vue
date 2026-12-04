---
'@astryx-vue/core': patch
---

Section 设了 minHeight 时，带底色、分隔线和内边距的那层撑满区域达到的高度；外层 Section 显式给的 padding 不再穿过 AppShell 和浮层传给里面的 Section。
