---
'@astryx-vue/charts': minor
'@astryx-vue/cli': patch
---

新增 `fullNumber(options?)` 格式化函数：不用缩写，按语言习惯分组写出完整数字，如 `1,234,567`；小数默认最多三位，可用 `minimumFractionDigits`、`maximumFractionDigits` 调整。
