---
'@astryx-vue/core': patch
'@astryx-vue/cli': patch
---

全屏或减少动效下打开的 Dialog 不再读取打开者的位置；关闭后焦点回到被页面滚出视野的打开者时，把它滚到刚好露出来；主题对所有人减少动效时，Dialog、Drawer 和 Toast 的位移直接落位；进场还没开始就被关掉的 Toast 立即离开堆叠；平移或捏合途中按下的 Lightbox 缩小键在松手时生效；Toast 卡片的属性表不再列出只属于 useToast 的选项。
