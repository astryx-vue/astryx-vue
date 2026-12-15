---
'@astryx-vue/core': patch
---

ContextMenu 在报自己是安卓的浏览器上，手指或笔按住时按浏览器自己的长按时机（它发出的 `contextmenu` 事件，安卓 Chrome 跟随系统的「触摸和按住」设置）打开菜单，不再固定等 500 毫秒；请求桌面版网站的安卓浏览器和 iOS 保持原来的计时，右键、Shift+F10 和菜单键不变。
