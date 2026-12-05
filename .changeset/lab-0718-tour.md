---
'@astryx-vue/lab': minor
---

Tour 改为以数据接收步骤：`steps` 传 `{ id, title, body, anchorRef, placement, alignment, showAction }` 数组，当前步骤用 `v-model:activeId` 由应用决定（`null` 时不显示），结束时发 `end`（带原因），锚点找不到时按 `missingAnchorBehavior` 居中、跳过或结束并发 `missingAnchor`。去掉 `TourStep` 组件和 `useTour`。气泡自带标题焦点、读屏播报、有遮罩时的焦点循环和结束后的焦点归还。
