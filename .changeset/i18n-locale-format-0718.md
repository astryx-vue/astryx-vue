---
'@astryx-vue/core': patch
'@astryx-vue/cli': patch
---

PowerSearch 标签的值按当前语言写：多项按语言的列表格式连接（德语 "a, b und c"），相对日期显示成选项文字（「3 天前」）而不是存下的 `3d_ago`，`formatFilterValue` 同样；ProgressBar 默认的百分比按语言写（土耳其语 `%45`）；`getLocaleDirection` 在没有 `Intl.Locale` 文字信息的引擎里按语言最可能用的文字判断方向。
