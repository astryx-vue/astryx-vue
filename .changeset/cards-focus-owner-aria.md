---
'@astryx-vue/core': patch
'@astryx-vue/cli': patch
---

ClickableCard 和 SelectableCard 只在卡片自己的链接、按钮或复选框获得键盘焦点时画焦点环，卡片里的控件只显示自己的焦点环；ClickableCard 上的 aria-current、aria-describedby、aria-expanded、aria-pressed 落到隐藏控件上；禁用的 SelectableCard 在主题目标上带 data-disabled="disabled"，选中的卡片在强制颜色模式下画出 Highlight 环。
