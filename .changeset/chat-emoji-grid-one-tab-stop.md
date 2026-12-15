---
'@astryx-vue/core': patch
'@astryx-vue/lab': patch
---

ChatEmojiPicker 的表情网格只占一个 Tab 停靠点：按 Tab 只进网格一次，方向键移动焦点时停靠点跟着走，输入短名过滤之后网格里也仍然只有一个停靠点。`useGridFocus` 开启 `hasRovingTabIndex` 时，格子增删或禁用状态变化后会自动修好停靠点，原来的停靠点还在就继续保留。和上游一致。
