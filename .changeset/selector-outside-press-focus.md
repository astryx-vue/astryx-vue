---
'@astryx-vue/core': patch
'@astryx-vue/cli': patch
---

Selector、MultiSelector 被列表外的一下按压关掉后，按在空白处或不在 Tab 顺序里的外层容器（比如对话框内容区）时焦点回到触发器，按在另一个控件上时焦点留在那里。
