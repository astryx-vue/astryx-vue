---
'@astryx-vue/core': patch
'@astryx-vue/cli': patch
---

几处无障碍与细节修复：禁用的 SideNavItem 父项只禁用自己的链接或动作，整行父项照样能展开，下级保持可达；`collapsible` 变为 `false` 时重新显示之前折叠的下级。Tab 和 TabMenu 触发器的焦点环画在标签内部，不再被按内边距裁剪的容器切掉，和选中下划线留 1px 缝，不受主题 `--astryx-focus-outline-offset` 影响。Drawer 退场结束时只在焦点还在抽屉里或无处可去时才还给打开者，退场途中被挪走的焦点留在原处，抽屉在 shadow root 或同源 iframe 里时也一样。强制颜色模式下 accent、neutral 的 StatusDot 保留描边。底部 ToastViewport 的 34px Home 指示条留白只在 iOS、iPadOS 上保留，安卓等其他触屏设备和鼠标一样离边缘 16px（加安全区）。
