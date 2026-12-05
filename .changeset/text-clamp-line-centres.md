---
'@astryx-vue/core': patch
'@astryx-vue/cli': patch
---

Text、Heading 的多行截断（`maxLines` 大于 1）和 `useTruncation` 改为按行的垂直中心判断：所有行都放得下时，行内子元素上下相等（或相差不到一行）的内边距，比如加大了点击区的链接，不再被当成截断，也就不再弹出显示全文的提示。Lightbox 的说明文字和 Lab 的 LineClamp 用同一个测量，一并生效。
