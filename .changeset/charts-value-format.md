---
'@astryx-vue/charts': minor
'@astryx-vue/cli': patch
---

图表的 bar、line、area、dot、candlestick 新增 `formatValue`，Chart 新增 `formatXValue`，提示框和隐藏数据表按它们写值，提示框每行带 `formattedValue`；不读任何数据列的系列不再在提示框里多出一行，画了多个主系列时每行都带系列名。
