---
'@astryx-vue/core': patch
'@astryx-vue/cli': patch
---

DropdownMenu 的自定义触发控件用 `aria-labelledby` 给自己命名时，打开的菜单也指向同一组 id，读屏念出「Project actions」这样的菜单名，而不是没有名字的菜单。
