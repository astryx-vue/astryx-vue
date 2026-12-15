---
'@astryx-vue/core': minor
'@astryx-vue/cli': patch
---

SelectableCardGroup 新增 `type="singleClearable"`：单选，在已选中的卡片上点击、轻点或按 Space 会取消选中，`v-model` 的值变成 `null`；Enter、方向键和获得焦点都不会取消，取消后整组仍只占一个 Tab 停靠点。和上游一致。
