---
'@astryx-vue/core': patch
---

菜单、Popover、选择器、Tokenizer、PowerSearch 的底部弹层加载失败时只缺这一块：弹层关回去、触发器照常可用，下次打开重新加载；ContextMenu 把下一次右键或长按交给浏览器自带的菜单。
