---
'@astryx-vue/core': patch
---

Selector 和 MultiSelector 的底部弹层改为按需加载：只用锚定浮层的页面不再加载 BottomSheet，会用底部弹层时挂载后先加载好；加载完成前列表不会先在页面上露出来。
