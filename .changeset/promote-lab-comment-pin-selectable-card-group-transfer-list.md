---
'@astryx-vue/core': minor
'@astryx-vue/lab': minor
'@astryx-vue/cli': patch
---

`CommentPin`、`SelectableCardGroup`、`TransferList` 和 `TransferListSelector` 升入 `@astryx-vue/core`，`@astryx-vue/lab` 不再导出它们（`SelectableCardGroupItem` 一并移除），改从 core 引入：

- `CommentPin` 和 `CommentUser` 一起从 core 导出。选中状态交还给你：`isSelected`、`defaultIsSelected` 和 `selectedChange` 换成只管外观的 `isHighlighted` 加 `click` 事件，按钮不再带 `aria-pressed`；`sm` 尺寸的头像改为 20px，禁用时只有 focus 和 blur 监听还会运行。
- `SelectableCardGroup` 的成员直接用带 `value` 的 `SelectableCard`（`SelectableCard` 新增 `value`），并新增 `containerClass`/`containerStyle`、`controlClass`/`controlStyle`。单选组没有选中项时，卡片重渲染后仍只有一个 Tab 停靠点。卡片里的只读控件被点击或按空格，不再选中卡片。
- `TransferList` 等你的 `v-model` 体现出转移后才播报；被按的按钮因转移消失时，焦点留在同一栏；搜索无结果时播报无结果文案；没有分组的选项排在具名分组前面；只有无对应选项的值时「清空」不可用；面板高度上下限可用 CSS 变量调整。
- `TransferListSelector` 新增 `container*`/`control*` 样式入口；`changeAction` 改为函数属性，每次提交后运行，返回的 Promise 落定之前触发器转圈。
- `Avatar` 的数字尺寸新增 28。
