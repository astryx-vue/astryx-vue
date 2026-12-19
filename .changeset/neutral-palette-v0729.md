---
'@astryx-vue/themes': patch
'@astryx-vue/core': patch
---

Neutral 主题对齐上游 `v0.7.29` 色板：新增独立的 `neutral/data.css` 提供完整的 56 个图表色（含 brown `#9e5500` / `#c67e35` 与 indigo `#7b80fa` / `#a8b2ff`），不改动其他主题共用的 `themes/data.css` 默认值；反色背景改为 `#1b1b1b` / `#ffffff`，`error-inverted` 改为 `#af1320` / `#be4e49`，`track` 改为 `#c6c6c6` / `#5e5e5e`，静止控件边框 `border-control` 改为 `#d4d4d4` / `#525252`，`accent-muted` 改为半透明 `#0000000e` / `#ffffff0c`。色板映射表 `OFFICIAL_NEUTRAL_STOPS` 同步官方 Neutral stops，同时自定义色板生成继续保留 `[55, 50]` 控件边框和 `[85, 30]` 不透明 `accent-muted` 回退值。
