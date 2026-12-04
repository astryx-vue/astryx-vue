---
'@astryx-vue/core': patch
'@astryx-vue/cli': patch
---

导航组件跟进上游：标题菜单项键盘聚焦时画焦点环；Pagination 同时给了 `totalPages` 和条目数时页数以 `totalPages` 为准，圆点在触屏上热区更大、换页时底色渐变且减少动效时不渐变；TopNav 手机条上截短的拉丁标题在右到左页面保留开头；侧栏、顶栏、标签菜单的箭头和手机抽屉在主题对所有人减少动效时直接落位，抽屉关闭也不再等滑出；TabList 挂载时不再读布局，选中标签在首次尺寸通知时露出；NavIcon 在任何主题下都是圆形。
