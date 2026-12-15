---
'@astryx-vue/core': minor
'@astryx-vue/cli': patch
---

Timestamp 新增 `href`（以及 `as`、`target`、`rel`）：时间戳可以作为链接，比如评论的永久链接，同时保留悬停详情卡。链接走共用的链接组件（`as`，其次 LinkProvider 给的组件，最后 `<a>`），拿走 Tab 停靠点并当卡片的触发器，悬停和键盘聚焦打开卡片，触屏轻点跟随链接；沿用时间戳的颜色，在能悬停的指针下悬停时加下划线。`target="_blank"` 自动补上 `noopener noreferrer`；导航规则拒绝的地址不渲染链接。事件监听仍落在 `<time>` 上。
