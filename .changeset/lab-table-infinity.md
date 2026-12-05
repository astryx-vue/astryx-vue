---
'@astryx-vue/lab': minor
'@astryx-vue/core': patch
---

lab 新增 `useTableInfinityVirtualization` 和 `useTableInfinityMeasuredRows`：只读 Table 在两个方向上都能滚到浏览器布局上限之外，行高、列宽可以定长、按下标给出或按某一列量出，自绘的滚动条可以用键盘操作；core 的 Table 为此加了一个只给 lab 用的内部入口。
