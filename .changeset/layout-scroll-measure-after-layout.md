---
'@astryx-vue/core': patch
---

AppShell 主区域和可滚动的 LayoutContent、LayoutPanel、StackItem 挂载时不再读布局，等浏览器排好版后的第一次尺寸通知再量是否溢出；带底部分隔线的三道 Toolbar 同样等排版之后才判断有没有换行。
