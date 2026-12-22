---
'@astryx-vue/core': minor
'@astryx-vue/lab': minor
'@astryx-vue/richtext': patch
'@astryx-vue/cli': patch
---

跟进上游 `meta/astryx` 至 `v0.7.32`：

- `@astryx-vue/core`：新增正式组件 `CodeDiff` 与 `splitUnifiedDiff` 工具函数（替换原 `@astryx-vue/lab` 的 `DiffViewer`），支持 unified/split 视图、review 批注行、行号交互、大 diff 折叠、语法高亮槽位与可折叠文件头；调整 SideNav / TopNav / SegmentedControl 导航字重；统一焦点陷阱与焦点返回可见性检查（覆盖 `visibility: collapse` 与 disabled `<fieldset>`）；收紧 DropdownMenu / MoreMenu 关闭态 `aria-controls` 与初始聚焦生命周期；为 TabMenu / TopNavMenu / HeadingMenu 补齐触屏外点关闭防穿透；完善 ChatComposer 焦点环、ChatComposerInput 外部 DOM 监听、useChatStreamScroll 首帧滚动锁、Selector 减弱动态效果、Thumbnail 交互热区与聚焦提示、TimeInput / Timer / Timestamp RTL 方向、TokenizerBottomSheet 禁用态焦点环、Tooltip hover 组免延迟切换、BaseTypeahead 过期结果过滤，以及 Collapsible 贴边交点帧与弹簧中途改目标动效。
- `@astryx-vue/lab`：移除已升入 `@astryx-vue/core` 的 `DiffViewer`、`parseUnifiedDiff` 与 `createDiffFile`。
- `@astryx-vue/richtext`：`RichTextEditor` 禁用态保留在 Tab 序并显示焦点环，同时保持禁用播报与输入拦截。
- `@astryx-vue/cli`：更新组件目录 `catalog.json`，并将路径边界校验在符号链接规范化失败时改为 fail-closed 拒绝访问。
