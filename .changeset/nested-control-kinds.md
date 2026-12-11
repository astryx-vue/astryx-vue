---
'@astryx-vue/core': patch
'@astryx-vue/cli': patch
---

展开摘要 `<summary>`、`role="menuitemcheckbox"` / `menuitemradio` 的元素和可编辑文字（`contenteditable`）现在都算嵌套控件：在可点卡片、列表行、TreeList 行、可点 Token 里点它们不再触发外层的动作，按下时只有它们自己显示按下态；TextInput、TextArea、NumberInput 起始图标里点它们不再把焦点移到输入框；Tokenizer 底部弹层字段里自定义标签上的它们不再打开弹层；Overlay 触屏时点它们不再切换遮罩；Toast 从它们开始的滑动不再移动提示；SideNavHeading 图标里的它们悬停或点击都不再打开标题菜单；Table 行展开和树形行点它们不再展开或折叠，整张表放在可编辑区域里时点行恢复正常展开。导出的 `INTERACTIVE_SELECTORS`、`hasInteractiveAncestor`、`useClickableContainer`、`useInputContainer` 同步包含它们。可点 Token 和既是链接又可移除的 Token 点整颗标签（图标、空白处）也会触发它的动作，点尾部插槽里的控件则归控件自己。
