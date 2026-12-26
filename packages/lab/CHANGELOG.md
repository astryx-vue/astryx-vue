# @astryx-vue/lab

## 0.27.0

### Minor Changes

- [#791](https://github.com/astryx-vue/astryx-vue/pull/791) [`baf554d`](https://github.com/astryx-vue/astryx-vue/commit/baf554df6a557b27afab28d9cde19311a10906f6) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 对齐上游 `meta/astryx` v0.7.35–v0.7.36：
  
  - **@astryx-vue/core**：
    - **表单与输入控件**：`SelectableCard` 支持内嵌 `TextInput` / `TextArea` 作为标签输入并自动协调选中态与焦点；`NumberInput` 新增按住步进按钮连续增减与自定义步进行为；`Radio` / `RadioGroup` 与 `Switch` 对齐 `readOnly` / 键盘与状态属性细节；`DateInput` 与日期解析升级为严格日期校验；`FieldLabel` 优化描述关联与排版。
    - **选择类与菜单**：`Selector` 新增自定义触发器（`renderTrigger` / `#trigger` 与 `SelectorRenderTriggerProps`）；`ContextMenu` 表面懒加载并改进键盘与长按触发；`DropdownMenu`、`MultiSelector`、`Typeahead` 与 `useCombobox` 完善长按键重复防护、点击重开及下拉行尺寸对齐。
    - **导航、工具栏与焦点**：`Toolbar` 协同嵌套 `SegmentedControl` / `TabList` / `ToggleButtonGroup` 的边缘方向键让渡与尺寸继承；`NavDisclosure` 优化键盘展开；`Pagination` 补齐圆点分页交互；`useListFocus` / `useTreeFocus` / `useKeyboardHint` / `useMenuHover` / `Outline` 滚动监听细节对齐。
    - **浮层、提示与手势**：`useTooltip` 新增点击触发（`TooltipClickTrigger` / `TooltipTriggerProps`）；`BottomSheet` 修正 `svh` 高度探测与拖拽过渡抑制；`Button` 优化超长文字裁剪；`Toast` 适配模态出口与单向滑动手势；`Lightbox` 样式与交互微调；`usePositionedLayer` 定位稳健性增强。
    - **表格与展示组件**：新增 `tableAccessibilityGrid` 网格无障碍插件模块；`Markdown` 表格边框与块方向优化；`Code` 分词边界修复；`Thumbnail`、`Timestamp` 相对时间格式化与 `Token` 交互/样式修复。
    - **主题与多语言**：主题编译器支持未显式声明控件边框色时的自动派生与表面剥离；多语言目录对齐上游 `v0.7.36`，新增 `ratingMessages` / `RatingMessages` 及富文本链接浮层文案。
  - **@astryx-vue/themes**：
    - 全套主题补齐基础令牌（`base.css`）；`neutral` 主题在选中列表项、树节点、命令面板项与当前页码上使用 `semibold` 字重。
  - **@astryx-vue/richtext**：
    - 新增 `RichTextEditorLinkPopoverPlugin`（链接编辑浮层）与 `RichTextEditorSelectionToolbar`（选区浮动工具栏）。
    - 表格粘贴默认保留合并单元格，修复未链接 `AutoLink` 处理与链接快捷键。
  - **@astryx-vue/lab**：
    - 新增 `Rating`（评分，支持半星、键盘导航与触屏滑动）与 `RubyAnnotation`（注音标注与 `segmentsToText`）实验组件。
  - **@astryx-vue/charts**：
    - 对齐视觉令牌、新增图表无障碍数据摘要与数据表（`ChartDataTable`）、最近 X 排序索引（`nearestX`）以及时间轴刻度/标签拟合基建（`timeScale`、`timeLabels`、`timeBars`）。
  - **@astryx-vue/cli**：
    - 收紧组件/主题查询严格匹配与主题格式化输出，同步更新生成目录 `catalog.json`。

### Patch Changes

- Updated dependencies [[`baf554d`](https://github.com/astryx-vue/astryx-vue/commit/baf554df6a557b27afab28d9cde19311a10906f6)]:
  - @astryx-vue/core@0.61.0

## 0.26.1

### Patch Changes

- [#790](https://github.com/astryx-vue/astryx-vue/pull/790) [`f0456f1`](https://github.com/astryx-vue/astryx-vue/commit/f0456f1a2c93cdbfe1c6b45a166724a79c985433) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 对齐上游 `meta/astryx` v0.7.32 → v0.7.34：
  
  - **@astryx-vue/core**：
    - `AppShell` 新增 `hiddenRegions`（挂载保留状态、不占空间、`inert` 并回退焦点），`MobileNav` 优化焦点回退，`TopNav` 支持保活隐藏。
    - `RadioList` / `RadioGroup` 新增 `isClearable`（点击/Space 可清空为 `null` 并维持单 Tab 停靠点）。
    - `SelectableCard` 默认渲染主题指示器，新增 `renderIndicator`、`#indicator` 作用域插槽与 `SelectableCardIndicatorState`。
    - `FileInput` 接入 `SizeProvider` 继承尺寸；`Button` 反射 `data-is-pressed`；`Slider` 修复小数步长浮点误差并匹配输入框默认宽度；`DateInput` bottom-sheet 点击框任意处打开抽屉。
    - `Table` 新增 `accessibility` 扩展与虚拟化无界容器开发期警告，表头悬停限 `@media (hover: hover)`，横向滚动边缘淡出在所有设备上一致显示。
    - `Skeleton` 改为渲染 `<span>`（保持 `display: block`）；`Spinner` 带标签时由外层单一 `role="progressbar"` 承载无障碍属性；`StatusDot` 优化焦点与无障碍命名；`Divider` 支持未涂色变体回退至 subtle 并登记 `--_divider-root-paint`；`Timestamp` 按本地自然日计算相对天数并避免触屏误触卡片；`HoverCard` 支持 shadow root；`Code` / `Chat` 改用 `overflow-wrap: anywhere`；`List` 链接行全指针支持行内跳转。
    - `Selector` / `MultiSelector` / `ComplexSelector` 移除 `ghost`/`secondary` 按压缩放；`Field` 统一为仅在自身编辑控件获焦时绘制整框焦点环；`ListInput` 触屏预留完整行首热区。
    - 减弱动态效果（`prefers-reduced-motion: reduce`）下所有指针统一使用 200ms 交叉淡入淡出（合并 `hover-card`、`popover`、`more-menu`、`top-nav`、`selector`、`multi-selector`、`typeahead`、`dropdown-menu`、`context-menu`、`table`、`dialog`、`keyboard-hint` 等样式并移除已废弃的 `reducedMotionKeys.fade`/`instant`）。
    - `TabList` / `Tab` 暴露 `data-disabled`、滚动箭头全设备可见、减弱动效下色彩瞬切而指示线保留短淡入；`Stepper` 暴露 `data-disabled`；`useHotkeys` 模态层拦截外部热键；菜单防自动重复激活；展开态 iPhone Duo 顶部安全区在 `AppShell` 与 `Dialog` 中归零；`DropdownMenu` / `Popover` BottomSheet 改为按需懒加载。
    - `createReorderable` 新增 `attach()` 键盘重排模式；`Theme` 主题 `:hover` 规则统一包入 `@media (hover: hover)`；`MediaThemeSurface` 供 `MediaTheme` 与 `Toast` 复用；导出内部入口 `@astryx-vue/core/internal/characters`。
  - **@astryx-vue/richtext**：
    - `RichTextEditor` / `RichTextView` 新增命名 `plugins` 配置与 `RichTextEditorTablePlugin`（`hasMarkdownShortcuts` 标记为 `@deprecated`）。
    - 拒绝链接在全路径（初值、受控更新、粘贴/拖放、自定义子类及 `AutoLinkNode`）下保持纯文本，并修复工具栏恢复链接逻辑。
    - 工具栏 URL 输入框聚焦时通过 CSS Custom Highlight API 高亮目标选区文本。
    - 移除 `@lexical/headless` 依赖，序列化改用 `lexical` 的 `createEditor`。
  - **@astryx-vue/themes**：
    - `neutral` 主题日历更新选中/悬停/范围内日期字重与预设强调样式，避免布局抖动。
  - **@astryx-vue/charts**：
    - `Chart` 与 `ChartAxis` 对齐主题字体刻度与标题留白，复用 `@astryx-vue/core/internal/characters`。
  - **@astryx-vue/lab**：
    - `TableInfinity` 将表头背景与 `z-index` 下移至 `> th`，并接入共享 `PanGestureRecognizer` 支持触屏/笔拖拽平移。
  - **@astryx-vue/cli**：
    - `doctor` 支持检测双模主题样式表（`color-scheme: light dark`）的页面配色方案声明；更新生成目录 `catalog.json`。
- Updated dependencies [[`f0456f1`](https://github.com/astryx-vue/astryx-vue/commit/f0456f1a2c93cdbfe1c6b45a166724a79c985433)]:
  - @astryx-vue/core@0.60.0

## 0.26.0

### Minor Changes

- [#786](https://github.com/astryx-vue/astryx-vue/pull/786) [`ea4c48f`](https://github.com/astryx-vue/astryx-vue/commit/ea4c48f40bbfa98cb0d1e627306508b9afa1bf69) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 跟进上游 `meta/astryx` 至 `v0.7.32`：
  
  - `@astryx-vue/core`：新增正式组件 `CodeDiff` 与 `splitUnifiedDiff` 工具函数（替换原 `@astryx-vue/lab` 的 `DiffViewer`），支持 unified/split 视图、review 批注行、行号交互、大 diff 折叠、语法高亮槽位与可折叠文件头；调整 SideNav / TopNav / SegmentedControl 导航字重；统一焦点陷阱与焦点返回可见性检查（覆盖 `visibility: collapse` 与 disabled `<fieldset>`）；收紧 DropdownMenu / MoreMenu 关闭态 `aria-controls` 与初始聚焦生命周期；为 TabMenu / TopNavMenu / HeadingMenu 补齐触屏外点关闭防穿透；完善 ChatComposer 焦点环、ChatComposerInput 外部 DOM 监听、useChatStreamScroll 首帧滚动锁、Selector 减弱动态效果、Thumbnail 交互热区与聚焦提示、TimeInput / Timer / Timestamp RTL 方向、TokenizerBottomSheet 禁用态焦点环、Tooltip hover 组免延迟切换、BaseTypeahead 过期结果过滤，以及 Collapsible 贴边交点帧与弹簧中途改目标动效。
  - `@astryx-vue/lab`：移除已升入 `@astryx-vue/core` 的 `DiffViewer`、`parseUnifiedDiff` 与 `createDiffFile`。
  - `@astryx-vue/richtext`：`RichTextEditor` 禁用态保留在 Tab 序并显示焦点环，同时保持禁用播报与输入拦截。
  - `@astryx-vue/cli`：更新组件目录 `catalog.json`，并将路径边界校验在符号链接规范化失败时改为 fail-closed 拒绝访问。

### Patch Changes

- Updated dependencies [[`ea4c48f`](https://github.com/astryx-vue/astryx-vue/commit/ea4c48f40bbfa98cb0d1e627306508b9afa1bf69)]:
  - @astryx-vue/core@0.59.0

## 0.25.2

### Patch Changes

- Updated dependencies [[`d2725c6`](https://github.com/astryx-vue/astryx-vue/commit/d2725c6d5abfb6ecf4729883ce02783878ddd3dd), [`d2725c6`](https://github.com/astryx-vue/astryx-vue/commit/d2725c6d5abfb6ecf4729883ce02783878ddd3dd), [`d2725c6`](https://github.com/astryx-vue/astryx-vue/commit/d2725c6d5abfb6ecf4729883ce02783878ddd3dd), [`d2725c6`](https://github.com/astryx-vue/astryx-vue/commit/d2725c6d5abfb6ecf4729883ce02783878ddd3dd)]:
  - @astryx-vue/core@0.58.0

## 0.25.1

### Patch Changes

- Updated dependencies [[`85612d0`](https://github.com/astryx-vue/astryx-vue/commit/85612d020616dff9361c8442fc94968819ef056d)]:
  - @astryx-vue/core@0.57.0

## 0.25.0

### Minor Changes

- [#772](https://github.com/astryx-vue/astryx-vue/pull/772) [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 新增 `IconNext`：传名字或 SVG 组件时和 core 的 `Icon` 画得一模一样，另外还能画 topoicon 图形，同一个图形可以换粗细（`weight`）、变体（线框、填充、双色）、像素格（`pixelGrid`）和尺寸。一起新增的还有读取图形数据的 `topoiconGlyphs`、`isTopoiconGlyph`，26 个演示图形 `topoiconStarterGlyphs`，以及图标集 `topoiconStandardSet`、`topoiconMonoSet`、`defineTopoiconSet`、`withTopoiconAxis` 和相关类型。
  
  删除 `SVGIcon`、`WeightedSVGIcon`、`WeightedIconSprite` 整套多粗细图标，以及 `homeIcon`、`bellWeightedIcon`、`starterIcons`、`buildWeightedIcon`、`xifBell` 等全部示例图标、构建函数和路径变换工具，样式文件 `styles/svg-icon.css`、`styles/weighted-svg-icon.css` 也一并删除。需要可换粗细的图标时改用 `IconNext`。和上游一致。

- [#772](https://github.com/astryx-vue/astryx-vue/pull/772) [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 新增 `useTablePrefetch`：用户看起来要打开 Table 的某一行时（指针停住、键盘焦点停住、按下）提前报告，方便页面预取这一行的数据。

- [#772](https://github.com/astryx-vue/astryx-vue/pull/772) [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - `ListInput` 升入 `@astryx-vue/core`，`@astryx-vue/lab` 不再导出它和它的类型，改从 core 引入：
  
  - 新增 `animatedLayout`：传入 `useAnimatedLayout({ containerRef })` 的句柄后，添加和删除走和 `List` 一样的布局动效（新记录入场，删掉的记录原地收起，后面的内容滑到新位置）；不传时列表立即变化。动效不推迟 `change`、焦点移动和播报。
  - 新增 `containerClass`/`containerStyle`（Field 外框）和 `controlClass`/`controlStyle`（放记录的 `role="group"` 元素）样式入口；根上写的 `class`、`style` 仍落在 Field 外框。
  - 不兼容变化：去掉已弃用的 `isReorderable` 和随它出现的 `type: 'reorder'` 改动，重排请传 `reorderable`，挪动只交给它的 `onReorder`；列的 `width` 改用 Table 的 `proportional()`、`pixel()` 返回的 `ColumnWidth`，不再导出 `ListInputColumnWidth`；`lab.css` 不再包含 ListInput 的样式，它随 core 的 `styles.css` 提供。

### Patch Changes

- [#772](https://github.com/astryx-vue/astryx-vue/pull/772) [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - ChatEmojiPicker 的表情网格只占一个 Tab 停靠点：按 Tab 只进网格一次，方向键移动焦点时停靠点跟着走，输入短名过滤之后网格里也仍然只有一个停靠点。`useGridFocus` 开启 `hasRovingTabIndex` 时，格子增删或禁用状态变化后会自动修好停靠点，原来的停靠点还在就继续保留。和上游一致。
- Updated dependencies [[`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208)]:
  - @astryx-vue/core@0.56.0

## 0.24.3

### Patch Changes

- Updated dependencies [[`53e36da`](https://github.com/astryx-vue/astryx-vue/commit/53e36da8787cc99df86a25b816109f5c3c95897a)]:
  - @astryx-vue/core@0.55.0

## 0.24.2

### Patch Changes

- Updated dependencies [[`d64ec50`](https://github.com/astryx-vue/astryx-vue/commit/d64ec50760fece88e0b0359f5492d8945299c9fc)]:
  - @astryx-vue/core@0.54.0

## 0.24.1

### Patch Changes

- Updated dependencies [[`402ac63`](https://github.com/astryx-vue/astryx-vue/commit/402ac633fc2d32d9ae4699e62caa5f472d702aec), [`402ac63`](https://github.com/astryx-vue/astryx-vue/commit/402ac633fc2d32d9ae4699e62caa5f472d702aec), [`402ac63`](https://github.com/astryx-vue/astryx-vue/commit/402ac633fc2d32d9ae4699e62caa5f472d702aec), [`402ac63`](https://github.com/astryx-vue/astryx-vue/commit/402ac633fc2d32d9ae4699e62caa5f472d702aec)]:
  - @astryx-vue/core@0.53.0

## 0.24.0

### Minor Changes

- [#760](https://github.com/astryx-vue/astryx-vue/pull/760) [`71ce32d`](https://github.com/astryx-vue/astryx-vue/commit/71ce32db49ad61e49846ec96c2d762bb9db6a878) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - `CommentPin`、`SelectableCardGroup`、`TransferList` 和 `TransferListSelector` 升入 `@astryx-vue/core`，`@astryx-vue/lab` 不再导出它们（`SelectableCardGroupItem` 一并移除），改从 core 引入：
  
  - `CommentPin` 和 `CommentUser` 一起从 core 导出。选中状态交还给你：`isSelected`、`defaultIsSelected` 和 `selectedChange` 换成只管外观的 `isHighlighted` 加 `click` 事件，按钮不再带 `aria-pressed`；`sm` 尺寸的头像改为 20px，禁用时只有 focus 和 blur 监听还会运行。
  - `SelectableCardGroup` 的成员直接用带 `value` 的 `SelectableCard`（`SelectableCard` 新增 `value`），并新增 `containerClass`/`containerStyle`、`controlClass`/`controlStyle`。单选组没有选中项时，卡片重渲染后仍只有一个 Tab 停靠点；组或卡片拒绝了一次原生勾选（方向键、读屏激活）时，原来选中的卡片保持勾选，Tab 仍停在它上面。卡片里的只读控件被点击或按空格，不再选中卡片。
  - 不兼容变化：core 仍导出 `selectableCardInputKey` 和 `SelectableCardInput` 类型，但形状变了：原来是普通的 `InjectionKey`、注入 `{ type, name, value }`，现在是按浮层分层的注入键（没有提供者时为 `null`），`SelectableCardInput` 改为 `{ inputType, inputName, submitName, isDisabled, isSelected(value), onMemberChange(value, isSelected) }`。它们是卡片组和成员卡片之间的内部约定，自己提供这个注入的代码要按新形状改写；要做卡片组，请直接用 `SelectableCardGroup`。
  - `TransferList` 等你的 `v-model` 体现出转移后才播报；被按的按钮因转移消失时，焦点留在同一栏；搜索无结果时播报无结果文案；没有分组的选项排在具名分组前面；只有无对应选项的值时「清空」不可用；面板高度上下限可用 CSS 变量调整。
  - `TransferListSelector` 新增 `container*`/`control*` 样式入口；`changeAction` 改为函数属性，每次提交后运行，返回的 Promise 落定之前触发器转圈。
  - `Avatar` 的数字尺寸新增 28。

### Patch Changes

- Updated dependencies [[`58a5692`](https://github.com/astryx-vue/astryx-vue/commit/58a56928596c5caae49e231fd424d6065b47f432), [`0ce92f2`](https://github.com/astryx-vue/astryx-vue/commit/0ce92f20829ddec768427213c7c3e75cf05190d3), [`c368779`](https://github.com/astryx-vue/astryx-vue/commit/c36877915b5456ed4d9b5696831bf2e5c2a5f189), [`c368779`](https://github.com/astryx-vue/astryx-vue/commit/c36877915b5456ed4d9b5696831bf2e5c2a5f189), [`71ce32d`](https://github.com/astryx-vue/astryx-vue/commit/71ce32db49ad61e49846ec96c2d762bb9db6a878), [`58a5692`](https://github.com/astryx-vue/astryx-vue/commit/58a56928596c5caae49e231fd424d6065b47f432), [`0076b72`](https://github.com/astryx-vue/astryx-vue/commit/0076b723db5d40c24979d4756c459ffae0c37c42), [`76eeb6c`](https://github.com/astryx-vue/astryx-vue/commit/76eeb6cdf0a98ab80e79dc1a237f65374bcd6c0b)]:
  - @astryx-vue/core@0.52.0

## 0.23.1

### Patch Changes

- [#746](https://github.com/astryx-vue/astryx-vue/pull/746) [`8a3cc79`](https://github.com/astryx-vue/astryx-vue/commit/8a3cc798da9104d4b5f203dee8ccff3378038af3) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - Comments 的评论头部变窄时，标为已解决或重新打开、添加回应、回复、复制链接会从末尾开始收进更多菜单；标为已解决或重新打开之后（包括从更多菜单里选的），焦点留在评论头部：交给替换上来的按钮，放不下时交给更多菜单按钮。
- Updated dependencies [[`c21238e`](https://github.com/astryx-vue/astryx-vue/commit/c21238e767ac3f676d3e74ff8c24a02bf16b74ac)]:
  - @astryx-vue/core@0.51.4

## 0.23.0

### Minor Changes

- [#744](https://github.com/astryx-vue/astryx-vue/pull/744) [`8d6294b`](https://github.com/astryx-vue/astryx-vue/commit/8d6294be09c090d3e9419a52a2a2c5da04a2710d) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - lab 新增 `useTableInfinityVirtualization` 和 `useTableInfinityMeasuredRows`：只读 Table 在两个方向上都能滚到浏览器布局上限之外，行高、列宽可以定长、按下标给出或按某一列量出，自绘的滚动条可以用键盘操作；core 的 Table 为此加了一个只给 lab 用的内部入口。

### Patch Changes

- [#742](https://github.com/astryx-vue/astryx-vue/pull/742) [`2f920ee`](https://github.com/astryx-vue/astryx-vue/commit/2f920eef25baa0cef0bd1ff2c26c39795c92cfc1) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 开了「减少动态效果」时，手机上 RefreshControl 松手和刷新结束改为通过列表副本交叉淡化，列表不再先淡出成空白再淡入（最多 1500 个元素，带读不出像素的 canvas 的列表照旧）。
- Updated dependencies [[`8d6294b`](https://github.com/astryx-vue/astryx-vue/commit/8d6294be09c090d3e9419a52a2a2c5da04a2710d), [`dc4e55a`](https://github.com/astryx-vue/astryx-vue/commit/dc4e55a898661d996053961b07c55280d6030897), [`343f9b9`](https://github.com/astryx-vue/astryx-vue/commit/343f9b9d9c9b6263cb571ae98b899850003734f9), [`c74ffe4`](https://github.com/astryx-vue/astryx-vue/commit/c74ffe488bec67acf5fd670f3e73e00f109761a7), [`2f920ee`](https://github.com/astryx-vue/astryx-vue/commit/2f920eef25baa0cef0bd1ff2c26c39795c92cfc1), [`2f920ee`](https://github.com/astryx-vue/astryx-vue/commit/2f920eef25baa0cef0bd1ff2c26c39795c92cfc1), [`2f920ee`](https://github.com/astryx-vue/astryx-vue/commit/2f920eef25baa0cef0bd1ff2c26c39795c92cfc1), [`2f920ee`](https://github.com/astryx-vue/astryx-vue/commit/2f920eef25baa0cef0bd1ff2c26c39795c92cfc1)]:
  - @astryx-vue/core@0.51.3

## 0.22.0

### Minor Changes

- [#741](https://github.com/astryx-vue/astryx-vue/pull/741) [`e1223eb`](https://github.com/astryx-vue/astryx-vue/commit/e1223ebf0e5901127d343d693ec5a90efb9d46a5) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 移除 `@astryx-vue/lab` 里已弃用的 `InfoTip`、`InfoTipProps`、`InfoTipSize` 转出口，请改从 `@astryx-vue/core`（或 `@astryx-vue/core/InfoTip`）导入；组件本身不变。

### Patch Changes

- Updated dependencies [[`e1223eb`](https://github.com/astryx-vue/astryx-vue/commit/e1223ebf0e5901127d343d693ec5a90efb9d46a5), [`e1223eb`](https://github.com/astryx-vue/astryx-vue/commit/e1223ebf0e5901127d343d693ec5a90efb9d46a5)]:
  - @astryx-vue/core@0.51.2

## 0.21.3

### Patch Changes

- Updated dependencies [[`e809bfe`](https://github.com/astryx-vue/astryx-vue/commit/e809bfe34bd5e0ddba8e9ad631ab0d519788a351)]:
  - @astryx-vue/core@0.51.0

## 0.21.2

### Patch Changes

- [#736](https://github.com/astryx-vue/astryx-vue/pull/736) [`c75e03f`](https://github.com/astryx-vue/astryx-vue/commit/c75e03f428b258eb5df5dab1c6aa917ddc0dd465) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 主题设了 `motion.reducedMotion: 'always'` 时，所有响应「减少动态效果」的组件样式和脚本都同样生效：旋转、滑动、过渡立即落定，浮层在手指操作下原地淡入，按压淡出、吸附翻页、标签栏回顶、3D 图表自动旋转等也不再只看系统设置。
- Updated dependencies [[`c75e03f`](https://github.com/astryx-vue/astryx-vue/commit/c75e03f428b258eb5df5dab1c6aa917ddc0dd465)]:
  - @astryx-vue/core@0.50.4

## 0.21.1

### Patch Changes

- [#734](https://github.com/astryx-vue/astryx-vue/pull/734) [`d15ba3d`](https://github.com/astryx-vue/astryx-vue/commit/d15ba3da9f37a2ee372b797685b9fc88f4ecd94e) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - ListInput 的行首重排手柄在粗指针下居中在自己的轨道里，手指的热区朝第一个字段伸得和行尾手柄一样远，整组留出热区伸到记录前面的那段。
- Updated dependencies [[`d15ba3d`](https://github.com/astryx-vue/astryx-vue/commit/d15ba3da9f37a2ee372b797685b9fc88f4ecd94e), [`d15ba3d`](https://github.com/astryx-vue/astryx-vue/commit/d15ba3da9f37a2ee372b797685b9fc88f4ecd94e)]:
  - @astryx-vue/core@0.50.3

## 0.21.0

### Minor Changes

- [#732](https://github.com/astryx-vue/astryx-vue/pull/732) [`c2da2d8`](https://github.com/astryx-vue/astryx-vue/commit/c2da2d8003440cf75f13a8533d0344358b4a3da0) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - Tour 改为以数据接收步骤：`steps` 传 `{ id, title, body, anchorRef, placement, alignment, showAction }` 数组，当前步骤用 `v-model:activeId` 由应用决定（`null` 时不显示），结束时发 `end`（带原因），锚点找不到时按 `missingAnchorBehavior` 居中、跳过或结束并发 `missingAnchor`。去掉 `TourStep` 组件和 `useTour`。气泡自带标题焦点、读屏播报、有遮罩时的焦点循环和结束后的焦点归还。

### Patch Changes

- Updated dependencies []:
  - @astryx-vue/core@0.50.2

## 0.20.0

### Minor Changes

- [#731](https://github.com/astryx-vue/astryx-vue/pull/731) [`522e5f8`](https://github.com/astryx-vue/astryx-vue/commit/522e5f8475aa2601dd58124955b7a8706f00a097) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - SelectableCardGroup 用 `type` 选单选或多选（替换 `selectionMode`，类型 `SelectableCardGroupSelectionMode` 改名 `SelectableCardGroupType`，根元素的 `data-selection-mode` 改为 `data-type`）；TransferList 和 TransferListSelector 的 `noResultsText` 改名 `emptySearchText`，另有 `#emptySearch` 插槽可以放链接或按钮；ListInput 的 `class`、`style` 落到字段外框，其余属性（含 `id`、`aria-*`）落到分组元素；TransferList 两栏的布局层不再是主题目标（`astryx-transfer-list-collection` 改为根块的元素类 `astryx-transfer-list__panels`）。

### Patch Changes

- [#731](https://github.com/astryx-vue/astryx-vue/pull/731) [`522e5f8`](https://github.com/astryx-vue/astryx-vue/commit/522e5f8475aa2601dd58124955b7a8706f00a097) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - ListInput 的增删要等绑定值真的变了才播报和移焦，用户已经把焦点移走时不再抢回；TransferListSelector 有改动在提交时，列表的增删、全部添加和清空仍可聚焦但标成忙碌，不改值也不播报。

## 0.19.0

### Minor Changes

- [#726](https://github.com/astryx-vue/astryx-vue/pull/726) [`e4887cc`](https://github.com/astryx-vue/astryx-vue/commit/e4887cc7ab99c0714c549026c12a8f605ac37075) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - DiffViewer 的文件折叠改用和 Banner、Collapsible 一样的 `collapsible`、`defaultIsOpen`、`v-model:isOpen`（替换 `isCollapsible`、`isCollapsed`、`defaultIsCollapsed` 和 `collapsedChange`）；CommentPin 支持非受控选中（`defaultIsSelected`、`v-model:isSelected`、`selectedChange`），参与者改用 Comments 的 `CommentUser`（`avatarSrc` 改为 `src`，`CommentUser.avatarUrl` 也改为 `src`），`size` 用 `ElementSize`，去掉 `isDimmed` 和 `isResolved`，哪些图钉显示由宿主决定。

### Patch Changes

- [#726](https://github.com/astryx-vue/astryx-vue/pull/726) [`e4887cc`](https://github.com/astryx-vue/astryx-vue/commit/e4887cc7ab99c0714c549026c12a8f605ac37075) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - DiffViewer 行号按钮至少有 24px 宽的按压范围、强制颜色下改动行仍有竖条、RTL 下折叠箭头镜像；MediaPlayer 开播前打开标记气泡或速度菜单时控件条不再消失；NavigationStack 在浏览器自己播过返回动画后不再滑第二次；LineClamp 出现在不动的鼠标下不再弹提示；线程外的 CommentComposer 让点击照常冒泡；选中的评论线程在强制颜色下也显示焦点环。

## 0.18.10

### Patch Changes

- Updated dependencies []:
  - @astryx-vue/core@0.50.0

## 0.18.9

### Patch Changes

- [#723](https://github.com/astryx-vue/astryx-vue/pull/723) [`79e7bc2`](https://github.com/astryx-vue/astryx-vue/commit/79e7bc23460d53e0bcb26dce460be79e20d9f46b) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - ListInput 和 TransferList 跟着 `createReorderable` 的 `handle` 选项摆放重排手柄：ListInput 的手柄可以放到第一个字段前面，默认只在记录悬停或聚焦时出现；TransferList 的手柄可以放在行首或只在悬停时出现，标签和删除按钮都不挪位置；两者都按新的 1rem 握把留出空间。
- Updated dependencies [[`f395729`](https://github.com/astryx-vue/astryx-vue/commit/f39572901a9647fe461eb68aef3644da5d41fcc7)]:
  - @astryx-vue/core@0.49.0

## 0.18.8

### Patch Changes

- Updated dependencies [[`f1b43d9`](https://github.com/astryx-vue/astryx-vue/commit/f1b43d99daf0e1847aaef68a25a7615e3b477f1c)]:
  - @astryx-vue/core@0.48.0

## 0.18.7

### Patch Changes

- [#716](https://github.com/astryx-vue/astryx-vue/pull/716) [`65f4624`](https://github.com/astryx-vue/astryx-vue/commit/65f4624313f531d507a965b83e2ba67492cb5b7a) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 文案目录跟进上游 v0.7.18：越南语译文补全；Thumbnail 的「标签 — 图片描述」、lab CommentComposer 斜杠菜单两行、lab Tour 的按钮与进度改由当前语言的文案给出（新增 `tourMessages`）；lab ListInput 不传 `itemName` 时用翻译好的名词，空状态不再给名词加复数词尾或冠词；图表提示框和隐藏数据表把空值读作「无数据」。
- Updated dependencies [[`65f4624`](https://github.com/astryx-vue/astryx-vue/commit/65f4624313f531d507a965b83e2ba67492cb5b7a)]:
  - @astryx-vue/core@0.47.0

## 0.18.6

### Patch Changes

- Updated dependencies [[`f6214e2`](https://github.com/astryx-vue/astryx-vue/commit/f6214e2d244073c5ff7874923dde2638a4ff5c49)]:
  - @astryx-vue/core@0.46.0

## 0.18.5

### Patch Changes

- Updated dependencies [[`2c4b7a6`](https://github.com/astryx-vue/astryx-vue/commit/2c4b7a61118290c892fc1fa491dc3c105ccb92a9), [`2c4b7a6`](https://github.com/astryx-vue/astryx-vue/commit/2c4b7a61118290c892fc1fa491dc3c105ccb92a9), [`2c4b7a6`](https://github.com/astryx-vue/astryx-vue/commit/2c4b7a61118290c892fc1fa491dc3c105ccb92a9), [`2c4b7a6`](https://github.com/astryx-vue/astryx-vue/commit/2c4b7a61118290c892fc1fa491dc3c105ccb92a9)]:
  - @astryx-vue/core@0.45.0

## 0.18.4

### Patch Changes

- Updated dependencies [[`7f8df3a`](https://github.com/astryx-vue/astryx-vue/commit/7f8df3a735ee9336d78ba5f950c00ec706e30075), [`7f8df3a`](https://github.com/astryx-vue/astryx-vue/commit/7f8df3a735ee9336d78ba5f950c00ec706e30075)]:
  - @astryx-vue/core@0.44.0

## 0.18.3

### Patch Changes

- [#705](https://github.com/astryx-vue/astryx-vue/pull/705) [`d7fbdab`](https://github.com/astryx-vue/astryx-vue/commit/d7fbdab2f769e163dd5af789758600111070a8b3) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - MediaPlayer 时间轴上带内容的标记，气泡（Popover）改为按需加载：标记按钮先画出来，气泡的代码加载好后再挂到按钮上，没有带内容标记的时间轴不带 Popover 的代码。
- Updated dependencies [[`f7c1a86`](https://github.com/astryx-vue/astryx-vue/commit/f7c1a86654c7fff8030a1684dc101a8b603e503b), [`56b84f5`](https://github.com/astryx-vue/astryx-vue/commit/56b84f57c774caa3796e9c3c181d6c95f01a56f0), [`f7c1a86`](https://github.com/astryx-vue/astryx-vue/commit/f7c1a86654c7fff8030a1684dc101a8b603e503b), [`56b84f5`](https://github.com/astryx-vue/astryx-vue/commit/56b84f57c774caa3796e9c3c181d6c95f01a56f0), [`56b84f5`](https://github.com/astryx-vue/astryx-vue/commit/56b84f57c774caa3796e9c3c181d6c95f01a56f0), [`56b84f5`](https://github.com/astryx-vue/astryx-vue/commit/56b84f57c774caa3796e9c3c181d6c95f01a56f0), [`f7c1a86`](https://github.com/astryx-vue/astryx-vue/commit/f7c1a86654c7fff8030a1684dc101a8b603e503b), [`56b84f5`](https://github.com/astryx-vue/astryx-vue/commit/56b84f57c774caa3796e9c3c181d6c95f01a56f0), [`d7fbdab`](https://github.com/astryx-vue/astryx-vue/commit/d7fbdab2f769e163dd5af789758600111070a8b3), [`56b84f5`](https://github.com/astryx-vue/astryx-vue/commit/56b84f57c774caa3796e9c3c181d6c95f01a56f0), [`f7c1a86`](https://github.com/astryx-vue/astryx-vue/commit/f7c1a86654c7fff8030a1684dc101a8b603e503b)]:
  - @astryx-vue/core@0.43.4

## 0.18.2

### Patch Changes

- [#691](https://github.com/astryx-vue/astryx-vue/pull/691) [`1f4c4ac`](https://github.com/astryx-vue/astryx-vue/commit/1f4c4acbb7fa717d0fdc227f3b9f0625e74b0e52) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - Comments 里「标记为已解决」和「重新打开」互相替换时，焦点交给替换上来的按钮。
- Updated dependencies [[`1f4c4ac`](https://github.com/astryx-vue/astryx-vue/commit/1f4c4acbb7fa717d0fdc227f3b9f0625e74b0e52), [`1f4c4ac`](https://github.com/astryx-vue/astryx-vue/commit/1f4c4acbb7fa717d0fdc227f3b9f0625e74b0e52), [`1f4c4ac`](https://github.com/astryx-vue/astryx-vue/commit/1f4c4acbb7fa717d0fdc227f3b9f0625e74b0e52), [`1f4c4ac`](https://github.com/astryx-vue/astryx-vue/commit/1f4c4acbb7fa717d0fdc227f3b9f0625e74b0e52), [`1f4c4ac`](https://github.com/astryx-vue/astryx-vue/commit/1f4c4acbb7fa717d0fdc227f3b9f0625e74b0e52), [`1f4c4ac`](https://github.com/astryx-vue/astryx-vue/commit/1f4c4acbb7fa717d0fdc227f3b9f0625e74b0e52), [`5528eca`](https://github.com/astryx-vue/astryx-vue/commit/5528eca1502c0328541793c6ac9ddd5a4e02cc4c), [`1f4c4ac`](https://github.com/astryx-vue/astryx-vue/commit/1f4c4acbb7fa717d0fdc227f3b9f0625e74b0e52), [`1f4c4ac`](https://github.com/astryx-vue/astryx-vue/commit/1f4c4acbb7fa717d0fdc227f3b9f0625e74b0e52), [`1f4c4ac`](https://github.com/astryx-vue/astryx-vue/commit/1f4c4acbb7fa717d0fdc227f3b9f0625e74b0e52)]:
  - @astryx-vue/core@0.43.2

## 0.18.1

### Patch Changes

- Updated dependencies [[`7091216`](https://github.com/astryx-vue/astryx-vue/commit/7091216e126a2a6f4469aee51c75d0004d52c8d1), [`44f9b4d`](https://github.com/astryx-vue/astryx-vue/commit/44f9b4dfc6232d52e7462825aac507d44ee679c0)]:
  - @astryx-vue/core@0.43.0

## 0.18.0

### Minor Changes

- [#692](https://github.com/astryx-vue/astryx-vue/pull/692) [`7b7ffba`](https://github.com/astryx-vue/astryx-vue/commit/7b7ffba4fceb79b2cf2b5d7fb94f4df34586556b) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 新增三个给 Table 配的数据源：`useTableServerPagination` 按服务端的编号分页加载并画出分页控件和加载状态；`useTableRowExpansionDataSource` 在行详情面板打开时加载内容；`useTableTreeDataSource` 在树形行展开时加载子行。三者都带加载中和失败重试的状态，并为读屏播报（上游 [#14000](https://github.com/astryx-vue/astryx-vue/issues/14000) [#14002](https://github.com/astryx-vue/astryx-vue/issues/14002) [#14003](https://github.com/astryx-vue/astryx-vue/issues/14003) [#14127](https://github.com/astryx-vue/astryx-vue/issues/14127)）。

### Patch Changes

- Updated dependencies [[`357e2af`](https://github.com/astryx-vue/astryx-vue/commit/357e2afb54c67594213b176532833e94dfa35624), [`77c4fea`](https://github.com/astryx-vue/astryx-vue/commit/77c4fea6f919db99d4a76e49179ff35af90a08e8), [`b43399a`](https://github.com/astryx-vue/astryx-vue/commit/b43399a1205b6fe984b7dd456d48089f4f8c9859)]:
  - @astryx-vue/core@0.42.6

## 0.17.1

### Patch Changes

- [#683](https://github.com/astryx-vue/astryx-vue/pull/683) [`2dd8526`](https://github.com/astryx-vue/astryx-vue/commit/2dd8526b3df32ce9cb8e82a630b580af895e34d2) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - Lab 改为和其他包一样发布到 npm 的 `latest` 标签，`npm install @astryx-vue/lab` 现在能装到最新版，不再需要写 `@canary`。组件仍是实验性质，API 可能在次版本之间变化。

## 0.17.0

### Minor Changes

- [#679](https://github.com/astryx-vue/astryx-vue/pull/679) [`994ae19`](https://github.com/astryx-vue/astryx-vue/commit/994ae19ea82f7b89e737a53502189148daad958a) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - DiffViewer 的 `language` 可以传语言值（单独引入的语言模块或 `createCodeLanguage` 做的自定义语言）；新增 `codeLanguages`，按文件名或扩展名推断这些语言。另外，c、cpp、sql、rust、kotlin、swift、go 文件也能自动推断出语言（上游 [#8489](https://github.com/astryx-vue/astryx-vue/issues/8489)）。

### Patch Changes

- Updated dependencies [[`994ae19`](https://github.com/astryx-vue/astryx-vue/commit/994ae19ea82f7b89e737a53502189148daad958a)]:
  - @astryx-vue/core@0.42.4

## 0.16.2

### Patch Changes

- [#675](https://github.com/astryx-vue/astryx-vue/pull/675) [`8114049`](https://github.com/astryx-vue/astryx-vue/commit/811404907f01b943606340f5e293cb7b514503f3) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - TabBar、TabBarMoreList、PageControl 自己引入样式表：只按需引入组件、不引 `lab.css` 时，标签栏和翻页小圆点也能正常显示。

## 0.16.1

### Patch Changes

- [#673](https://github.com/astryx-vue/astryx-vue/pull/673) [`d15175d`](https://github.com/astryx-vue/astryx-vue/commit/d15175da9a5a2e5a2ed38b78eac559609a2512d8) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - lab 覆盖 core 组件默认样式的几处规则不再依赖样式表的引入顺序：倍速按钮保持能放下「1.75×」的宽度，TransferList 条目保持 12px 左右内边距，即使 core 的样式在 lab 之后引入也一样。ListInput 的空状态改用紧凑空状态自带的上下内边距，和上游一致。宽度不超过 480px 的播放器里，静音按钮不再伸出播放器右边。

## 0.16.0

### Minor Changes

- [#669](https://github.com/astryx-vue/astryx-vue/pull/669) [`d9597eb`](https://github.com/astryx-vue/astryx-vue/commit/d9597ebdbd06824dac64ff6e91c7e007f97efbd1) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 新增 `PageControl`：翻页视图下的一排页码圆点，点按、拖动换页和长排窗口的手感照着 iOS 的 UIPageControl。

- [#669](https://github.com/astryx-vue/astryx-vue/pull/669) [`d9597eb`](https://github.com/astryx-vue/astryx-vue/commit/d9597ebdbd06824dac64ff6e91c7e007f97efbd1) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 新增 `useRefreshControl`：给 app 自己的滚动容器加下拉刷新，拉动、触发、松手回落和结束滑动的手感照着 iOS 的 UIRefreshControl。

- [#669](https://github.com/astryx-vue/astryx-vue/pull/669) [`d9597eb`](https://github.com/astryx-vue/astryx-vue/commit/d9597ebdbd06824dac64ff6e91c7e007f97efbd1) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 新增 `TabBar`、`TabBarItem` 和 `TabBarMoreList`：手机应用底部的浮动标签栏，选中透镜跟着手指抬起、拖动和落位，手感照着 iOS 26，标签超过五个时收进「更多」。

### Patch Changes

- Updated dependencies [[`d9597eb`](https://github.com/astryx-vue/astryx-vue/commit/d9597ebdbd06824dac64ff6e91c7e007f97efbd1), [`d9597eb`](https://github.com/astryx-vue/astryx-vue/commit/d9597ebdbd06824dac64ff6e91c7e007f97efbd1)]:
  - @astryx-vue/core@0.42.3

## 0.15.0

### Minor Changes

- [#656](https://github.com/astryx-vue/astryx-vue/pull/656) [`9683bc5`](https://github.com/astryx-vue/astryx-vue/commit/9683bc5eefeea3e0a18f7f6b0886d734d569481d) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 新增 `NavigationStack`、`NavigationScreen` 和 `useNavigationStack`：手机布局里一层层往里点的导航，推入、退出和滑动返回都照着 iOS 的手感，开启「减少动态效果」时改成淡入淡出。

### Patch Changes

- Updated dependencies [[`9683bc5`](https://github.com/astryx-vue/astryx-vue/commit/9683bc5eefeea3e0a18f7f6b0886d734d569481d)]:
  - @astryx-vue/core@0.42.2

## 0.14.0

### Minor Changes

- [#668](https://github.com/astryx-vue/astryx-vue/pull/668) [`7706b8e`](https://github.com/astryx-vue/astryx-vue/commit/7706b8edc091bb448ae554007a1c58b698a21929) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 新增实验组件 ChatVirtualizer：很长的聊天记录只渲染看得见的行，在底部时跟随新消息，往上翻后加载历史、行变高都不挪动正在读的那一行，也能挂到整页滚动上并在旋转屏幕时保持位置；core 新增文案 `chat.virtualizerLabel`。

### Patch Changes

- Updated dependencies [[`7706b8e`](https://github.com/astryx-vue/astryx-vue/commit/7706b8edc091bb448ae554007a1c58b698a21929)]:
  - @astryx-vue/core@0.42.1

## 0.13.1

### Patch Changes

- Updated dependencies [[`852bdbf`](https://github.com/astryx-vue/astryx-vue/commit/852bdbfa4dd4e2b5ab0003d5537e200eaf6fa547), [`90380bc`](https://github.com/astryx-vue/astryx-vue/commit/90380bcc5cde8902e107ba2fa1ab6479c59d1561), [`dab0232`](https://github.com/astryx-vue/astryx-vue/commit/dab0232a9b77719a6aa62d931954a22569fbde48)]:
  - @astryx-vue/core@0.42.0

## 0.13.0

### Minor Changes

- [#663](https://github.com/astryx-vue/astryx-vue/pull/663) [`87244ef`](https://github.com/astryx-vue/astryx-vue/commit/87244ef0c889446b8f0ba085b0326e66d06a4f63) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - `ListInput` 和 `TransferList` 改用 core `List` 的重排引擎，拖动手感和 `List` 一样：手指按住再拖、副本跟手、落点线、贴边自动滚动、松手后各行滑到新位置，点一下手柄进入键盘重排模式，读屏播报每次挪动。
  
  - `ListInput` 新增 `reorderable`：传 `useReorderable` 或 `createReorderable` 做的对象，挪动交给它的 `onReorder`。`isReorderable` 已弃用但仍可用，开发环境提示一次。
  - `ListInput` 每条记录的操作（删除和重排手柄）跟着记录的悬停或聚焦一起显出来，不显时照样占位，记录不会跳动；重排手柄在删除按钮后面。
  - `TransferList` 和 `TransferListSelector` 新增 `reorderable`，可以自己接管已选项的重排；不传时照旧用内置重排。整个列表禁用时，重排手柄仍可聚焦，提示为什么不能挪。
  - core 为 lab 导出 `unstable_ListReorderScope`、`unstable_useListReorderScope`、`unstable_adaptReorderable`、`unstable_reorderableOptions`，属于内部接口，可能随时变动。

### Patch Changes

- Updated dependencies [[`87244ef`](https://github.com/astryx-vue/astryx-vue/commit/87244ef0c889446b8f0ba085b0326e66d06a4f63)]:
  - @astryx-vue/core@0.41.1

## 0.12.1

### Patch Changes

- Updated dependencies [[`612e54b`](https://github.com/astryx-vue/astryx-vue/commit/612e54bb3e77845545a81ed2b18142b6039d1aef)]:
  - @astryx-vue/core@0.41.0

## 0.12.0

### Minor Changes

- [#657](https://github.com/astryx-vue/astryx-vue/pull/657) [`c88c676`](https://github.com/astryx-vue/astryx-vue/commit/c88c6761b00d2b98a23215a1308b02e618fbbdca) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 新增 `WeightedSVGIcon`：每个字重（300-700）带一张图的 SVG 图标，显示和周围文字字重对得上的那一张，粗体文字里的图标自己画粗的版本，不用传属性；`weight` 可以固定字重，`WeightedIconSprite` 加 `sprite` 让重复的图标只在页面上出现一次。附带 `buildWeightedIcon()`（相邻字重相同的图合成一层、只保留用得到的字重）、`registerWeightProbe()` 和 15 个演示图标 `weightedStarterIcons`。

### Patch Changes

- Updated dependencies [[`21f1c19`](https://github.com/astryx-vue/astryx-vue/commit/21f1c19715b8b7a9400ea089826e6c5fb1b8fef2), [`c88c676`](https://github.com/astryx-vue/astryx-vue/commit/c88c6761b00d2b98a23215a1308b02e618fbbdca), [`c88c676`](https://github.com/astryx-vue/astryx-vue/commit/c88c6761b00d2b98a23215a1308b02e618fbbdca), [`c88c676`](https://github.com/astryx-vue/astryx-vue/commit/c88c6761b00d2b98a23215a1308b02e618fbbdca)]:
  - @astryx-vue/core@0.40.0

## 0.11.6

### Patch Changes

- Updated dependencies [[`80d3280`](https://github.com/astryx-vue/astryx-vue/commit/80d3280dbb0aafafce7a4c22a9797c3573661f13), [`80d3280`](https://github.com/astryx-vue/astryx-vue/commit/80d3280dbb0aafafce7a4c22a9797c3573661f13)]:
  - @astryx-vue/core@0.39.0

## 0.11.5

### Patch Changes

- [#654](https://github.com/astryx-vue/astryx-vue/pull/654) [`dff2d91`](https://github.com/astryx-vue/astryx-vue/commit/dff2d9152f247971094d989cce222ceb91701d33) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - `ListInput` 和 `TransferList` 的重排手柄上，双指捏合现在也能缩放页面；单指拖动照旧是重排。
- Updated dependencies [[`7334333`](https://github.com/astryx-vue/astryx-vue/commit/73343337fa497d3bf4b9f813e1c89f9921ffd5f0), [`a8ff6f5`](https://github.com/astryx-vue/astryx-vue/commit/a8ff6f57ef576333c7b547fc29d9da6b54c4e66d)]:
  - @astryx-vue/core@0.38.0

## 0.11.4

### Patch Changes

- Updated dependencies [[`ab6ebe1`](https://github.com/astryx-vue/astryx-vue/commit/ab6ebe14956ea4157041898935efd65bf0cce9ac)]:
  - @astryx-vue/core@0.37.0

## 0.11.3

### Patch Changes

- Updated dependencies [[`e31a91c`](https://github.com/astryx-vue/astryx-vue/commit/e31a91cbb23b0032eb60e2ff75895b246206af04), [`e31a91c`](https://github.com/astryx-vue/astryx-vue/commit/e31a91cbb23b0032eb60e2ff75895b246206af04), [`e31a91c`](https://github.com/astryx-vue/astryx-vue/commit/e31a91cbb23b0032eb60e2ff75895b246206af04)]:
  - @astryx-vue/core@0.36.0

## 0.11.2

### Patch Changes

- Updated dependencies [[`0911d08`](https://github.com/astryx-vue/astryx-vue/commit/0911d088d7f71af5fd7f5bf48b63104d430372c6), [`0d0e09b`](https://github.com/astryx-vue/astryx-vue/commit/0d0e09b647f4a538d85896ab78c1bb9550b90e37), [`9a902a4`](https://github.com/astryx-vue/astryx-vue/commit/9a902a4ec8cd9f176ce1d93d862af6f7eb820f61)]:
  - @astryx-vue/core@0.35.0

## 0.11.1

### Patch Changes

- Updated dependencies [[`2243356`](https://github.com/astryx-vue/astryx-vue/commit/22433567c3f9e208c9891c602cc4a3fcebfb7c5c), [`3da104c`](https://github.com/astryx-vue/astryx-vue/commit/3da104caa55b576f143ce968f729152b2aee78ff), [`d446b57`](https://github.com/astryx-vue/astryx-vue/commit/d446b570465a4175a84e3b2094e5d35c03c3a049), [`818a388`](https://github.com/astryx-vue/astryx-vue/commit/818a38871c0afc3e78ccb487f8d737a33ec3af49), [`ec357d0`](https://github.com/astryx-vue/astryx-vue/commit/ec357d061efa91437a1ed9a852108164a92255f7)]:
  - @astryx-vue/core@0.34.0

## 0.11.0

### Minor Changes

- [#628](https://github.com/astryx-vue/astryx-vue/pull/628) [`525503e`](https://github.com/astryx-vue/astryx-vue/commit/525503e04317d955791dc8a05906940e216e7828) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 实验包新增 SelectableCardGroup：单选时是一个单选组（卡片是同名的原生单选框、整组一个 Tab 停靠点、再点已选的卡不会取消），多选时是一组复选框。TransferList 和 TransferListSelector 新增 `isDisabled`：禁用后所有搬运、排序、清空、全部添加和搜索都不可用，但行上的按钮和搜索框仍可聚焦，选项自己的限制说明也不再出现。文档站为 ListInput 补了三个示例。

### Patch Changes

- Updated dependencies [[`525503e`](https://github.com/astryx-vue/astryx-vue/commit/525503e04317d955791dc8a05906940e216e7828)]:
  - @astryx-vue/core@0.33.1

## 0.10.4

### Patch Changes

- Updated dependencies [[`3bafa56`](https://github.com/astryx-vue/astryx-vue/commit/3bafa56870e9f491c9f0cb4be4a84232773d61ea)]:
  - @astryx-vue/core@0.33.0

## 0.10.3

### Patch Changes

- Updated dependencies [[`e502448`](https://github.com/astryx-vue/astryx-vue/commit/e502448b10848a3752c9f5f41fd3f3af79e69e72)]:
  - @astryx-vue/core@0.32.0

## 0.10.2

### Patch Changes

- Updated dependencies [[`a23cb50`](https://github.com/astryx-vue/astryx-vue/commit/a23cb50279f130df2b3ef4fb83cdaa5b9dfb3663)]:
  - @astryx-vue/core@0.31.0

## 0.10.1

### Patch Changes

- Updated dependencies [[`7b1e341`](https://github.com/astryx-vue/astryx-vue/commit/7b1e3418e31dcafd7574ab8f895877ce49fe8ca3)]:
  - @astryx-vue/core@0.30.0

## 0.10.0

### Minor Changes

- [#612](https://github.com/astryx-vue/astryx-vue/pull/612) [`6fbb2b5`](https://github.com/astryx-vue/astryx-vue/commit/6fbb2b5fb62da1ee0f38d021d0b090f5cad52381) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 移除 lab 的 `MobileTokenizer`（连同它的样式、文档和示例）。手机上的多选输入请改用 core 的 `Tokenizer`：它默认 `presentation="adaptive"`，在紧凑触屏上自动换成底部弹层，草稿编辑、放弃确认、拖动收起搜索都已经内置。`MobileTokenizer` 顺带导出的 `SearchableItem`、`SearchSource` 类型也一并移除，请从 `@astryx-vue/core` 引入。

### Patch Changes

- Updated dependencies [[`ab1fac0`](https://github.com/astryx-vue/astryx-vue/commit/ab1fac025296f8cf7718c4fa9fd16b6bd30b1453)]:
  - @astryx-vue/core@0.29.0

## 0.9.5

### Patch Changes

- Updated dependencies [[`5d52498`](https://github.com/astryx-vue/astryx-vue/commit/5d52498bb80eb41ed2c29e73af37b91ca8483afa)]:
  - @astryx-vue/core@0.28.0

## 0.9.4

### Patch Changes

- Updated dependencies [[`89336db`](https://github.com/astryx-vue/astryx-vue/commit/89336db6111042c8304e548fd913d55ada404b05), [`8890c87`](https://github.com/astryx-vue/astryx-vue/commit/8890c87dff026c5e2d883fec12ee3db97335ad96)]:
  - @astryx-vue/core@0.27.0

## 0.9.3

### Patch Changes

- Updated dependencies [[`ec208da`](https://github.com/astryx-vue/astryx-vue/commit/ec208dae73420d8a2d053b238b5b6dde01c8c960), [`33cec03`](https://github.com/astryx-vue/astryx-vue/commit/33cec037092f04970b22a9265f365660f88c95a7), [`57250a9`](https://github.com/astryx-vue/astryx-vue/commit/57250a95eac0080bc86f795d96e5daf2b50dc0b0), [`500b7bb`](https://github.com/astryx-vue/astryx-vue/commit/500b7bb7ccab6c36627ae837180dbbe8f75b0f5c), [`d4a40a6`](https://github.com/astryx-vue/astryx-vue/commit/d4a40a6b1c2dc0bf5b3073f1786c2f2eb6a41a9c), [`c66168c`](https://github.com/astryx-vue/astryx-vue/commit/c66168c00e9f06435ae85cf4e170e7d178ca54bb), [`627d55a`](https://github.com/astryx-vue/astryx-vue/commit/627d55a2bd93c04b03009fbf92783f5de983d615), [`ee32ea2`](https://github.com/astryx-vue/astryx-vue/commit/ee32ea2a72a6a69f76fee6b511bdea0c5ff29793)]:
  - @astryx-vue/core@0.26.0

## 0.9.2

### Patch Changes

- Updated dependencies [[`996b581`](https://github.com/astryx-vue/astryx-vue/commit/996b58189e8e9764c33a6ea450b906f27563d521), [`1cd234e`](https://github.com/astryx-vue/astryx-vue/commit/1cd234e37cf1b8adfbcb4bbb1fd8ed57e2953c9d), [`9c99822`](https://github.com/astryx-vue/astryx-vue/commit/9c99822375b82404b48b2e93a01a5cbf666e78a5)]:
  - @astryx-vue/core@0.25.0

## 0.9.1

### Patch Changes

- Updated dependencies [[`d700d0d`](https://github.com/astryx-vue/astryx-vue/commit/d700d0dc97ad83056d72fa10a8985e1964b16854), [`8a56364`](https://github.com/astryx-vue/astryx-vue/commit/8a56364b5c1892ec4af4dc6736e4fe08edaa5ad2)]:
  - @astryx-vue/core@0.24.0

## 0.9.0

### Minor Changes

- [#585](https://github.com/astryx-vue/astryx-vue/pull/585) [`b4c1246`](https://github.com/astryx-vue/astryx-vue/commit/b4c124601db95576e89bd372cb3a35f0f30bbe57) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - `InternationalizationProvider` 新增 `calendar`，可以选波斯历、希伯来历、伊斯兰历、佛历、和历、农历等历法：`Calendar` 按这个历法排月份、翻月和写日期（也可以用组件自己的 `calendar` 属性），`Timestamp`、`PowerSearch` 和实验室的 `Schedule` 按它写日期，`useLocale()` 返回当前的 `calendar`；值始终是公历日期，不设时仍是公历。`fa-IR`、`th-TH` 等默认历法不是公历的语言下，公历日历的标题和读屏名字不再混进别的历法。

### Patch Changes

- Updated dependencies [[`b4c1246`](https://github.com/astryx-vue/astryx-vue/commit/b4c124601db95576e89bd372cb3a35f0f30bbe57), [`cb9b686`](https://github.com/astryx-vue/astryx-vue/commit/cb9b686abf974dc69c59b61072cc77aa4008cb75), [`09ce82c`](https://github.com/astryx-vue/astryx-vue/commit/09ce82c05935e677b00f8c301e877ce7817fa930), [`e54c2eb`](https://github.com/astryx-vue/astryx-vue/commit/e54c2ebe572c5fb88343175f9f0c67c56999d197)]:
  - @astryx-vue/core@0.23.0

## 0.8.7

### Patch Changes

- Updated dependencies [[`4659181`](https://github.com/astryx-vue/astryx-vue/commit/46591818f1f678ac81b6cf86a847cf8929008103)]:
  - @astryx-vue/core@0.22.0

## 0.8.6

### Patch Changes

- Updated dependencies [[`6e36420`](https://github.com/astryx-vue/astryx-vue/commit/6e36420c236439f2e81584d905501be1b63d79c3)]:
  - @astryx-vue/core@0.21.0

## 0.8.5

### Patch Changes

- Updated dependencies [[`4c7b227`](https://github.com/astryx-vue/astryx-vue/commit/4c7b2277f9643201e9c37a39856941b821142dd4)]:
  - @astryx-vue/core@0.20.0

## 0.8.4

### Patch Changes

- Updated dependencies [[`dbc08b8`](https://github.com/astryx-vue/astryx-vue/commit/dbc08b8abccd4b06c24d1be3771a679801bea68f), [`427fe3c`](https://github.com/astryx-vue/astryx-vue/commit/427fe3c616eca359f46cf20dbe13d6965e3e9d16), [`eca17f2`](https://github.com/astryx-vue/astryx-vue/commit/eca17f24b65bd2e4860f223d687f0b6c12a93b1b)]:
  - @astryx-vue/core@0.19.0

## 0.8.3

### Patch Changes

- Updated dependencies [[`3482ec8`](https://github.com/astryx-vue/astryx-vue/commit/3482ec86f1a322a9fea811d67d456166e0378986), [`8f246ae`](https://github.com/astryx-vue/astryx-vue/commit/8f246ae8499d5cd9b1ac56db6e9ee441a2a5fc9a)]:
  - @astryx-vue/core@0.18.0

## 0.8.2

### Patch Changes

- Updated dependencies [[`a9ae1a0`](https://github.com/astryx-vue/astryx-vue/commit/a9ae1a0767b1781ec2af2333b0fc50f07f218b56), [`b272df5`](https://github.com/astryx-vue/astryx-vue/commit/b272df56af84a0ad60f9044a3c582221e7f4c52b), [`815fd22`](https://github.com/astryx-vue/astryx-vue/commit/815fd22cd455f3bf03ecfee74ee1d5260c925c4f)]:
  - @astryx-vue/core@0.17.0

## 0.8.1

### Patch Changes

- [#562](https://github.com/astryx-vue/astryx-vue/pull/562) [`ec3af5c`](https://github.com/astryx-vue/astryx-vue/commit/ec3af5c924db1ebacac17989d949690138b1643f) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - VideoPlayer renders on the server without throwing `HTMLVideoElement is not defined`.
- Updated dependencies [[`a12067c`](https://github.com/astryx-vue/astryx-vue/commit/a12067c18293f163990c985818406cae013a8a07)]:
  - @astryx-vue/core@0.16.4

## 0.8.0

### Minor Changes

- [#555](https://github.com/astryx-vue/astryx-vue/pull/555) [`dbc9306`](https://github.com/astryx-vue/astryx-vue/commit/dbc9306ec28100b5047e68c11ed75953c543a5c4) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 新增 `MediaPlayer` 和一组媒体控件（播放、跳转、时间轴、时间、音量、速度、字幕、全屏）以及 `useMediaPlayer`，可以用浏览器原生的视频、音频元素拼出跟随主题的播放器，带键盘快捷键和读屏播报。

- [#559](https://github.com/astryx-vue/astryx-vue/pull/559) [`7ed451a`](https://github.com/astryx-vue/astryx-vue/commit/7ed451a060c037b9f232ea72d927d9428a707b2a) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 新增现成的 `VideoPlayer` 和 `AudioPlayer`。`VideoPlayer` 的控件浮在画面上的毛玻璃条里，空闲时自动藏起，字幕摆在控件条上方，播放器宽度不超过 360px 时控件条变紧凑；`AudioPlayer` 带封面、标题、快退快进、速度和可选的上一首、下一首，播放时把信息交给系统的媒体控制。

### Patch Changes

- [#560](https://github.com/astryx-vue/astryx-vue/pull/560) [`ff7e351`](https://github.com/astryx-vue/astryx-vue/commit/ff7e351750a0b9844fdfe6ef22cf191c057a0c65) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - CodeEditor keeps the caret where you type instead of jumping to the start after each change. The Tour backdrop now covers the whole page, including fixed headers outside the tour's container.
- Updated dependencies [[`2851fe3`](https://github.com/astryx-vue/astryx-vue/commit/2851fe345c0e0d9daeb1601325bac102aa5f2ed5)]:
  - @astryx-vue/core@0.16.3

## 0.7.8

### Patch Changes

- [#558](https://github.com/astryx-vue/astryx-vue/pull/558) [`cca2f63`](https://github.com/astryx-vue/astryx-vue/commit/cca2f63cb015d86a4b122ebc87d11c5958e940ec) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - TransferList and ListInput show a single drop indicator line while dragging, instead of two.
- Updated dependencies [[`b9dc365`](https://github.com/astryx-vue/astryx-vue/commit/b9dc36576e535848f53b0f25f4602fe38a89c213)]:
  - @astryx-vue/core@0.16.2

## 0.7.7

### Patch Changes

- [#556](https://github.com/astryx-vue/astryx-vue/pull/556) [`68cac05`](https://github.com/astryx-vue/astryx-vue/commit/68cac056a700ba83d73a4c0207c76a20733b617d) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - The Tour callout stays invisible until it is placed next to its target, so it no longer flashes in the top-left corner when a tour starts or moves to another step.
- Updated dependencies [[`68cac05`](https://github.com/astryx-vue/astryx-vue/commit/68cac056a700ba83d73a4c0207c76a20733b617d)]:
  - @astryx-vue/core@0.16.1

## 0.7.6

### Patch Changes

- [#551](https://github.com/astryx-vue/astryx-vue/pull/551) [`94beb19`](https://github.com/astryx-vue/astryx-vue/commit/94beb198da3a3a3452eeba6932261f045e101c50) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - DiffViewer 对齐原版样式：去掉列头多余的框线，增删行底色改用背景图层（吸顶行号列也能着色），竖条标记改成实线／虚线条纹；DialogHeroHeader 的关闭按钮稳定浮在媒体区右上角。

## 0.7.5

### Patch Changes

- [#550](https://github.com/astryx-vue/astryx-vue/pull/550) [`d27092a`](https://github.com/astryx-vue/astryx-vue/commit/d27092a9f35a07901650fe9100b60dbdadbf86f4) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 读屏播报：同一帧里播报的多条消息按顺序连在一起念，一模一样的重复只念一次，空消息连同还没念的一起清掉；`useAnnounce` 新增 `hasReplace` 选项，让每次按键都重说一遍的状态（MultiSelector、CommandPalette 的搜索状态）只念最新一条；Selector、MultiSelector 的结果播报会收回还没念出去的「加载中」，TextInput、TextArea 的加载圈改为装饰、忙碌由输入框自己念一次；原生模态对话框打开时，播报写进那个对话框自己的区域；EmptyState 的根不再是 live 区域，页面加载后才出现或文字之后变了才播报一次。复制：`useClipboard` 新增 `isFailed`、`announceFailure`、`onError`，CodeBlock 新增 `copyFailedLabel` 和 `copyError` 事件，复制失败时按钮变叉并用 assertive 播报，Timestamp、评论链接和富文本代码块同样；`useOverflow` 新增 `gapToken`、`renderedGap`、`inlineBounds`。其余：可滚动的 LayoutContent、LayoutPanel、StackItem 溢出时是有名字的 group，AppShell 的 `fill` 主区域溢出时成为键盘停靠点；锁滚动在触屏上取消没人接的单指拖动并关掉页面回弹；TreeList 收起时焦点回到行；Selector、MultiSelector 键盘移到的高亮选项画焦点环；强制配色下聚焦的菜单行可见；`useImageMode` 在区域数值变化时重新采样；Calendar 今天在接管服务端 HTML 之后才读，服务端和浏览器不同日期也不再对不上；`useMediaQuery` 每条查询只挂一个监听。
- Updated dependencies [[`d27092a`](https://github.com/astryx-vue/astryx-vue/commit/d27092a9f35a07901650fe9100b60dbdadbf86f4), [`9f4cd31`](https://github.com/astryx-vue/astryx-vue/commit/9f4cd3181d8e390437b3f23b766525e3395d0c22)]:
  - @astryx-vue/core@0.16.0

## 0.7.4

### Patch Changes

- Updated dependencies [[`0dab467`](https://github.com/astryx-vue/astryx-vue/commit/0dab467a81ac4130ac5f33511c69c9fa0b3b30e7), [`b17b492`](https://github.com/astryx-vue/astryx-vue/commit/b17b4922330c59dec2eb8973615848aa1b22e63f)]:
  - @astryx-vue/core@0.15.0

## 0.7.3

### Patch Changes

- Updated dependencies [[`2f825cd`](https://github.com/astryx-vue/astryx-vue/commit/2f825cdf9c5c41cd4de6ab097ab28ee6665ad65e)]:
  - @astryx-vue/core@0.14.0

## 0.7.2

### Patch Changes

- Updated dependencies [[`fe992ac`](https://github.com/astryx-vue/astryx-vue/commit/fe992ac67b9b112c3685be0b249ab42dfbb670fc), [`d2849f1`](https://github.com/astryx-vue/astryx-vue/commit/d2849f15a3059c03dab71271bc64e5811fd766ec)]:
  - @astryx-vue/core@0.13.0

## 0.7.1

### Patch Changes

- Updated dependencies [[`b74909f`](https://github.com/astryx-vue/astryx-vue/commit/b74909fc6e89b8cf365eb9ce41cda4178c69cc99), [`083cd85`](https://github.com/astryx-vue/astryx-vue/commit/083cd85c3e72ee76353719f81598895b13707072)]:
  - @astryx-vue/core@0.12.0

## 0.7.0

### Minor Changes

- [#536](https://github.com/astryx-vue/astryx-vue/pull/536) [`bf97b13`](https://github.com/astryx-vue/astryx-vue/commit/bf97b13f85a406f7e637a8f5b4977546504e28aa) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 实验包新增 CircleCheckIndicator（iOS 的多选圆圈，在主题里映射到 `checkbox` 后所有复选框都画成圆圈，鼠标、触控笔按下时按压色立刻画在圆圈上）和 DialogHeroHeader（标题上方铺满媒体、关闭按钮浮在媒体上的对话框页头）；core 公开 `useDialogContext`，让自己画对话框页头的组件读到标题约定。

### Patch Changes

- Updated dependencies [[`bf97b13`](https://github.com/astryx-vue/astryx-vue/commit/bf97b13f85a406f7e637a8f5b4977546504e28aa)]:
  - @astryx-vue/core@0.11.0

## 0.6.8

### Patch Changes

- [#535](https://github.com/astryx-vue/astryx-vue/pull/535) [`3cf0198`](https://github.com/astryx-vue/astryx-vue/commit/3cf01987b8851556dd83c5f4a42a44ee3daa0555) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 实验包 DiffViewer：`createDiffFile` 在线性内存里逐行比较最多 10,000 行改动，更大的改动在片段上标 `isReplacedBlock`；DiffViewer 把整块替换和改动超过 2,000 行的文件折在「Large change: N lines」后面，点 Show full diff 展开，折叠会藏住批注时一开始就展开。

## 0.6.7

### Patch Changes

- [#532](https://github.com/astryx-vue/astryx-vue/pull/532) [`41a3277`](https://github.com/astryx-vue/astryx-vue/commit/41a32773b15cdbc36962d70c6bbb75c89394ac9e) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 实验包：CircularProgress 改为合成线程上转动的圆弧，页面忙时进度变化也不会卡住，不确定状态和加载圈一样转，所有变体共用浅色轨道、禁用时整圈半透明；Tour 的说明框改成非模态区域，可以指向任何元素，按目标或页面不再结束引导，Escape 报告 `escape`，结束后把焦点还回去；CodeEditor 在从右到左的页面里代码保持从左到右；Schedule 的加载提示改走共享播报通道。

## 0.6.6

### Patch Changes

- Updated dependencies []:
  - @astryx-vue/core@0.10.0

## 0.6.5

### Patch Changes

- [#524](https://github.com/astryx-vue/astryx-vue/pull/524) [`1c4d3db`](https://github.com/astryx-vue/astryx-vue/commit/1c4d3dba2a2d4f2862fe4c2dfc5001301d44958e) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - `EmojiPicker` 遇到 `key` 为 `Process` 的按键也当作输入法组字，方向键和 Enter 留给候选框，和 core 的判断一致。

## 0.6.4

### Patch Changes

- [#522](https://github.com/astryx-vue/astryx-vue/pull/522) [`37d0df4`](https://github.com/astryx-vue/astryx-vue/commit/37d0df4b4e16b31b14bf47cc52f3be2ac44d8586) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - lab 的组件打包时只带自己用到的文案；ListInput 在第一条或最后一条上继续按方向键时，读屏会念出“已经在最前/最后”的提示，不再念出文案键名。

## 0.6.3

### Patch Changes

- [#520](https://github.com/astryx-vue/astryx-vue/pull/520) [`40d7a78`](https://github.com/astryx-vue/astryx-vue/commit/40d7a782e6a420ce21a3d9d2d8fe1dc6b2fd0162) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 公开 `useComponentMessages` 和各组件的内置文案（如 `tableMessages`、`codeBlockMessages`），自己的组件可以只取用到的几组文案。富文本编辑器改用它，打包时不再带上全部组件的文案。
- Updated dependencies [[`40d7a78`](https://github.com/astryx-vue/astryx-vue/commit/40d7a782e6a420ce21a3d9d2d8fe1dc6b2fd0162)]:
  - @astryx-vue/core@0.9.0

## 0.6.2

### Patch Changes

- Updated dependencies [[`76d1bb6`](https://github.com/astryx-vue/astryx-vue/commit/76d1bb68afc03cd54a727b22e8932ec8217862cb)]:
  - @astryx-vue/core@0.8.0

## 0.6.1

### Patch Changes

- [#517](https://github.com/astryx-vue/astryx-vue/pull/517) [`3d1eb56`](https://github.com/astryx-vue/astryx-vue/commit/3d1eb56dd9c087bad55a31afffa709929b896dd0) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 状态色按所在的底分成几种角色，组件各取其一：
  
  - `defineTheme` 做的主题只写了状态底色（或改了表面色、`--color-on-dark` / `--color-on-light`）时，会按主题自己的颜色算出没写的 `--color-on-<状态>`、`--color-text-<状态>`、`--color-on-<状态>-muted`，图标和边框角色跟着文字色走；Badge、StatusDot、输入框、图标等组件变量也在这个主题里跟着换。算出来的变量名记在 `theme.derivedTokens`。新增 `STATUS_COLOR_DEFAULTS`，和默认主题 CSS 里的状态色一致。
  - `Icon` 新增 `color="info"`。各主题里 `Icon` 的 success / warning / error 颜色、Stepper 的状态图标改用图标角色；默认主题下成功图标从 `#00490B` 变为 `#2F7D33`。
  - 输入框的状态边框改用边框角色，表单状态提示的文字改用浅底内容色；默认主题下浅色模式的警告边框从 `#FFCE2F` 变为 `[#836700](https://github.com/astryx-vue/astryx-vue/issues/836700)`。
  - 默认主题的 StatusDot 用实心状态底色，图标用对应的 on 角色；头像状态点的图标也用 on 角色。
  - 聊天输入框状态条的文字和图标改用浅底内容色；菜单里的危险操作、TextArea 和富文本编辑器超出字数的计数、未读分隔线标签、lab 里 Stat、CircularProgress、LogStream、SVGIcon 的状态色改用文字或图标角色。
  - 强制配色模式下，Badge、StatusDot、进度条填充、步骤条数字徽标、聊天输入框状态条、列表滑动的危险操作都补一圈边，形状不会消失。
  
  想保留某个组件原来的颜色，在主题里写上对应的角色即可，比如把 `--color-icon-success` 设成原来的值。
- Updated dependencies [[`c7035a1`](https://github.com/astryx-vue/astryx-vue/commit/c7035a1463495c9fbafc4823bedb4c5e2d082aa2), [`3d1eb56`](https://github.com/astryx-vue/astryx-vue/commit/3d1eb56dd9c087bad55a31afffa709929b896dd0)]:
  - @astryx-vue/core@0.7.29

## 0.6.0

### Minor Changes

- [#511](https://github.com/astryx-vue/astryx-vue/pull/511) [`45613e7`](https://github.com/astryx-vue/astryx-vue/commit/45613e74ed0302b63bfb56e5e2172a4bafbf94bb) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 新增 LineClamp：把任意内容（混合的行内内容、嵌套元素）截成固定行数，结尾带省略号，自己不加字体和颜色。截断时第一次悬停、轻点或键盘聚焦才挂提示，用提示显示全文，截断的根元素是 Tab 停靠点；被裁掉那几行里的链接等可聚焦元素会标成 `inert`，重新露出来时还原，不改写你自己的 `tabindex`、`aria-hidden` 和 `inert`。

### Patch Changes

- [#505](https://github.com/astryx-vue/astryx-vue/pull/505) [`6fc4715`](https://github.com/astryx-vue/astryx-vue/commit/6fc471578ecb89aa5cdd4c0c5c6751273bbb02cf) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - Text、Heading 的截断测量和截断提示跟进上游。
  
  - 截断的 Text / Heading 不再随文字挂一个关着的提示层，等第一次悬停、轻点或键盘聚焦才挂；挂上后照常回应那次交互（悬停等延迟、轻点立刻打开）。之前每个截断元素都带着 `aria-describedby` 和一个隐藏的提示层，现在交互前都没有。
  - 截断测量改用全页共用的 ResizeObserver，第一次测量在浏览器排版之后进行，挂载一长串截断文字时不再逐个强制排版。
  - 新增从 `@astryx-vue/core/Text` 导出的 `useTruncation`，自己的组件也能「截断时才显示全文提示」。
  - 不截断的 Text / Heading 里，比一行还长的串（URL、ID）会换行，不再撑出横向滚动；用 `overflow-wrap: anywhere` 换行的内置容器（Banner、Toast、FieldStatus 等）里的文字跟着用 anywhere，浮层里回到 break-word。
  - Heading 没写 `level`、或不是 1–6 时按 2 级渲染并在开发时警告，不再渲染出无效的标签；调用方自己写的 `aria-level` 优先于 `accessibilityLevel`。
  - Tooltip 轻点触发器里的文本框时只让它获得焦点，不开也不关提示。
  - Button 的标签被行宽截短时，键盘聚焦就在提示里显示完整标签；表头单元格的标题被截短时，键盘聚焦到单元格里的排序按钮也一样。这两种提示不加描述，读屏只读一遍名称。
  
  CLI 内置的组件文档跟着更新了 Text、Heading、Button 的说明。
- Updated dependencies [[`cc73651`](https://github.com/astryx-vue/astryx-vue/commit/cc73651813d0dc905150a67a8d4377f8f5f882d8), [`90a7127`](https://github.com/astryx-vue/astryx-vue/commit/90a7127a47057e379ff9255cf00c7fe4cee09a79), [`45b95b5`](https://github.com/astryx-vue/astryx-vue/commit/45b95b5ffc4b0c6d3faf8bdf7de1b9f59cfa5f51), [`ce2bfa4`](https://github.com/astryx-vue/astryx-vue/commit/ce2bfa4602747acbafa5e91108be1b755003e041), [`ca023d0`](https://github.com/astryx-vue/astryx-vue/commit/ca023d06a64172f5a17a4f6fc0ecdf233c9b352f), [`d94de78`](https://github.com/astryx-vue/astryx-vue/commit/d94de78d16484142ef7642d410b060e59deec27c), [`6fc4715`](https://github.com/astryx-vue/astryx-vue/commit/6fc471578ecb89aa5cdd4c0c5c6751273bbb02cf), [`473ae5a`](https://github.com/astryx-vue/astryx-vue/commit/473ae5a6c8b9471ac1bcd267760058ad38c89338), [`4e7767f`](https://github.com/astryx-vue/astryx-vue/commit/4e7767f0707c19e4208b003e5f4e767ede363848)]:
  - @astryx-vue/core@0.7.26

## 0.5.4

### Patch Changes

- [#496](https://github.com/astryx-vue/astryx-vue/pull/496) [`6a92b59`](https://github.com/astryx-vue/astryx-vue/commit/6a92b59f5baf06d67147403a5b2ea28f6edffbe9) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - Button 跟进上游 [#7906](https://github.com/astryx-vue/astryx-vue/issues/7906)（spec:AST-085）：禁用的按钮不再渲染原生 `disabled`。
  
  - Button、IconButton、ToggleButton 禁用时一律标记 `aria-disabled="true"`，留在 Tab 顺序里；聚焦时被禁用也不会把焦点丢到 body。鼠标、Enter、Space 和 `clickAction` / `click` 照样被拦住，其他按键仍传给调用方。
  - 真正禁用的 submit 按钮不带 `name`，提交时不会带上它的值。
  - ButtonGroup、Toolbar 的成员全部禁用时仍保留一个 Tab 停靠点（`useListFocus` 新增 `hasDisabledTabStop` 选项）。
  - Carousel 隐藏的翻页按钮所在容器加上 `inert`，不会成为 Tab 停靠点。
  - lab 的 ListInput 禁用或加载中时，重排手柄虽然能聚焦，方向键和拖拽都不再重排。
  
  测试里断言 Button 带 `disabled` 属性的，改成断言 `aria-disabled="true"`。
  
  CLI 内置的组件文档跟着更新了 Button、IconButton、ToggleButton、ButtonGroup 的禁用说明。
- Updated dependencies [[`6a92b59`](https://github.com/astryx-vue/astryx-vue/commit/6a92b59f5baf06d67147403a5b2ea28f6edffbe9)]:
  - @astryx-vue/core@0.7.24

## 0.5.3

### Patch Changes

- [#482](https://github.com/astryx-vue/astryx-vue/pull/482) [`aecd704`](https://github.com/astryx-vue/astryx-vue/commit/aecd704089321c545b029b9e1681e55c50055c92) Thanks [@wzc520pyfm](https://github.com/wzc520pyfm)! - lab 增加 CommentComposer：受控评论输入框，支持引用段落、图片上传/粘贴、表情选择和 Post。这是完整评论组件栈（[#478](https://github.com/astryx-vue/astryx-vue/issues/478)）的第二刀；表情按钮复用独立的 EmojiPicker。CommentThread、Comments、CommentPin 还不在这一刀里。

- [#485](https://github.com/astryx-vue/astryx-vue/pull/485) [`ebdcf16`](https://github.com/astryx-vue/astryx-vue/commit/ebdcf162d7ad05e7993280eeecb0eabc00da45b9) Thanks [@wzc520pyfm](https://github.com/wzc520pyfm)! - lab 增加 CommentPin：头像优先的批注锚点按钮，用于打开一条锚定线程或一组线程。这是完整评论组件栈（[#478](https://github.com/astryx-vue/astryx-vue/issues/478)）的第五刀，也是最后一刀，叠在 Comments、CommentThread、CommentComposer 与独立 EmojiPicker 之上。

- [#483](https://github.com/astryx-vue/astryx-vue/pull/483) [`c92d66d`](https://github.com/astryx-vue/astryx-vue/commit/c92d66d67ef0ba017766b3fe5fc205635a4eead6) Thanks [@wzc520pyfm](https://github.com/wzc520pyfm)! - lab 增加 CommentThread：单独呈现的评论线程，含首条评论、一级回复、表情回应、编辑历史和回复输入框。这是完整评论组件栈（[#478](https://github.com/astryx-vue/astryx-vue/issues/478)）的第三刀，叠在 CommentComposer 与独立 EmojiPicker 之上。Comments、CommentPin 还不在这一刀里。

- [#484](https://github.com/astryx-vue/astryx-vue/pull/484) [`8fa9ab6`](https://github.com/astryx-vue/astryx-vue/commit/8fa9ab6b753e3ff5fe61a91a630507a5ed50ddda) Thanks [@wzc520pyfm](https://github.com/wzc520pyfm)! - lab 增加 Comments：某一条目上的评论面板，含线程、一级回复、动态事件，以及发布新评论的输入框。这是完整评论组件栈（[#478](https://github.com/astryx-vue/astryx-vue/issues/478)）的第四刀，叠在 CommentThread、CommentComposer 与独立 EmojiPicker 之上。CommentPin 还不在这一刀里。

- [#481](https://github.com/astryx-vue/astryx-vue/pull/481) [`7374c7f`](https://github.com/astryx-vue/astryx-vue/commit/7374c7f9dc5aebf95d0ebcc655d51bc12d593e07) Thanks [@wzc520pyfm](https://github.com/wzc520pyfm)! - lab 增加独立的 EmojiPicker：按 CLDR 分组搜索并选择表情，可内嵌或放进弹出层。这是完整评论组件栈（[#478](https://github.com/astryx-vue/astryx-vue/issues/478)）的第一刀；现有 ChatEmojiPicker 仍用于聊天里的短固定表情集，没有改名复用。

## 0.5.2

### Patch Changes

- [#456](https://github.com/astryx-vue/astryx-vue/pull/456) [`59eca92`](https://github.com/astryx-vue/astryx-vue/commit/59eca925c5803d7257b0c379623774141277ace6) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 修复 Tour 在服务端渲染时停止测量会访问 window 的问题；SSR 渲染已有回归测试。

## 0.5.1

### Patch Changes

- [#453](https://github.com/astryx-vue/astryx-vue/pull/453) [`6d4641e`](https://github.com/astryx-vue/astryx-vue/commit/6d4641ec4b35370d51c51d654ee4aee071801c30) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - lab 增加 ChatEmojiPicker 和 ChatReactionBar。core 把 `@astryx.emojiPicker.*`、`@astryx.comments.*`、`@astryx.commentComposer.*` 接进文案树，`useTranslator` 可以按这些键取句子。
- Updated dependencies [[`6d4641e`](https://github.com/astryx-vue/astryx-vue/commit/6d4641ec4b35370d51c51d654ee4aee071801c30)]:
  - @astryx-vue/core@0.7.14

## 0.5.0

### Minor Changes

- [#452](https://github.com/astryx-vue/astryx-vue/pull/452) [`9f1f68a`](https://github.com/astryx-vue/astryx-vue/commit/9f1f68a28296b709479407fbca2c1a229e01491e) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 新增 CodeEditor：受控代码输入、行号、只读、占位、语法高亮、Tab 缩进与 Escape 后离开；不引入 Monaco。

### Patch Changes

- Updated dependencies [[`9f1f68a`](https://github.com/astryx-vue/astryx-vue/commit/9f1f68a28296b709479407fbca2c1a229e01491e)]:
  - @astryx-vue/core@0.7.13

## 0.4.0

### Minor Changes

- [#451](https://github.com/astryx-vue/astryx-vue/pull/451) [`ca5a8ea`](https://github.com/astryx-vue/astryx-vue/commit/ca5a8eaf3eb9f2dc966d89995697bd3d2feda936) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 新增 Tour、TourStep 与 useTour：按声明顺序运行引导步骤，支持目标高亮、可选遮罩、前后导航、步骤计数和带原因的关闭。复用 Popover，不修改目标元素。

### Patch Changes

- Updated dependencies [[`ca5a8ea`](https://github.com/astryx-vue/astryx-vue/commit/ca5a8eaf3eb9f2dc966d89995697bd3d2feda936)]:
  - @astryx-vue/core@0.7.12

## 0.3.1

### Patch Changes

- [#449](https://github.com/astryx-vue/astryx-vue/pull/449) [`16c66e9`](https://github.com/astryx-vue/astryx-vue/commit/16c66e9953e062a3b762dc0febfc7fc5b1f5bcca) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - MobileTokenizer 的禁用触发器与达到数量上限的选项行保留键盘焦点，使用 aria-disabled 并阻止激活；强制颜色模式保留 GrayText 禁用外观。
- Updated dependencies [[`d3a9e5f`](https://github.com/astryx-vue/astryx-vue/commit/d3a9e5f8d58d3c2f1f5302860650e3500fd75796)]:
  - @astryx-vue/core@0.7.11

## 0.3.0

### Minor Changes

- [#445](https://github.com/astryx-vue/astryx-vue/pull/445) [`ee49d4b`](https://github.com/astryx-vue/astryx-vue/commit/ee49d4b65a5734fee9aabfa053dc836858a0d695) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - DiffViewer 新增 `changeIndicator="classic|bars|none"` 与 `hasChangeBackground`。可切换经典加减号、实线/虚线条或无可见标记；行底色可关闭，行号、行内高亮和 Added/Removed 读屏标签仍保留。未换行的分栏固定左右各半，两侧代码同步横向滚动，行号和变化标记保持可见；统一视图的行号与标记使用 sticky 定位。

### Patch Changes

- Updated dependencies [[`8a86866`](https://github.com/astryx-vue/astryx-vue/commit/8a86866bd08cf332afb296e3099b6714c562c8ed)]:
  - @astryx-vue/core@0.7.9

## 0.2.1

### Patch Changes

- Updated dependencies [[`dacf1fe`](https://github.com/astryx-vue/astryx-vue/commit/dacf1fe1fe16bd653cf15b78798e16819a292b29)]:
  - @astryx-vue/core@0.7.0

## 0.2.0

### Minor Changes

- [#414](https://github.com/astryx-vue/astryx-vue/pull/414) [`cf3112c`](https://github.com/astryx-vue/astryx-vue/commit/cf3112c678e1df8115f2d975b1ee04f1b03323fb) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - Add the DiffViewer component with unified and split views, basic changed rows, and word/character inline highlighting. Add `parseUnifiedDiff` and `createDiffFile` to build its file model from patch text or two versions of a text.

### Patch Changes

- Updated dependencies [[`88e2214`](https://github.com/astryx-vue/astryx-vue/commit/88e22141ad5d24ce3f6db2aefe082a9df44a5359), [`c4f2aa5`](https://github.com/astryx-vue/astryx-vue/commit/c4f2aa52b3834549263b8a98e7787ef6a54262c3), [`004f655`](https://github.com/astryx-vue/astryx-vue/commit/004f655f04fcae2194eb694c9a6b61b19adaff0a), [`22e9a74`](https://github.com/astryx-vue/astryx-vue/commit/22e9a74dcc1bcc38bea4bb8499212afbddf7bbd1), [`9685f9a`](https://github.com/astryx-vue/astryx-vue/commit/9685f9a39d4b01c73f59237f1cff0326bd60864e), [`6d366de`](https://github.com/astryx-vue/astryx-vue/commit/6d366de2fac28a02a75315f0b7283a5eed100ca1), [`78d5669`](https://github.com/astryx-vue/astryx-vue/commit/78d56695cc7ee13c01d3347e4b7dd5ce24665c7a), [`2a9b503`](https://github.com/astryx-vue/astryx-vue/commit/2a9b50310e32eb840caac6afe1fbaba65a810f8c), [`346ff39`](https://github.com/astryx-vue/astryx-vue/commit/346ff392db97126214613c6b5608a173b79240a8), [`a74832f`](https://github.com/astryx-vue/astryx-vue/commit/a74832fee24df16e017324f5fb80e8eff76c9baa), [`7ba5cb9`](https://github.com/astryx-vue/astryx-vue/commit/7ba5cb9a0de1d4e824baf235ec23524f4c11be7b)]:
  - @astryx-vue/core@0.6.0

## 0.1.1

### Patch Changes

- [#274](https://github.com/astryx-vue/astryx-vue/pull/274) [`99712ad`](https://github.com/astryx-vue/astryx-vue/commit/99712adffbc714e518c921a11cc6a984b615a69d) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 通过 CI 的 Trusted Publisher 发布 lab 的 canary，避免这条发布配置过期。

## 0.1.0

### Minor Changes

- [#263](https://github.com/astryx-vue/astryx-vue/pull/263) [`3d2465e`](https://github.com/astryx-vue/astryx-vue/commit/3d2465e9a025cba8598dd5d1a925fc05e82d3e3c) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 首次通过 canary 标签发布 Lab 组件包，包含 ListInput、MobileTokenizer、TransferList、CircularProgress、InfoTip、LogStream、Stat 和 SVGIcon，并提供中英文文档与交互示例。
