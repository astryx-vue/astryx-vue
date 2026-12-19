---
'@astryx-vue/charts': minor
'@astryx-vue/core': patch
---

- `Chart` 新增 `bottomAxisTitle`、`leftAxisTitle` 轴标题预留空间、截断悬停/轻触全文提示与完整本地化读屏描述，并对标题与副标题按自身文字方向做双向隔离。
- `ChartAxis` 为分类轴引入按词换行、旋转、截断、抽稀与四边空间协调（新增 `maxLabelLines`），连续轴保持原有行为。
- `compactNumber`、`percent`、`currency`、`fullNumber` 与连续 x 定位共用 `isMissingValue`，将空白字符串与布尔值视为缺失值，消除 `-0` 舍入负号，并为 `currency` 新增 `{ compact: false }` 完整金额选项与小数位校验。
- `@astryx-vue/core` 新增内部子路径导出 `./internal/text-direction` 供同仓库包复用 `cutTextDirection`。
