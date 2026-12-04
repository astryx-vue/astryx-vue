---
'@astryx-vue/core': patch
'@astryx-vue/cli': patch
---

SideNav 跟进上游：展开的下级分组里长标签截短、不再把分组撑出侧栏；收起轨道上带下级的项在键盘聚焦时显示名字提示，调用方的属性和监听落在它的按钮上；SideNavSection 标题藏起时 `end` 内容变为惰性；SideNavHeading 的属性在各种形态下都落到标题自己的根上，带菜单时点击或悬停链接和末端内容不再开关菜单，盖在原位的菜单按间距令牌对齐；SideNavCollapseButton 传了 `label` 也只显示图标，`label` 只作无障碍名称。
