---
'@astryx-vue/core': minor
'@astryx-vue/cli': patch
---

PowerSearch 的 `custom` 运算符编辑器可以发 `save` 事件带上值，在浮层里一步改值并保存筛选条件；在编辑器自己的 keydown 里发时，浮层不再为这次 Enter 再存一遍，`save` 带 `null` 什么都不存。嵌套条件的行里只改这一行的值，底部弹层的值那一步只暂存。同时修好两处：嵌套条件编辑器的「应用」能保存各行子条件；自定义编辑器根元素原生的 `change` 事件不再被当成值写进条件。
