---
'@astryx-vue/core': patch
'@astryx-vue/cli': patch
---

触屏呈现下 DropdownMenu 和 MoreMenu 进场之后，手指或笔在菜单外面轻点会在抬起时关掉菜单、拖动会在开始平移时关掉菜单，下面响应 click 的控件不再收到这一下，页面照样滚动和缩放。
