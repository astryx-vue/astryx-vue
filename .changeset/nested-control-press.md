---
'@astryx-vue/core': patch
'@astryx-vue/cli': patch
---

鼠标或笔按在 ClickableCard、SelectableCard、列表行、TreeList 行、Token 里的按钮、链接、输入框上，或按 SideNav 拆开的行的展开按钮时，只有被按的控件显示按压底色，外层容器保持静止时的样子（悬停色照旧）；列表行里的只读输入框也不再让整行亮起。Item 用 `interactiveRef` 转发给的控件本身可按（例如 Link）时，按它只亮整行一次，不再行和控件各亮一层。
