---
'@astryx-vue/core': patch
'@astryx-vue/cli': patch
---

TimeInput、DateTimeInput 的时间和日期文字按格式化它们的语言的方向排：英文时间在右到左页面上仍是 "9:00 AM"，`he-IL` 的时间在左到右页面上也从右往左读；输入框上显式的 `dir` 优先，对齐和图标位置仍跟页面。
