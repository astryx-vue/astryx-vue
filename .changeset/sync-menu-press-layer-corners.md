---
'@astryx-vue/core': patch
'@astryx-vue/cli': patch
---

DropdownMenu 在鼠标还按着时打开（父级在这次按压中打开受控菜单，或菜单在按压下直接挂载为打开），会接管这次按压：在某一行上松开就选中那一行，很快在外面松开菜单保持打开；非主键、别的菜单已接管、按压中按过键的按压和手指都不接管。触屏下 DropdownMenu、Dialog、AlertDialog、Popover 的进场输入遮挡在进场播完后的第一帧就结束，主线程忙、计时器迟到时菜单外的点按和平移也立刻生效，内容里的转圈、更长的动画和滚动驱动动画不再延长遮挡。主题给 `card`、`dialog` 写四角不同的 `borderRadius` 时，贴边的表格和出血列表逐角跟上容器的圆角。
