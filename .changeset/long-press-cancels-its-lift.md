---
'@astryx-vue/core': patch
---

触发了的触摸长按会取消这根手指的抬起并布下点击守卫，useLongPress 的调用方（包括 ContextMenu）抬手时不再点开手指下的链接。
