---
'@astryx-vue/lab': minor
---

新增 `IconNext`：传名字或 SVG 组件时和 core 的 `Icon` 画得一模一样，另外还能画 topoicon 图形，同一个图形可以换粗细（`weight`）、变体（线框、填充、双色）、像素格（`pixelGrid`）和尺寸。一起新增的还有读取图形数据的 `topoiconGlyphs`、`isTopoiconGlyph`，26 个演示图形 `topoiconStarterGlyphs`，以及图标集 `topoiconStandardSet`、`topoiconMonoSet`、`defineTopoiconSet`、`withTopoiconAxis` 和相关类型。

删除 `SVGIcon`、`WeightedSVGIcon`、`WeightedIconSprite` 整套多粗细图标，以及 `homeIcon`、`bellWeightedIcon`、`starterIcons`、`buildWeightedIcon`、`xifBell` 等全部示例图标、构建函数和路径变换工具，样式文件 `styles/svg-icon.css`、`styles/weighted-svg-icon.css` 也一并删除。需要可换粗细的图标时改用 `IconNext`。和上游一致。
