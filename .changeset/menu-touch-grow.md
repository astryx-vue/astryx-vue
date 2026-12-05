---
'@astryx-vue/core': patch
'@astryx-vue/cli': patch
---

DropdownMenu 和 MoreMenu 用手指或笔打开时（轻点和长按都算），菜单像 Popover 一样从触发器里长出来、关闭时缩回去；开启「减少动态效果」时在手机和平板上原地淡入淡出。鼠标、键盘和 `presentation="popover"` 保留原来的滑入。
