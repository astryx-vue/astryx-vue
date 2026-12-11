---
'@astryx-vue/core': patch
---

修正几处小问题：

- Table：插件给表头格起了名字（`aria-label` 或 `aria-labelledby`）时，可排序列不再用自己的标签把它盖掉；排序那一行可以伸进表头结束侧的内边距，标签过了内边距才截断（和上游一致）。
- DateInput 底部面板里的按月翻页日历：拖动中加减手指不再改变这次拖动的归属，归日历的横向拖动不会半路交给面板，标题也不会跳回去；已选日期从外面换了，这个月的 Tab 停靠点跟着落到新选的那天。
- 又是链接又能删的 Token、带地址的 ClickableCard 放在可点的容器里时，点一下外层只收到一次点击。
- `useCollapsible({ isCollapsible: false })` 的 `isOpen` 改为 `true`：不能折叠的区域始终显示（和上游一致）。
- 放在 shadow root 里的 Drawer：焦点在抽屉里两个控件之间移动时被关掉，焦点照样归还给打开者，不再留在藏起来的抽屉里。
