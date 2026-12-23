---
'@astryx-vue/core': patch
---

修复纵向分离模式（`orientation="vertical"` 且 `indicatorPosition="separated"`）下 `Step` 在进度条旁误渲染轨道连接线 `.astryx-step-rail` 导致左侧出现多余色块的问题。
