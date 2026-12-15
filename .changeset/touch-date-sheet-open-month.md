---
'@astryx-vue/core': patch
'@astryx-vue/cli': patch
---

DateInput、DateTimeInput 的触屏底部面板每次打开都停在当前值所在的月并选中那一天（没有值时停在本月，值超出 `min`～`max` 时停在最近的边界月且不选中），不再停在挂载时或上次翻到的月份。
