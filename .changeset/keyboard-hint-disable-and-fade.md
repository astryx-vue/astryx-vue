---
'@astryx-vue/core': patch
'@astryx-vue/cli': patch
---

useKeyboardHint 的 isEnabled 可以传 ref 或 getter，变成禁用时关掉正开着的提示；提示淡入淡出 150ms，关闭时留在原来的控件旁边。
