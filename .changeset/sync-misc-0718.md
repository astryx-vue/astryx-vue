---
'@astryx-vue/core': patch
'@astryx-vue/cli': patch
---

PowerSearch：日期区间的标签、无障碍名称、底部弹层「筛选条件」行和删除播报现在读作它覆盖的日子（如 `Mar 9 – 10, 2026`），不再是「日期范围」；服务端渲染的页面里带「现在」或相对端的区间，水合前仍读作「日期范围」。`menuWidth` 给定后菜单不会窄于输入框。底部弹层里取消创建、再整体关闭后，焦点回到触发器。CodeBlock 折叠箭头在主题对所有人减少动效时直接转到位。PowerSearch 中英文档补充结构说明并改写 `menuWidth`、`components` 的说明。
