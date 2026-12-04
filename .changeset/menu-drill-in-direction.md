---
'@astryx-vue/core': patch
'@astryx-vue/cli': patch
---

DropdownMenu、ContextMenu：抽屉视图展开时只有这一层是菜单；返回行里的上一级名字保持自己的书写方向；展开着的子菜单从菜单里消失时回到还在的那一层；子菜单的箭头、打开键和飞出的一侧跟着触发处最近的 `dir`，挂到页面外层的菜单也带上这个方向。
