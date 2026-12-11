---
'@astryx-vue/core': minor
'@astryx-vue/cli': patch
---

`ChatSendButton` 新增主题挂点 `chat-send-button` 和组件图标槽位 `chat-send-button-send`：主题可以通过 `componentIcons['chat-send-button-send']` 单独换掉发送图标（写 `null` 隐藏），不影响别处的 `arrowUp`；传了 `sendIcon` 插槽时以插槽为准，空的 `sendIcon` 插槽现在会隐藏图标，不再退回默认箭头。停止图标不变。
