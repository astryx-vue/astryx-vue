---
'@astryx-vue/core': patch
---

BottomSheet 里手指按在 `touch-action` 不允许单指平移的内容上（`none`、`pinch-zoom`）时，面板不再跟着拖动，那段内容保留自己的手势；允许任一方向平移的内容照旧能拉动面板。
