# @astryx-vue/richtext

## 0.61.0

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

## 0.60.0

### Minor Changes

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

### Patch Changes

- Updated dependencies [[`f0456f1`](https://github.com/astryx-vue/astryx-vue/commit/f0456f1a2c93cdbfe1c6b45a166724a79c985433)]:
  - @astryx-vue/core@0.60.0

## 0.59.2

### Patch Changes

- Updated dependencies [[`2347493`](https://github.com/astryx-vue/astryx-vue/commit/2347493287191a2149572045709bc2bdd2c82443)]:
  - @astryx-vue/core@0.59.2

## 0.59.1

### Patch Changes

- Updated dependencies [[`7cc6fb1`](https://github.com/astryx-vue/astryx-vue/commit/7cc6fb1cc15eb2f0ee3f1af9349865faa4cc26cc)]:
  - @astryx-vue/core@0.59.1

## 0.59.0

### Patch Changes

- [#786](https://github.com/astryx-vue/astryx-vue/pull/786) [`ea4c48f`](https://github.com/astryx-vue/astryx-vue/commit/ea4c48f40bbfa98cb0d1e627306508b9afa1bf69) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 跟进上游 `meta/astryx` 至 `v0.7.32`：
  
  - `@astryx-vue/core`：新增正式组件 `CodeDiff` 与 `splitUnifiedDiff` 工具函数（替换原 `@astryx-vue/lab` 的 `DiffViewer`），支持 unified/split 视图、review 批注行、行号交互、大 diff 折叠、语法高亮槽位与可折叠文件头；调整 SideNav / TopNav / SegmentedControl 导航字重；统一焦点陷阱与焦点返回可见性检查（覆盖 `visibility: collapse` 与 disabled `<fieldset>`）；收紧 DropdownMenu / MoreMenu 关闭态 `aria-controls` 与初始聚焦生命周期；为 TabMenu / TopNavMenu / HeadingMenu 补齐触屏外点关闭防穿透；完善 ChatComposer 焦点环、ChatComposerInput 外部 DOM 监听、useChatStreamScroll 首帧滚动锁、Selector 减弱动态效果、Thumbnail 交互热区与聚焦提示、TimeInput / Timer / Timestamp RTL 方向、TokenizerBottomSheet 禁用态焦点环、Tooltip hover 组免延迟切换、BaseTypeahead 过期结果过滤，以及 Collapsible 贴边交点帧与弹簧中途改目标动效。
  - `@astryx-vue/lab`：移除已升入 `@astryx-vue/core` 的 `DiffViewer`、`parseUnifiedDiff` 与 `createDiffFile`。
  - `@astryx-vue/richtext`：`RichTextEditor` 禁用态保留在 Tab 序并显示焦点环，同时保持禁用播报与输入拦截。
  - `@astryx-vue/cli`：更新组件目录 `catalog.json`，并将路径边界校验在符号链接规范化失败时改为 fail-closed 拒绝访问。
- Updated dependencies [[`ea4c48f`](https://github.com/astryx-vue/astryx-vue/commit/ea4c48f40bbfa98cb0d1e627306508b9afa1bf69)]:
  - @astryx-vue/core@0.59.0

## 0.58.0

### Patch Changes

- Updated dependencies [[`d2725c6`](https://github.com/astryx-vue/astryx-vue/commit/d2725c6d5abfb6ecf4729883ce02783878ddd3dd), [`d2725c6`](https://github.com/astryx-vue/astryx-vue/commit/d2725c6d5abfb6ecf4729883ce02783878ddd3dd), [`d2725c6`](https://github.com/astryx-vue/astryx-vue/commit/d2725c6d5abfb6ecf4729883ce02783878ddd3dd), [`d2725c6`](https://github.com/astryx-vue/astryx-vue/commit/d2725c6d5abfb6ecf4729883ce02783878ddd3dd)]:
  - @astryx-vue/core@0.58.0

## 0.57.0

### Patch Changes

- Updated dependencies [[`85612d0`](https://github.com/astryx-vue/astryx-vue/commit/85612d020616dff9361c8442fc94968819ef056d)]:
  - @astryx-vue/core@0.57.0

## 0.56.3

### Patch Changes

- Updated dependencies [[`4c291d1`](https://github.com/astryx-vue/astryx-vue/commit/4c291d11af5d8a64d63a614f2f5d126b37e793c4), [`c22b7d1`](https://github.com/astryx-vue/astryx-vue/commit/c22b7d19a0b436ae44c73db5b786a62628ee879a)]:
  - @astryx-vue/core@0.56.3

## 0.56.2

### Patch Changes

- Updated dependencies [[`8d22365`](https://github.com/astryx-vue/astryx-vue/commit/8d2236503304183ad744fbd494859b6fd6d43843), [`83ca899`](https://github.com/astryx-vue/astryx-vue/commit/83ca899f77907d95e2bf4911fc488734fc0e04a1), [`4abb56a`](https://github.com/astryx-vue/astryx-vue/commit/4abb56a5eae995aa2f80af93d17912078e4f22fa)]:
  - @astryx-vue/core@0.56.2

## 0.56.1

### Patch Changes

- Updated dependencies [[`d940689`](https://github.com/astryx-vue/astryx-vue/commit/d94068988051052139bf02476c27a81d4c366731)]:
  - @astryx-vue/core@0.56.1

## 0.56.0

### Minor Changes

- [#772](https://github.com/astryx-vue/astryx-vue/pull/772) [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - `RichTextMarkdownExtension` 改成普通对象 `{ name, plugin }`：`createRichTextExtension` 照旧做出它，并当场拒绝声明了 `transform` 的插件；手写同样形状的对象也能用，编辑器、只读视图和 `markdownToEditorStateJSON` 第一次用到时会做同样的检查。原来能编译的扩展照样能编译。

### Patch Changes

- [#772](https://github.com/astryx-vue/astryx-vue/pull/772) [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - CodeBlock 的行号照常显示，但屏幕阅读器不再把它们夹在代码中间念出来；折行改在正常断点处（空格、连字符后、中日韩字符之间），只有一个词比整行还宽时才在词中间断开。富文本编辑器里的代码块也这样折行，编辑和阅读时一样高。和上游一致。
- Updated dependencies [[`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208)]:
  - @astryx-vue/core@0.56.0

## 0.55.1

### Patch Changes

- Updated dependencies [[`7457976`](https://github.com/astryx-vue/astryx-vue/commit/7457976c6f007d216e032324f4bfdf80262f6d43)]:
  - @astryx-vue/core@0.55.1

## 0.55.0

### Patch Changes

- Updated dependencies [[`53e36da`](https://github.com/astryx-vue/astryx-vue/commit/53e36da8787cc99df86a25b816109f5c3c95897a)]:
  - @astryx-vue/core@0.55.0

## 0.54.0

### Patch Changes

- Updated dependencies [[`d64ec50`](https://github.com/astryx-vue/astryx-vue/commit/d64ec50760fece88e0b0359f5492d8945299c9fc)]:
  - @astryx-vue/core@0.54.0

## 0.53.2

### Patch Changes

- Updated dependencies [[`e336699`](https://github.com/astryx-vue/astryx-vue/commit/e3366996dee6cf98a088375cc356880c24e4408f)]:
  - @astryx-vue/core@0.53.2

## 0.53.1

### Patch Changes

- Updated dependencies []:
  - @astryx-vue/core@0.53.1

## 0.53.0

### Patch Changes

- Updated dependencies [[`402ac63`](https://github.com/astryx-vue/astryx-vue/commit/402ac633fc2d32d9ae4699e62caa5f472d702aec), [`402ac63`](https://github.com/astryx-vue/astryx-vue/commit/402ac633fc2d32d9ae4699e62caa5f472d702aec), [`402ac63`](https://github.com/astryx-vue/astryx-vue/commit/402ac633fc2d32d9ae4699e62caa5f472d702aec), [`402ac63`](https://github.com/astryx-vue/astryx-vue/commit/402ac633fc2d32d9ae4699e62caa5f472d702aec)]:
  - @astryx-vue/core@0.53.0

## 0.52.1

### Patch Changes

- Updated dependencies [[`b99677b`](https://github.com/astryx-vue/astryx-vue/commit/b99677b321ff6d22971b0d2dab934d4c03249e2b)]:
  - @astryx-vue/core@0.52.1

## 0.52.0

### Patch Changes

- [#761](https://github.com/astryx-vue/astryx-vue/pull/761) [`0076b72`](https://github.com/astryx-vue/astryx-vue/commit/0076b723db5d40c24979d4756c459ffae0c37c42) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - RichTextEditorAutoLinkPlugin 只把匹配器给出的相对地址，或 http、https、mailto、tel 协议的网址变成链接，和手动输入链接允许的协议一致；其他协议（包括 `sms:`、`javascript:`）保持为文本。
- Updated dependencies [[`58a5692`](https://github.com/astryx-vue/astryx-vue/commit/58a56928596c5caae49e231fd424d6065b47f432), [`0ce92f2`](https://github.com/astryx-vue/astryx-vue/commit/0ce92f20829ddec768427213c7c3e75cf05190d3), [`c368779`](https://github.com/astryx-vue/astryx-vue/commit/c36877915b5456ed4d9b5696831bf2e5c2a5f189), [`c368779`](https://github.com/astryx-vue/astryx-vue/commit/c36877915b5456ed4d9b5696831bf2e5c2a5f189), [`71ce32d`](https://github.com/astryx-vue/astryx-vue/commit/71ce32db49ad61e49846ec96c2d762bb9db6a878), [`58a5692`](https://github.com/astryx-vue/astryx-vue/commit/58a56928596c5caae49e231fd424d6065b47f432), [`0076b72`](https://github.com/astryx-vue/astryx-vue/commit/0076b723db5d40c24979d4756c459ffae0c37c42), [`76eeb6c`](https://github.com/astryx-vue/astryx-vue/commit/76eeb6cdf0a98ab80e79dc1a237f65374bcd6c0b)]:
  - @astryx-vue/core@0.52.0

## 0.51.5

### Patch Changes

- Updated dependencies [[`cc41b2d`](https://github.com/astryx-vue/astryx-vue/commit/cc41b2d414c17a6a4e1bfc3f741f8a0839a08c94)]:
  - @astryx-vue/core@0.51.5

## 0.51.4

### Patch Changes

- Updated dependencies [[`c21238e`](https://github.com/astryx-vue/astryx-vue/commit/c21238e767ac3f676d3e74ff8c24a02bf16b74ac)]:
  - @astryx-vue/core@0.51.4

## 0.51.3

### Patch Changes

- Updated dependencies [[`8d6294b`](https://github.com/astryx-vue/astryx-vue/commit/8d6294be09c090d3e9419a52a2a2c5da04a2710d), [`dc4e55a`](https://github.com/astryx-vue/astryx-vue/commit/dc4e55a898661d996053961b07c55280d6030897), [`343f9b9`](https://github.com/astryx-vue/astryx-vue/commit/343f9b9d9c9b6263cb571ae98b899850003734f9), [`c74ffe4`](https://github.com/astryx-vue/astryx-vue/commit/c74ffe488bec67acf5fd670f3e73e00f109761a7), [`2f920ee`](https://github.com/astryx-vue/astryx-vue/commit/2f920eef25baa0cef0bd1ff2c26c39795c92cfc1), [`2f920ee`](https://github.com/astryx-vue/astryx-vue/commit/2f920eef25baa0cef0bd1ff2c26c39795c92cfc1), [`2f920ee`](https://github.com/astryx-vue/astryx-vue/commit/2f920eef25baa0cef0bd1ff2c26c39795c92cfc1), [`2f920ee`](https://github.com/astryx-vue/astryx-vue/commit/2f920eef25baa0cef0bd1ff2c26c39795c92cfc1)]:
  - @astryx-vue/core@0.51.3

## 0.51.2

### Patch Changes

- Updated dependencies [[`e1223eb`](https://github.com/astryx-vue/astryx-vue/commit/e1223ebf0e5901127d343d693ec5a90efb9d46a5), [`e1223eb`](https://github.com/astryx-vue/astryx-vue/commit/e1223ebf0e5901127d343d693ec5a90efb9d46a5)]:
  - @astryx-vue/core@0.51.2

## 0.51.1

### Patch Changes

- Updated dependencies [[`7437b7f`](https://github.com/astryx-vue/astryx-vue/commit/7437b7f9c962d8ec9e1f8fdcca685774867c0733)]:
  - @astryx-vue/core@0.51.1

## 0.51.0

### Patch Changes

- Updated dependencies [[`e809bfe`](https://github.com/astryx-vue/astryx-vue/commit/e809bfe34bd5e0ddba8e9ad631ab0d519788a351)]:
  - @astryx-vue/core@0.51.0

## 0.50.5

### Patch Changes

- Updated dependencies [[`389d74e`](https://github.com/astryx-vue/astryx-vue/commit/389d74eb597ebf21641e11e4902e149525d661be)]:
  - @astryx-vue/core@0.50.5

## 0.50.4

### Patch Changes

- Updated dependencies [[`c75e03f`](https://github.com/astryx-vue/astryx-vue/commit/c75e03f428b258eb5df5dab1c6aa917ddc0dd465)]:
  - @astryx-vue/core@0.50.4

## 0.50.3

### Patch Changes

- Updated dependencies [[`d15ba3d`](https://github.com/astryx-vue/astryx-vue/commit/d15ba3da9f37a2ee372b797685b9fc88f4ecd94e), [`d15ba3d`](https://github.com/astryx-vue/astryx-vue/commit/d15ba3da9f37a2ee372b797685b9fc88f4ecd94e)]:
  - @astryx-vue/core@0.50.3

## 0.50.2

### Patch Changes

- Updated dependencies []:
  - @astryx-vue/core@0.50.2

## 0.50.1

### Patch Changes

- Updated dependencies [[`20d8d85`](https://github.com/astryx-vue/astryx-vue/commit/20d8d8569cd88bb592a3a674efa328d0eb27e9d4)]:
  - @astryx-vue/core@0.50.1

## 0.50.0

### Minor Changes

- [#727](https://github.com/astryx-vue/astryx-vue/pull/727) [`f92ad39`](https://github.com/astryx-vue/astryx-vue/commit/f92ad39bd98f896a06d0e294806992d838cb1ccc) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - RichTextView 的模板 ref 新增 `element`，指向视图根元素；之后换上的值用了未注册的节点时，显示 `errorFallback` 并触发 `parseError`，不再报错。

### Patch Changes

- Updated dependencies []:
  - @astryx-vue/core@0.50.0

## 0.49.1

### Patch Changes

- Updated dependencies [[`2acbd14`](https://github.com/astryx-vue/astryx-vue/commit/2acbd14219512bece23d36fc6c86f7f00344b936)]:
  - @astryx-vue/core@0.49.1

## 0.49.0

### Patch Changes

- Updated dependencies [[`f395729`](https://github.com/astryx-vue/astryx-vue/commit/f39572901a9647fe461eb68aef3644da5d41fcc7)]:
  - @astryx-vue/core@0.49.0

## 0.48.3

### Patch Changes

- Updated dependencies [[`83d9aa5`](https://github.com/astryx-vue/astryx-vue/commit/83d9aa5fb306078f0778d46ad0a8662987ccda6a)]:
  - @astryx-vue/core@0.48.3

## 0.48.2

### Patch Changes

- Updated dependencies [[`2ff7162`](https://github.com/astryx-vue/astryx-vue/commit/2ff71626cf63ef154ac54ad0b954dd8155705c80)]:
  - @astryx-vue/core@0.48.2

## 0.48.1

### Patch Changes

- Updated dependencies [[`2f27f8a`](https://github.com/astryx-vue/astryx-vue/commit/2f27f8a1e0f0111765b03bb1262e3137781a9a1d)]:
  - @astryx-vue/core@0.48.1

## 0.48.0

### Patch Changes

- Updated dependencies [[`f1b43d9`](https://github.com/astryx-vue/astryx-vue/commit/f1b43d99daf0e1847aaef68a25a7615e3b477f1c)]:
  - @astryx-vue/core@0.48.0

## 0.47.1

### Patch Changes

- Updated dependencies [[`1a51df4`](https://github.com/astryx-vue/astryx-vue/commit/1a51df4625d15212ebe118abcaa018b882fcb22d)]:
  - @astryx-vue/core@0.47.1

## 0.47.0

### Patch Changes

- Updated dependencies [[`65f4624`](https://github.com/astryx-vue/astryx-vue/commit/65f4624313f531d507a965b83e2ba67492cb5b7a)]:
  - @astryx-vue/core@0.47.0

## 0.46.4

### Patch Changes

- Updated dependencies [[`35fe6db`](https://github.com/astryx-vue/astryx-vue/commit/35fe6db829c623a4cf7112aa9ff4334b8c884e14)]:
  - @astryx-vue/core@0.46.4

## 0.46.3

### Patch Changes

- Updated dependencies [[`68b5ef8`](https://github.com/astryx-vue/astryx-vue/commit/68b5ef8e31def6e89fd99a8222433011887923f9)]:
  - @astryx-vue/core@0.46.3

## 0.46.2

### Patch Changes

- Updated dependencies [[`6d0534a`](https://github.com/astryx-vue/astryx-vue/commit/6d0534a7792e5bac748082a0c02bcf6112e23ba0)]:
  - @astryx-vue/core@0.46.2

## 0.46.1

### Patch Changes

- Updated dependencies [[`147964e`](https://github.com/astryx-vue/astryx-vue/commit/147964ec9ebb669a8488e614a04afe39fe284c9e)]:
  - @astryx-vue/core@0.46.1

## 0.46.0

### Patch Changes

- Updated dependencies [[`f6214e2`](https://github.com/astryx-vue/astryx-vue/commit/f6214e2d244073c5ff7874923dde2638a4ff5c49)]:
  - @astryx-vue/core@0.46.0

## 0.45.3

### Patch Changes

- Updated dependencies [[`ef0f3d2`](https://github.com/astryx-vue/astryx-vue/commit/ef0f3d2d4f957262e46599f792a0f48453f37e34)]:
  - @astryx-vue/core@0.45.3

## 0.45.2

### Patch Changes

- Updated dependencies [[`27d1377`](https://github.com/astryx-vue/astryx-vue/commit/27d13774677311b088b9b17582d121446ce63457)]:
  - @astryx-vue/core@0.45.2

## 0.45.1

### Patch Changes

- Updated dependencies [[`274f610`](https://github.com/astryx-vue/astryx-vue/commit/274f610062114e0a254ad3fdd9adc62634cd85d2)]:
  - @astryx-vue/core@0.45.1

## 0.45.0

### Patch Changes

- Updated dependencies [[`2c4b7a6`](https://github.com/astryx-vue/astryx-vue/commit/2c4b7a61118290c892fc1fa491dc3c105ccb92a9), [`2c4b7a6`](https://github.com/astryx-vue/astryx-vue/commit/2c4b7a61118290c892fc1fa491dc3c105ccb92a9), [`2c4b7a6`](https://github.com/astryx-vue/astryx-vue/commit/2c4b7a61118290c892fc1fa491dc3c105ccb92a9), [`2c4b7a6`](https://github.com/astryx-vue/astryx-vue/commit/2c4b7a61118290c892fc1fa491dc3c105ccb92a9)]:
  - @astryx-vue/core@0.45.0

## 0.44.2

### Patch Changes

- Updated dependencies [[`3af9f09`](https://github.com/astryx-vue/astryx-vue/commit/3af9f09ad4f90e608140ccab6eee816f29e2a037)]:
  - @astryx-vue/core@0.44.2

## 0.44.1

### Patch Changes

- Updated dependencies [[`d5a7844`](https://github.com/astryx-vue/astryx-vue/commit/d5a7844e40b5d1b1cbd18d1d34eaf9ce60e57c94)]:
  - @astryx-vue/core@0.44.1

## 0.44.0

### Patch Changes

- Updated dependencies [[`7f8df3a`](https://github.com/astryx-vue/astryx-vue/commit/7f8df3a735ee9336d78ba5f950c00ec706e30075), [`7f8df3a`](https://github.com/astryx-vue/astryx-vue/commit/7f8df3a735ee9336d78ba5f950c00ec706e30075)]:
  - @astryx-vue/core@0.44.0

## 0.43.6

### Patch Changes

- Updated dependencies [[`98edef3`](https://github.com/astryx-vue/astryx-vue/commit/98edef37199eef5a125fbcc277ff45b11c48fb8b)]:
  - @astryx-vue/core@0.43.6

## 0.43.5

### Patch Changes

- Updated dependencies [[`8fe804a`](https://github.com/astryx-vue/astryx-vue/commit/8fe804aba6acbde953926d53cdc318fd32ee2b0a), [`f33fd07`](https://github.com/astryx-vue/astryx-vue/commit/f33fd077dad03b27ca2996a69277eb0696e9bbea), [`7526e05`](https://github.com/astryx-vue/astryx-vue/commit/7526e058b7f8ddad47c3304d37f8fab63ea7fdef), [`8fe804a`](https://github.com/astryx-vue/astryx-vue/commit/8fe804aba6acbde953926d53cdc318fd32ee2b0a), [`8fe804a`](https://github.com/astryx-vue/astryx-vue/commit/8fe804aba6acbde953926d53cdc318fd32ee2b0a), [`8fe804a`](https://github.com/astryx-vue/astryx-vue/commit/8fe804aba6acbde953926d53cdc318fd32ee2b0a), [`8fe804a`](https://github.com/astryx-vue/astryx-vue/commit/8fe804aba6acbde953926d53cdc318fd32ee2b0a)]:
  - @astryx-vue/core@0.43.5

## 0.43.4

### Patch Changes

- Updated dependencies [[`f7c1a86`](https://github.com/astryx-vue/astryx-vue/commit/f7c1a86654c7fff8030a1684dc101a8b603e503b), [`56b84f5`](https://github.com/astryx-vue/astryx-vue/commit/56b84f57c774caa3796e9c3c181d6c95f01a56f0), [`f7c1a86`](https://github.com/astryx-vue/astryx-vue/commit/f7c1a86654c7fff8030a1684dc101a8b603e503b), [`56b84f5`](https://github.com/astryx-vue/astryx-vue/commit/56b84f57c774caa3796e9c3c181d6c95f01a56f0), [`56b84f5`](https://github.com/astryx-vue/astryx-vue/commit/56b84f57c774caa3796e9c3c181d6c95f01a56f0), [`56b84f5`](https://github.com/astryx-vue/astryx-vue/commit/56b84f57c774caa3796e9c3c181d6c95f01a56f0), [`f7c1a86`](https://github.com/astryx-vue/astryx-vue/commit/f7c1a86654c7fff8030a1684dc101a8b603e503b), [`56b84f5`](https://github.com/astryx-vue/astryx-vue/commit/56b84f57c774caa3796e9c3c181d6c95f01a56f0), [`d7fbdab`](https://github.com/astryx-vue/astryx-vue/commit/d7fbdab2f769e163dd5af789758600111070a8b3), [`56b84f5`](https://github.com/astryx-vue/astryx-vue/commit/56b84f57c774caa3796e9c3c181d6c95f01a56f0), [`f7c1a86`](https://github.com/astryx-vue/astryx-vue/commit/f7c1a86654c7fff8030a1684dc101a8b603e503b)]:
  - @astryx-vue/core@0.43.4

## 0.43.3

### Patch Changes

- Updated dependencies [[`c387dde`](https://github.com/astryx-vue/astryx-vue/commit/c387dded79adb8ed3e0006ea4edf2742ccd48ccd), [`c387dde`](https://github.com/astryx-vue/astryx-vue/commit/c387dded79adb8ed3e0006ea4edf2742ccd48ccd), [`c387dde`](https://github.com/astryx-vue/astryx-vue/commit/c387dded79adb8ed3e0006ea4edf2742ccd48ccd), [`c387dde`](https://github.com/astryx-vue/astryx-vue/commit/c387dded79adb8ed3e0006ea4edf2742ccd48ccd), [`c387dde`](https://github.com/astryx-vue/astryx-vue/commit/c387dded79adb8ed3e0006ea4edf2742ccd48ccd), [`c387dde`](https://github.com/astryx-vue/astryx-vue/commit/c387dded79adb8ed3e0006ea4edf2742ccd48ccd), [`c387dde`](https://github.com/astryx-vue/astryx-vue/commit/c387dded79adb8ed3e0006ea4edf2742ccd48ccd)]:
  - @astryx-vue/core@0.43.3

## 0.43.2

### Patch Changes

- Updated dependencies [[`1f4c4ac`](https://github.com/astryx-vue/astryx-vue/commit/1f4c4acbb7fa717d0fdc227f3b9f0625e74b0e52), [`1f4c4ac`](https://github.com/astryx-vue/astryx-vue/commit/1f4c4acbb7fa717d0fdc227f3b9f0625e74b0e52), [`1f4c4ac`](https://github.com/astryx-vue/astryx-vue/commit/1f4c4acbb7fa717d0fdc227f3b9f0625e74b0e52), [`1f4c4ac`](https://github.com/astryx-vue/astryx-vue/commit/1f4c4acbb7fa717d0fdc227f3b9f0625e74b0e52), [`1f4c4ac`](https://github.com/astryx-vue/astryx-vue/commit/1f4c4acbb7fa717d0fdc227f3b9f0625e74b0e52), [`1f4c4ac`](https://github.com/astryx-vue/astryx-vue/commit/1f4c4acbb7fa717d0fdc227f3b9f0625e74b0e52), [`5528eca`](https://github.com/astryx-vue/astryx-vue/commit/5528eca1502c0328541793c6ac9ddd5a4e02cc4c), [`1f4c4ac`](https://github.com/astryx-vue/astryx-vue/commit/1f4c4acbb7fa717d0fdc227f3b9f0625e74b0e52), [`1f4c4ac`](https://github.com/astryx-vue/astryx-vue/commit/1f4c4acbb7fa717d0fdc227f3b9f0625e74b0e52), [`1f4c4ac`](https://github.com/astryx-vue/astryx-vue/commit/1f4c4acbb7fa717d0fdc227f3b9f0625e74b0e52)]:
  - @astryx-vue/core@0.43.2

## 0.43.1

### Patch Changes

- Updated dependencies [[`77bfceb`](https://github.com/astryx-vue/astryx-vue/commit/77bfcebc941f9b4e7141000da65406a3aefd45cf)]:
  - @astryx-vue/core@0.43.1

## 0.43.0

### Patch Changes

- Updated dependencies [[`7091216`](https://github.com/astryx-vue/astryx-vue/commit/7091216e126a2a6f4469aee51c75d0004d52c8d1), [`44f9b4d`](https://github.com/astryx-vue/astryx-vue/commit/44f9b4dfc6232d52e7462825aac507d44ee679c0)]:
  - @astryx-vue/core@0.43.0

## 0.42.6

### Patch Changes

- Updated dependencies [[`357e2af`](https://github.com/astryx-vue/astryx-vue/commit/357e2afb54c67594213b176532833e94dfa35624), [`77c4fea`](https://github.com/astryx-vue/astryx-vue/commit/77c4fea6f919db99d4a76e49179ff35af90a08e8), [`b43399a`](https://github.com/astryx-vue/astryx-vue/commit/b43399a1205b6fe984b7dd456d48089f4f8c9859)]:
  - @astryx-vue/core@0.42.6

## 0.42.5

### Patch Changes

- Updated dependencies [[`11907ea`](https://github.com/astryx-vue/astryx-vue/commit/11907ea84707d02bc75460f25542670bd33360aa)]:
  - @astryx-vue/core@0.42.5

## 0.42.4

### Patch Changes

- Updated dependencies [[`994ae19`](https://github.com/astryx-vue/astryx-vue/commit/994ae19ea82f7b89e737a53502189148daad958a)]:
  - @astryx-vue/core@0.42.4

## 0.42.3

### Patch Changes

- Updated dependencies [[`d9597eb`](https://github.com/astryx-vue/astryx-vue/commit/d9597ebdbd06824dac64ff6e91c7e007f97efbd1), [`d9597eb`](https://github.com/astryx-vue/astryx-vue/commit/d9597ebdbd06824dac64ff6e91c7e007f97efbd1)]:
  - @astryx-vue/core@0.42.3

## 0.42.2

### Patch Changes

- Updated dependencies [[`9683bc5`](https://github.com/astryx-vue/astryx-vue/commit/9683bc5eefeea3e0a18f7f6b0886d734d569481d)]:
  - @astryx-vue/core@0.42.2

## 0.42.1

### Patch Changes

- Updated dependencies [[`7706b8e`](https://github.com/astryx-vue/astryx-vue/commit/7706b8edc091bb448ae554007a1c58b698a21929)]:
  - @astryx-vue/core@0.42.1

## 0.42.0

### Patch Changes

- Updated dependencies [[`852bdbf`](https://github.com/astryx-vue/astryx-vue/commit/852bdbfa4dd4e2b5ab0003d5537e200eaf6fa547), [`90380bc`](https://github.com/astryx-vue/astryx-vue/commit/90380bcc5cde8902e107ba2fa1ab6479c59d1561), [`dab0232`](https://github.com/astryx-vue/astryx-vue/commit/dab0232a9b77719a6aa62d931954a22569fbde48)]:
  - @astryx-vue/core@0.42.0

## 0.41.1

### Patch Changes

- Updated dependencies [[`87244ef`](https://github.com/astryx-vue/astryx-vue/commit/87244ef0c889446b8f0ba085b0326e66d06a4f63)]:
  - @astryx-vue/core@0.41.1

## 0.41.0

### Patch Changes

- Updated dependencies [[`612e54b`](https://github.com/astryx-vue/astryx-vue/commit/612e54bb3e77845545a81ed2b18142b6039d1aef)]:
  - @astryx-vue/core@0.41.0

## 0.40.0

### Patch Changes

- Updated dependencies [[`21f1c19`](https://github.com/astryx-vue/astryx-vue/commit/21f1c19715b8b7a9400ea089826e6c5fb1b8fef2), [`c88c676`](https://github.com/astryx-vue/astryx-vue/commit/c88c6761b00d2b98a23215a1308b02e618fbbdca), [`c88c676`](https://github.com/astryx-vue/astryx-vue/commit/c88c6761b00d2b98a23215a1308b02e618fbbdca), [`c88c676`](https://github.com/astryx-vue/astryx-vue/commit/c88c6761b00d2b98a23215a1308b02e618fbbdca)]:
  - @astryx-vue/core@0.40.0

## 0.39.0

### Patch Changes

- Updated dependencies [[`80d3280`](https://github.com/astryx-vue/astryx-vue/commit/80d3280dbb0aafafce7a4c22a9797c3573661f13), [`80d3280`](https://github.com/astryx-vue/astryx-vue/commit/80d3280dbb0aafafce7a4c22a9797c3573661f13)]:
  - @astryx-vue/core@0.39.0

## 0.38.0

### Patch Changes

- Updated dependencies [[`7334333`](https://github.com/astryx-vue/astryx-vue/commit/73343337fa497d3bf4b9f813e1c89f9921ffd5f0), [`a8ff6f5`](https://github.com/astryx-vue/astryx-vue/commit/a8ff6f57ef576333c7b547fc29d9da6b54c4e66d)]:
  - @astryx-vue/core@0.38.0

## 0.37.0

### Patch Changes

- Updated dependencies [[`ab6ebe1`](https://github.com/astryx-vue/astryx-vue/commit/ab6ebe14956ea4157041898935efd65bf0cce9ac)]:
  - @astryx-vue/core@0.37.0

## 0.36.2

### Patch Changes

- Updated dependencies [[`773d724`](https://github.com/astryx-vue/astryx-vue/commit/773d724b78f5a1c193c5c854021cd09d50720047), [`773d724`](https://github.com/astryx-vue/astryx-vue/commit/773d724b78f5a1c193c5c854021cd09d50720047)]:
  - @astryx-vue/core@0.36.2

## 0.36.1

### Patch Changes

- Updated dependencies [[`ec76b23`](https://github.com/astryx-vue/astryx-vue/commit/ec76b23d0f5cbecc146a257226edc969d5064777)]:
  - @astryx-vue/core@0.36.1

## 0.36.0

### Patch Changes

- Updated dependencies [[`e31a91c`](https://github.com/astryx-vue/astryx-vue/commit/e31a91cbb23b0032eb60e2ff75895b246206af04), [`e31a91c`](https://github.com/astryx-vue/astryx-vue/commit/e31a91cbb23b0032eb60e2ff75895b246206af04), [`e31a91c`](https://github.com/astryx-vue/astryx-vue/commit/e31a91cbb23b0032eb60e2ff75895b246206af04)]:
  - @astryx-vue/core@0.36.0

## 0.35.0

### Minor Changes

- [#644](https://github.com/astryx-vue/astryx-vue/pull/644) [`9a902a4`](https://github.com/astryx-vue/astryx-vue/commit/9a902a4ec8cd9f176ce1d93d862af6f7eb820f61) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 富文本工具栏的链接按钮和 Cmd/Ctrl+K 改为打开锚定在按钮上的非模态弹出层（开在工具栏上方，放不下才翻到下方）：一个网址输入框，回车应用，Escape 或取消会把焦点和选区还给编辑器；光标在链接里时多一个移除按钮。网址框默认留空并显示占位文字。

### Patch Changes

- [#645](https://github.com/astryx-vue/astryx-vue/pull/645) [`0911d08`](https://github.com/astryx-vue/astryx-vue/commit/0911d088d7f71af5fd7f5bf48b63104d430372c6) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 富文本里每个段落、标题、引用和列表项按自己文字的方向排版（编辑器和只读视图一致），没有强方向字符的块跟着文档；列表缩进改放在每一项上，围栏代码块每行各按自己的方向读。代码块标题栏的长标签改为折行，代码块按标题栏画出来的高度留位置、按它的宽度定最小宽度。core 导出 `firstStrongDirection`，并补全了阿拉伯文标记、印度系数字等字符的强弱判定（Markdown 同步受益）。

- [#642](https://github.com/astryx-vue/astryx-vue/pull/642) [`0d0e09b`](https://github.com/astryx-vue/astryx-vue/commit/0d0e09b647f4a538d85896ab78c1bb9550b90e37) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 富文本编辑器里的代码块在编辑时只重新分词被改动的行；core 新增 `CodeLineTokens`，按行缓存代码高亮的分词结果。
- Updated dependencies [[`0911d08`](https://github.com/astryx-vue/astryx-vue/commit/0911d088d7f71af5fd7f5bf48b63104d430372c6), [`0d0e09b`](https://github.com/astryx-vue/astryx-vue/commit/0d0e09b647f4a538d85896ab78c1bb9550b90e37), [`9a902a4`](https://github.com/astryx-vue/astryx-vue/commit/9a902a4ec8cd9f176ce1d93d862af6f7eb820f61)]:
  - @astryx-vue/core@0.35.0

## 0.34.1

### Patch Changes

- Updated dependencies [[`cec9777`](https://github.com/astryx-vue/astryx-vue/commit/cec977752301886c9259da214a9dbb1bd6b7ac4d), [`8c24981`](https://github.com/astryx-vue/astryx-vue/commit/8c249818f0882ddfce635e95dffa7c8a2359e4cc), [`38c9eef`](https://github.com/astryx-vue/astryx-vue/commit/38c9eeff9b9115cc08a624a97c6203c66ac00506)]:
  - @astryx-vue/core@0.34.1

## 0.34.0

### Minor Changes

- [#636](https://github.com/astryx-vue/astryx-vue/pull/636) [`2243356`](https://github.com/astryx-vue/astryx-vue/commit/22433567c3f9e208c9891c602cc4a3fcebfb7c5c) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - CodeBlock 内置新增 C、C++、SQL、Rust、Kotlin、Swift、Go 的高亮；不常用的语言做成单独引入的语言值（`@astryx-vue/core/Code/languages/` 下的 dockerfile、graphql、java、lua、objective-c、powershell、ruby、thrift、toml），传给 `language`；新增 `createCodeLanguage` 用分词函数做自己的语言。`language` 接受语言值（标签显示它的名字，`data-language` 取第一个标识符），`tokenizer` 标为已弃用但行为不变。`Markdown` 和 `RichTextEditor`、`RichTextView` 新增 `codeLanguages`：围栏的语言词是某个语言值的标识符时，按这个值渲染。

### Patch Changes

- [#634](https://github.com/astryx-vue/astryx-vue/pull/634) [`3da104c`](https://github.com/astryx-vue/astryx-vue/commit/3da104caa55b576f143ce968f729152b2aee78ff) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - CodeBlock 新增 `startLineNumber`（行号和 `highlightLines` 按文件里的真实行号）和 `endContent` 插槽（自定义控件排在复制按钮前面）；没有标题栏时复制按钮改排在代码右边自己的一列，不再盖住代码；折叠箭头在 RTL 下镜像，代码在 RTL 页面里仍从左到右，长标题会换行，diff 标题跟随语言，手机上横向能滚时藏着内容的一侧淡出；自定义 token 的高亮规则放进样式层，主题和应用的语法色能覆盖它。Markdown 的列表不再向两侧外扩；每个段落、标题、引用、列表项和表格单元格按自己文字的方向排；空地址图片显示方括号里的替代文字；解析器把所有 `data:` 链接和图片留作源码文字。富文本：工具栏和结尾插槽渲染不出内容时不再画空外框和分隔线；粗指针下聚焦外观不再淡入；没写语言的代码块给复制按钮留出一列。

- [#631](https://github.com/astryx-vue/astryx-vue/pull/631) [`02c75df`](https://github.com/astryx-vue/astryx-vue/commit/02c75dfd26b68666885ea6040728a7b88b8d23a9) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 富文本编辑器：代码块里 Tab 缩进、开头 Backspace 变回段落、粘贴只留纯文本、全选先选代码块或单元格；表格内粘贴表格逐格写入；列表项开头输入 Markdown 标记会改写该项；禁用时链接不再可聚焦或跳转；自动链接不再链接代码块里的网址；带端口的无协议地址按 https 链接；没选文字时「插入链接」把地址插在光标处；行尾换行不再回读成反斜杠；表格分隔行检查改为线性时间。

- [#640](https://github.com/astryx-vue/astryx-vue/pull/640) [`904fc94`](https://github.com/astryx-vue/astryx-vue/commit/904fc94225b5ff44537aba1a63b055c5d3dfc557) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 富文本里编辑图片旁边或周围的文字，不再把图片的 Markdown 转义成普通文字：图片作为一整块源码进来，导出时原样写回，光标进不去，自动链接不碰它的网址；紧跟链接的简写引用图片写成折叠形式，字面的 `!` 不会把后面的链接变成图片。
- Updated dependencies [[`2243356`](https://github.com/astryx-vue/astryx-vue/commit/22433567c3f9e208c9891c602cc4a3fcebfb7c5c), [`3da104c`](https://github.com/astryx-vue/astryx-vue/commit/3da104caa55b576f143ce968f729152b2aee78ff), [`d446b57`](https://github.com/astryx-vue/astryx-vue/commit/d446b570465a4175a84e3b2094e5d35c03c3a049), [`818a388`](https://github.com/astryx-vue/astryx-vue/commit/818a38871c0afc3e78ccb487f8d737a33ec3af49), [`ec357d0`](https://github.com/astryx-vue/astryx-vue/commit/ec357d061efa91437a1ed9a852108164a92255f7)]:
  - @astryx-vue/core@0.34.0

## 0.33.4

### Patch Changes

- Updated dependencies [[`47a6c5b`](https://github.com/astryx-vue/astryx-vue/commit/47a6c5b398876ef136c860bab8bb4b482b992307), [`87784b4`](https://github.com/astryx-vue/astryx-vue/commit/87784b4ef1b7aca3bbf54efdba316f020185573a)]:
  - @astryx-vue/core@0.33.4

## 0.33.3

### Patch Changes

- Updated dependencies [[`4fd8950`](https://github.com/astryx-vue/astryx-vue/commit/4fd8950ac8a4d4989b8f3f76b5624edec7d5e6f8), [`b1ae642`](https://github.com/astryx-vue/astryx-vue/commit/b1ae64222b2cf6a24ff38ff39daa300bc58d401b)]:
  - @astryx-vue/core@0.33.3

## 0.33.2

### Patch Changes

- Updated dependencies [[`2e2c05b`](https://github.com/astryx-vue/astryx-vue/commit/2e2c05b2b30685665d760530a1de28a17bfdcf09)]:
  - @astryx-vue/core@0.33.2

## 0.33.1

### Patch Changes

- Updated dependencies [[`525503e`](https://github.com/astryx-vue/astryx-vue/commit/525503e04317d955791dc8a05906940e216e7828)]:
  - @astryx-vue/core@0.33.1

## 0.33.0

### Patch Changes

- Updated dependencies [[`3bafa56`](https://github.com/astryx-vue/astryx-vue/commit/3bafa56870e9f491c9f0cb4be4a84232773d61ea)]:
  - @astryx-vue/core@0.33.0

## 0.32.1

### Patch Changes

- Updated dependencies [[`f51850b`](https://github.com/astryx-vue/astryx-vue/commit/f51850ba5fbac863b428e6ede232c3276d787f8d)]:
  - @astryx-vue/core@0.32.1

## 0.32.0

### Patch Changes

- Updated dependencies [[`e502448`](https://github.com/astryx-vue/astryx-vue/commit/e502448b10848a3752c9f5f41fd3f3af79e69e72)]:
  - @astryx-vue/core@0.32.0

## 0.31.0

### Patch Changes

- Updated dependencies [[`a23cb50`](https://github.com/astryx-vue/astryx-vue/commit/a23cb50279f130df2b3ef4fb83cdaa5b9dfb3663)]:
  - @astryx-vue/core@0.31.0

## 0.30.1

### Patch Changes

- Updated dependencies [[`5f7d0ab`](https://github.com/astryx-vue/astryx-vue/commit/5f7d0ab18669a8baec5dd919ca3ada5f15b1871c), [`d63be11`](https://github.com/astryx-vue/astryx-vue/commit/d63be11fa4c63a1823202943b6b428c5986c9080), [`a7215e2`](https://github.com/astryx-vue/astryx-vue/commit/a7215e2a0381554594b62677569cc40a4d942045)]:
  - @astryx-vue/core@0.30.1

## 0.30.0

### Patch Changes

- Updated dependencies [[`7b1e341`](https://github.com/astryx-vue/astryx-vue/commit/7b1e3418e31dcafd7574ab8f895877ce49fe8ca3)]:
  - @astryx-vue/core@0.30.0

## 0.29.0

### Patch Changes

- Updated dependencies [[`ab1fac0`](https://github.com/astryx-vue/astryx-vue/commit/ab1fac025296f8cf7718c4fa9fd16b6bd30b1453)]:
  - @astryx-vue/core@0.29.0

## 0.28.1

### Patch Changes

- Updated dependencies [[`6348961`](https://github.com/astryx-vue/astryx-vue/commit/63489612a962d36776dc4bbf9904bf2b63d0f8a7), [`51e74e9`](https://github.com/astryx-vue/astryx-vue/commit/51e74e9220406e2e36ff40eb3e13694abbbb9638)]:
  - @astryx-vue/core@0.28.1

## 0.28.0

### Patch Changes

- Updated dependencies [[`5d52498`](https://github.com/astryx-vue/astryx-vue/commit/5d52498bb80eb41ed2c29e73af37b91ca8483afa)]:
  - @astryx-vue/core@0.28.0

## 0.27.0

### Patch Changes

- Updated dependencies [[`89336db`](https://github.com/astryx-vue/astryx-vue/commit/89336db6111042c8304e548fd913d55ada404b05), [`8890c87`](https://github.com/astryx-vue/astryx-vue/commit/8890c87dff026c5e2d883fec12ee3db97335ad96)]:
  - @astryx-vue/core@0.27.0

## 0.26.1

### Patch Changes

- Updated dependencies [[`15692e1`](https://github.com/astryx-vue/astryx-vue/commit/15692e198d58b8aee74f9d2f54aeaf7db50d4342), [`0accd29`](https://github.com/astryx-vue/astryx-vue/commit/0accd29fc042d6c314224c73863b5f7a07a1ffd2)]:
  - @astryx-vue/core@0.26.1

## 0.26.0

### Patch Changes

- Updated dependencies [[`ec208da`](https://github.com/astryx-vue/astryx-vue/commit/ec208dae73420d8a2d053b238b5b6dde01c8c960), [`33cec03`](https://github.com/astryx-vue/astryx-vue/commit/33cec037092f04970b22a9265f365660f88c95a7), [`57250a9`](https://github.com/astryx-vue/astryx-vue/commit/57250a95eac0080bc86f795d96e5daf2b50dc0b0), [`500b7bb`](https://github.com/astryx-vue/astryx-vue/commit/500b7bb7ccab6c36627ae837180dbbe8f75b0f5c), [`d4a40a6`](https://github.com/astryx-vue/astryx-vue/commit/d4a40a6b1c2dc0bf5b3073f1786c2f2eb6a41a9c), [`c66168c`](https://github.com/astryx-vue/astryx-vue/commit/c66168c00e9f06435ae85cf4e170e7d178ca54bb), [`627d55a`](https://github.com/astryx-vue/astryx-vue/commit/627d55a2bd93c04b03009fbf92783f5de983d615), [`ee32ea2`](https://github.com/astryx-vue/astryx-vue/commit/ee32ea2a72a6a69f76fee6b511bdea0c5ff29793)]:
  - @astryx-vue/core@0.26.0

## 0.25.0

### Patch Changes

- Updated dependencies [[`996b581`](https://github.com/astryx-vue/astryx-vue/commit/996b58189e8e9764c33a6ea450b906f27563d521), [`1cd234e`](https://github.com/astryx-vue/astryx-vue/commit/1cd234e37cf1b8adfbcb4bbb1fd8ed57e2953c9d), [`9c99822`](https://github.com/astryx-vue/astryx-vue/commit/9c99822375b82404b48b2e93a01a5cbf666e78a5)]:
  - @astryx-vue/core@0.25.0

## 0.24.0

### Patch Changes

- Updated dependencies [[`d700d0d`](https://github.com/astryx-vue/astryx-vue/commit/d700d0dc97ad83056d72fa10a8985e1964b16854), [`8a56364`](https://github.com/astryx-vue/astryx-vue/commit/8a56364b5c1892ec4af4dc6736e4fe08edaa5ad2)]:
  - @astryx-vue/core@0.24.0

## 0.23.0

### Patch Changes

- Updated dependencies [[`b4c1246`](https://github.com/astryx-vue/astryx-vue/commit/b4c124601db95576e89bd372cb3a35f0f30bbe57), [`cb9b686`](https://github.com/astryx-vue/astryx-vue/commit/cb9b686abf974dc69c59b61072cc77aa4008cb75), [`09ce82c`](https://github.com/astryx-vue/astryx-vue/commit/09ce82c05935e677b00f8c301e877ce7817fa930), [`e54c2eb`](https://github.com/astryx-vue/astryx-vue/commit/e54c2ebe572c5fb88343175f9f0c67c56999d197)]:
  - @astryx-vue/core@0.23.0

## 0.22.0

### Patch Changes

- Updated dependencies [[`4659181`](https://github.com/astryx-vue/astryx-vue/commit/46591818f1f678ac81b6cf86a847cf8929008103)]:
  - @astryx-vue/core@0.22.0

## 0.21.0

### Patch Changes

- Updated dependencies [[`6e36420`](https://github.com/astryx-vue/astryx-vue/commit/6e36420c236439f2e81584d905501be1b63d79c3)]:
  - @astryx-vue/core@0.21.0

## 0.20.1

### Patch Changes

- Updated dependencies [[`04df208`](https://github.com/astryx-vue/astryx-vue/commit/04df2084111d41780ec2c58efd68a3d1e5ba1288), [`d14bab0`](https://github.com/astryx-vue/astryx-vue/commit/d14bab0a6236ca38b3874dfbb6e196bfbcebc661), [`21f37ba`](https://github.com/astryx-vue/astryx-vue/commit/21f37baaa173c85e9892a91e2e15e59f8d1c56db)]:
  - @astryx-vue/core@0.20.1

## 0.20.0

### Patch Changes

- Updated dependencies [[`4c7b227`](https://github.com/astryx-vue/astryx-vue/commit/4c7b2277f9643201e9c37a39856941b821142dd4)]:
  - @astryx-vue/core@0.20.0

## 0.19.1

### Patch Changes

- Updated dependencies [[`815ff06`](https://github.com/astryx-vue/astryx-vue/commit/815ff0633ed0c8ee086b63742a7d1f04a12f934b)]:
  - @astryx-vue/core@0.19.1

## 0.19.0

### Patch Changes

- Updated dependencies [[`dbc08b8`](https://github.com/astryx-vue/astryx-vue/commit/dbc08b8abccd4b06c24d1be3771a679801bea68f), [`427fe3c`](https://github.com/astryx-vue/astryx-vue/commit/427fe3c616eca359f46cf20dbe13d6965e3e9d16), [`eca17f2`](https://github.com/astryx-vue/astryx-vue/commit/eca17f24b65bd2e4860f223d687f0b6c12a93b1b)]:
  - @astryx-vue/core@0.19.0

## 0.18.0

### Patch Changes

- Updated dependencies [[`3482ec8`](https://github.com/astryx-vue/astryx-vue/commit/3482ec86f1a322a9fea811d67d456166e0378986), [`8f246ae`](https://github.com/astryx-vue/astryx-vue/commit/8f246ae8499d5cd9b1ac56db6e9ee441a2a5fc9a)]:
  - @astryx-vue/core@0.18.0

## 0.17.0

### Patch Changes

- Updated dependencies [[`a9ae1a0`](https://github.com/astryx-vue/astryx-vue/commit/a9ae1a0767b1781ec2af2333b0fc50f07f218b56), [`b272df5`](https://github.com/astryx-vue/astryx-vue/commit/b272df56af84a0ad60f9044a3c582221e7f4c52b), [`815fd22`](https://github.com/astryx-vue/astryx-vue/commit/815fd22cd455f3bf03ecfee74ee1d5260c925c4f)]:
  - @astryx-vue/core@0.17.0

## 0.16.5

### Patch Changes

- Updated dependencies [[`d34dfc2`](https://github.com/astryx-vue/astryx-vue/commit/d34dfc261958b9f9bcda78a702b989f268c34159), [`30f0c5b`](https://github.com/astryx-vue/astryx-vue/commit/30f0c5b3819f8ddb1143669f75f9cc40193ffb98), [`8f755e5`](https://github.com/astryx-vue/astryx-vue/commit/8f755e542a881dc8042ed6d87501cd969fa6587d), [`773b43a`](https://github.com/astryx-vue/astryx-vue/commit/773b43aa2fceb2787a8cee743806249c7cd998f8)]:
  - @astryx-vue/core@0.16.5

## 0.16.4

### Patch Changes

- Updated dependencies [[`a12067c`](https://github.com/astryx-vue/astryx-vue/commit/a12067c18293f163990c985818406cae013a8a07)]:
  - @astryx-vue/core@0.16.4

## 0.16.3

### Patch Changes

- Updated dependencies [[`2851fe3`](https://github.com/astryx-vue/astryx-vue/commit/2851fe345c0e0d9daeb1601325bac102aa5f2ed5)]:
  - @astryx-vue/core@0.16.3

## 0.16.2

### Patch Changes

- Updated dependencies [[`b9dc365`](https://github.com/astryx-vue/astryx-vue/commit/b9dc36576e535848f53b0f25f4602fe38a89c213)]:
  - @astryx-vue/core@0.16.2

## 0.16.1

### Patch Changes

- Updated dependencies [[`68cac05`](https://github.com/astryx-vue/astryx-vue/commit/68cac056a700ba83d73a4c0207c76a20733b617d)]:
  - @astryx-vue/core@0.16.1

## 0.16.0

### Patch Changes

- [#550](https://github.com/astryx-vue/astryx-vue/pull/550) [`d27092a`](https://github.com/astryx-vue/astryx-vue/commit/d27092a9f35a07901650fe9100b60dbdadbf86f4) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 读屏播报：同一帧里播报的多条消息按顺序连在一起念，一模一样的重复只念一次，空消息连同还没念的一起清掉；`useAnnounce` 新增 `hasReplace` 选项，让每次按键都重说一遍的状态（MultiSelector、CommandPalette 的搜索状态）只念最新一条；Selector、MultiSelector 的结果播报会收回还没念出去的「加载中」，TextInput、TextArea 的加载圈改为装饰、忙碌由输入框自己念一次；原生模态对话框打开时，播报写进那个对话框自己的区域；EmptyState 的根不再是 live 区域，页面加载后才出现或文字之后变了才播报一次。复制：`useClipboard` 新增 `isFailed`、`announceFailure`、`onError`，CodeBlock 新增 `copyFailedLabel` 和 `copyError` 事件，复制失败时按钮变叉并用 assertive 播报，Timestamp、评论链接和富文本代码块同样；`useOverflow` 新增 `gapToken`、`renderedGap`、`inlineBounds`。其余：可滚动的 LayoutContent、LayoutPanel、StackItem 溢出时是有名字的 group，AppShell 的 `fill` 主区域溢出时成为键盘停靠点；锁滚动在触屏上取消没人接的单指拖动并关掉页面回弹；TreeList 收起时焦点回到行；Selector、MultiSelector 键盘移到的高亮选项画焦点环；强制配色下聚焦的菜单行可见；`useImageMode` 在区域数值变化时重新采样；Calendar 今天在接管服务端 HTML 之后才读，服务端和浏览器不同日期也不再对不上；`useMediaQuery` 每条查询只挂一个监听。
- Updated dependencies [[`d27092a`](https://github.com/astryx-vue/astryx-vue/commit/d27092a9f35a07901650fe9100b60dbdadbf86f4), [`9f4cd31`](https://github.com/astryx-vue/astryx-vue/commit/9f4cd3181d8e390437b3f23b766525e3395d0c22)]:
  - @astryx-vue/core@0.16.0

## 0.15.0

### Patch Changes

- Updated dependencies [[`0dab467`](https://github.com/astryx-vue/astryx-vue/commit/0dab467a81ac4130ac5f33511c69c9fa0b3b30e7), [`b17b492`](https://github.com/astryx-vue/astryx-vue/commit/b17b4922330c59dec2eb8973615848aa1b22e63f)]:
  - @astryx-vue/core@0.15.0

## 0.14.0

### Patch Changes

- Updated dependencies [[`2f825cd`](https://github.com/astryx-vue/astryx-vue/commit/2f825cdf9c5c41cd4de6ab097ab28ee6665ad65e)]:
  - @astryx-vue/core@0.14.0

## 0.13.1

### Patch Changes

- Updated dependencies [[`2ef57bb`](https://github.com/astryx-vue/astryx-vue/commit/2ef57bb652b19c3c320c339f641b9489afe18b1c), [`403286d`](https://github.com/astryx-vue/astryx-vue/commit/403286d491fec9a147fac31250e2a06f4963bbc1)]:
  - @astryx-vue/core@0.13.1

## 0.13.0

### Patch Changes

- Updated dependencies [[`fe992ac`](https://github.com/astryx-vue/astryx-vue/commit/fe992ac67b9b112c3685be0b249ab42dfbb670fc), [`d2849f1`](https://github.com/astryx-vue/astryx-vue/commit/d2849f15a3059c03dab71271bc64e5811fd766ec)]:
  - @astryx-vue/core@0.13.0

## 0.12.1

### Patch Changes

- Updated dependencies [[`a059c14`](https://github.com/astryx-vue/astryx-vue/commit/a059c14bcde7d82367b5bf2f82e6e2b6d81d4b39), [`d74f8eb`](https://github.com/astryx-vue/astryx-vue/commit/d74f8eb77d168e27efbad72a49268dff795d3de5), [`32ea195`](https://github.com/astryx-vue/astryx-vue/commit/32ea1954e3beea4936962d24d555582c8a859b9b)]:
  - @astryx-vue/core@0.12.1

## 0.12.0

### Patch Changes

- Updated dependencies [[`b74909f`](https://github.com/astryx-vue/astryx-vue/commit/b74909fc6e89b8cf365eb9ce41cda4178c69cc99), [`083cd85`](https://github.com/astryx-vue/astryx-vue/commit/083cd85c3e72ee76353719f81598895b13707072)]:
  - @astryx-vue/core@0.12.0

## 0.11.0

### Patch Changes

- Updated dependencies [[`bf97b13`](https://github.com/astryx-vue/astryx-vue/commit/bf97b13f85a406f7e637a8f5b4977546504e28aa)]:
  - @astryx-vue/core@0.11.0

## 0.10.2

### Patch Changes

- Updated dependencies [[`dc8015d`](https://github.com/astryx-vue/astryx-vue/commit/dc8015d7a86410799e01769fc2ee0aa4554dabbf)]:
  - @astryx-vue/core@0.10.2

## 0.10.1

### Patch Changes

- Updated dependencies [[`e869ec3`](https://github.com/astryx-vue/astryx-vue/commit/e869ec3cb4f87419d5f78ddcbf9d5fa1fda63f75)]:
  - @astryx-vue/core@0.10.1

## 0.10.0

### Patch Changes

- Updated dependencies []:
  - @astryx-vue/core@0.10.0

## 0.9.2

### Patch Changes

- Updated dependencies [[`c4f306d`](https://github.com/astryx-vue/astryx-vue/commit/c4f306d4de9b02036f7fc7aae1e9188cd833f535)]:
  - @astryx-vue/core@0.9.2

## 0.9.1

### Patch Changes

- Updated dependencies [[`bd3e926`](https://github.com/astryx-vue/astryx-vue/commit/bd3e92607249ed99ec025c868c6e33690fb2af24)]:
  - @astryx-vue/core@0.9.1

## 0.9.0

### Patch Changes

- [#520](https://github.com/astryx-vue/astryx-vue/pull/520) [`40d7a78`](https://github.com/astryx-vue/astryx-vue/commit/40d7a782e6a420ce21a3d9d2d8fe1dc6b2fd0162) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 公开 `useComponentMessages` 和各组件的内置文案（如 `tableMessages`、`codeBlockMessages`），自己的组件可以只取用到的几组文案。富文本编辑器改用它，打包时不再带上全部组件的文案。
- Updated dependencies [[`40d7a78`](https://github.com/astryx-vue/astryx-vue/commit/40d7a782e6a420ce21a3d9d2d8fe1dc6b2fd0162)]:
  - @astryx-vue/core@0.9.0

## 0.8.0

### Patch Changes

- Updated dependencies [[`76d1bb6`](https://github.com/astryx-vue/astryx-vue/commit/76d1bb68afc03cd54a727b22e8932ec8217862cb)]:
  - @astryx-vue/core@0.8.0

## 0.7.29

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

## 0.7.28

### Patch Changes

- Updated dependencies [[`2bd41f7`](https://github.com/astryx-vue/astryx-vue/commit/2bd41f7c964b4b7bc0e31c7594b4703a34ed2189)]:
  - @astryx-vue/core@0.7.28

## 0.7.27

### Patch Changes

- Updated dependencies [[`cd143dc`](https://github.com/astryx-vue/astryx-vue/commit/cd143dcc55229632183f74c32ae913016782dc07)]:
  - @astryx-vue/core@0.7.27

## 0.7.26

### Patch Changes

- Updated dependencies [[`cc73651`](https://github.com/astryx-vue/astryx-vue/commit/cc73651813d0dc905150a67a8d4377f8f5f882d8), [`90a7127`](https://github.com/astryx-vue/astryx-vue/commit/90a7127a47057e379ff9255cf00c7fe4cee09a79), [`45b95b5`](https://github.com/astryx-vue/astryx-vue/commit/45b95b5ffc4b0c6d3faf8bdf7de1b9f59cfa5f51), [`ce2bfa4`](https://github.com/astryx-vue/astryx-vue/commit/ce2bfa4602747acbafa5e91108be1b755003e041), [`ca023d0`](https://github.com/astryx-vue/astryx-vue/commit/ca023d06a64172f5a17a4f6fc0ecdf233c9b352f), [`d94de78`](https://github.com/astryx-vue/astryx-vue/commit/d94de78d16484142ef7642d410b060e59deec27c), [`6fc4715`](https://github.com/astryx-vue/astryx-vue/commit/6fc471578ecb89aa5cdd4c0c5c6751273bbb02cf), [`473ae5a`](https://github.com/astryx-vue/astryx-vue/commit/473ae5a6c8b9471ac1bcd267760058ad38c89338), [`4e7767f`](https://github.com/astryx-vue/astryx-vue/commit/4e7767f0707c19e4208b003e5f4e767ede363848)]:
  - @astryx-vue/core@0.7.26

## 0.7.25

### Patch Changes

- [#499](https://github.com/astryx-vue/astryx-vue/pull/499) [`88aabd1`](https://github.com/astryx-vue/astryx-vue/commit/88aabd16b6545d9a1b9102fcfbc779fe9aba36c5) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - Link 跟进上游的一组修复。
  
  - 禁用的 Link 不会被调用方传的 `role` 或 `aria-disabled` 换掉禁用状态，读屏仍然读出「已禁用」；调用方传的 `tabindex` 照常生效。启用时，调用方的 `role`、`tabindex`、`aria-disabled`、`aria-label` 也都能落到根元素上。
  - 根元素带上 `data-color`，始终和 `color` 一致，调用方传的同名值不会盖掉它。
  - 放在设了 `maxLines` 的 Text 里的链接会并入文字的行里，外面的截断能从链接中间切开。
  - 没有断点的长标签（比如一串网址）在窄栏里换行，不再撑出容器；按钮形态的 Link 换行后和锚点一样跟随外面的对齐；设了 `maxLines` 的链接在弹性行里也能收窄并画出省略号。
  - RichTextEditor 自动识别邮箱时，匹配耗时和文字长度成正比，粘贴一长串哈希或 base64 不会让页面卡住。
- Updated dependencies [[`eb86f99`](https://github.com/astryx-vue/astryx-vue/commit/eb86f99216430d1c736a63d7b84ab909491e379d), [`10edf09`](https://github.com/astryx-vue/astryx-vue/commit/10edf09cbfac1686d29d08917a9e1782a7dcfb83), [`25e3e52`](https://github.com/astryx-vue/astryx-vue/commit/25e3e5212409f95de8841fa22f6de2ed01c5079d), [`12b3dd9`](https://github.com/astryx-vue/astryx-vue/commit/12b3dd9e586de415324f6288ad44e2985d25b281), [`88aabd1`](https://github.com/astryx-vue/astryx-vue/commit/88aabd16b6545d9a1b9102fcfbc779fe9aba36c5), [`283935c`](https://github.com/astryx-vue/astryx-vue/commit/283935ced65c9d03fb7929e6c128c8e0afcd0298)]:
  - @astryx-vue/core@0.7.25

## 0.7.24

### Patch Changes

- Updated dependencies [[`6a92b59`](https://github.com/astryx-vue/astryx-vue/commit/6a92b59f5baf06d67147403a5b2ea28f6edffbe9)]:
  - @astryx-vue/core@0.7.24

## 0.7.23

### Patch Changes

- Updated dependencies [[`1d5a19c`](https://github.com/astryx-vue/astryx-vue/commit/1d5a19c11fec40d598457896067445b64a344720)]:
  - @astryx-vue/core@0.7.23

## 0.7.22

### Patch Changes

- Updated dependencies [[`20c48f1`](https://github.com/astryx-vue/astryx-vue/commit/20c48f17c0b62e80c233ca7d67e0b63e25b073f5), [`5b9dce9`](https://github.com/astryx-vue/astryx-vue/commit/5b9dce93dd38ed2363e396eb120712edb176f005), [`2a38dd0`](https://github.com/astryx-vue/astryx-vue/commit/2a38dd02da165ade1427f88e839596f29a075699), [`fe5496f`](https://github.com/astryx-vue/astryx-vue/commit/fe5496f0425150f91799da27d1ad1b585e07aaf9), [`cfb4c25`](https://github.com/astryx-vue/astryx-vue/commit/cfb4c256039f483e4dd0860a2ac245114a20453d), [`b9c31f8`](https://github.com/astryx-vue/astryx-vue/commit/b9c31f8af30e04abb0c5f280a8af552f0932deff), [`5b9dce9`](https://github.com/astryx-vue/astryx-vue/commit/5b9dce93dd38ed2363e396eb120712edb176f005), [`09a2429`](https://github.com/astryx-vue/astryx-vue/commit/09a2429529e3f7e71efc0e2241e9df54780221a1), [`6378227`](https://github.com/astryx-vue/astryx-vue/commit/6378227b35868057dd6b0503da763d241319e0ea), [`b9c31f8`](https://github.com/astryx-vue/astryx-vue/commit/b9c31f8af30e04abb0c5f280a8af552f0932deff), [`f63ed1e`](https://github.com/astryx-vue/astryx-vue/commit/f63ed1e87583564a278f4d43fc54fe7e6c09dfc4), [`5b9dce9`](https://github.com/astryx-vue/astryx-vue/commit/5b9dce93dd38ed2363e396eb120712edb176f005), [`41cea82`](https://github.com/astryx-vue/astryx-vue/commit/41cea82675601a1396e4ed5c402421f96c92a36d), [`b9c31f8`](https://github.com/astryx-vue/astryx-vue/commit/b9c31f8af30e04abb0c5f280a8af552f0932deff), [`b9c31f8`](https://github.com/astryx-vue/astryx-vue/commit/b9c31f8af30e04abb0c5f280a8af552f0932deff), [`20c48f1`](https://github.com/astryx-vue/astryx-vue/commit/20c48f17c0b62e80c233ca7d67e0b63e25b073f5), [`b9c31f8`](https://github.com/astryx-vue/astryx-vue/commit/b9c31f8af30e04abb0c5f280a8af552f0932deff), [`b9c31f8`](https://github.com/astryx-vue/astryx-vue/commit/b9c31f8af30e04abb0c5f280a8af552f0932deff), [`a02b3c5`](https://github.com/astryx-vue/astryx-vue/commit/a02b3c5080e714a55e89b71cd89dfe7f15db7571), [`93a2bd6`](https://github.com/astryx-vue/astryx-vue/commit/93a2bd610b7da4be7f8a9bdaf60a998ff3dc87ef), [`6d652d0`](https://github.com/astryx-vue/astryx-vue/commit/6d652d0daa9a479fc3c3d2a647133b50b25d07a8), [`996f0de`](https://github.com/astryx-vue/astryx-vue/commit/996f0debe329d945925dfb633b9e05cc45b6a7fa), [`ea63146`](https://github.com/astryx-vue/astryx-vue/commit/ea6314652240068183179c7edbfdfa1917830857)]:
  - @astryx-vue/core@0.7.22

## 0.7.21

### Patch Changes

- Updated dependencies [[`09406e4`](https://github.com/astryx-vue/astryx-vue/commit/09406e4bd9394300ebe5ddb06a60443a40916b51), [`7cc9752`](https://github.com/astryx-vue/astryx-vue/commit/7cc97528ab7160b7c7b0664b365a78ce407237f5), [`0178b04`](https://github.com/astryx-vue/astryx-vue/commit/0178b0495d010c81d4877af48763e4cb8532baeb), [`10044cd`](https://github.com/astryx-vue/astryx-vue/commit/10044cd7550c3e5234483490b017c33bf59efd29), [`900f0ed`](https://github.com/astryx-vue/astryx-vue/commit/900f0edeb7f06989850b955267249dfff5f3c5b3)]:
  - @astryx-vue/core@0.7.21

## 0.7.20

### Patch Changes

- Updated dependencies [[`ceb6ae3`](https://github.com/astryx-vue/astryx-vue/commit/ceb6ae3cd75452218e7978d7232feed3b817090f)]:
  - @astryx-vue/core@0.7.20

## 0.7.19

### Patch Changes

- Updated dependencies [[`1f1209a`](https://github.com/astryx-vue/astryx-vue/commit/1f1209a3255b5d83226ef24d8f6d25645aeaa833)]:
  - @astryx-vue/core@0.7.19

## 0.7.18

### Patch Changes

- Updated dependencies [[`021bcb4`](https://github.com/astryx-vue/astryx-vue/commit/021bcb467162f0175e3aae49f14a504cb64631ee)]:
  - @astryx-vue/core@0.7.18

## 0.7.17

### Patch Changes

- Updated dependencies [[`dbad081`](https://github.com/astryx-vue/astryx-vue/commit/dbad081f09ced3c3a80089070b3980acb2c41e87)]:
  - @astryx-vue/core@0.7.17

## 0.7.16

### Patch Changes

- Updated dependencies [[`878937f`](https://github.com/astryx-vue/astryx-vue/commit/878937fba15a968ae4d2115f9871190c2854b3d0)]:
  - @astryx-vue/core@0.7.16

## 0.7.15

### Patch Changes

- Updated dependencies [[`9a83bc0`](https://github.com/astryx-vue/astryx-vue/commit/9a83bc0b6d239985f52ad4737f76eb10d634307d)]:
  - @astryx-vue/core@0.7.15

## 0.7.14

### Patch Changes

- Updated dependencies [[`6d4641e`](https://github.com/astryx-vue/astryx-vue/commit/6d4641ec4b35370d51c51d654ee4aee071801c30)]:
  - @astryx-vue/core@0.7.14

## 0.7.13

### Patch Changes

- Updated dependencies [[`9f1f68a`](https://github.com/astryx-vue/astryx-vue/commit/9f1f68a28296b709479407fbca2c1a229e01491e)]:
  - @astryx-vue/core@0.7.13

## 0.7.12

### Patch Changes

- Updated dependencies [[`ca5a8ea`](https://github.com/astryx-vue/astryx-vue/commit/ca5a8eaf3eb9f2dc966d89995697bd3d2feda936)]:
  - @astryx-vue/core@0.7.12

## 0.7.11

### Patch Changes

- Updated dependencies [[`d3a9e5f`](https://github.com/astryx-vue/astryx-vue/commit/d3a9e5f8d58d3c2f1f5302860650e3500fd75796)]:
  - @astryx-vue/core@0.7.11

## 0.7.10

### Patch Changes

- Updated dependencies [[`49efa1f`](https://github.com/astryx-vue/astryx-vue/commit/49efa1f4b1f033a46de76eaf2004be7669bf11fe)]:
  - @astryx-vue/core@0.7.10

## 0.7.9

### Patch Changes

- Updated dependencies [[`8a86866`](https://github.com/astryx-vue/astryx-vue/commit/8a86866bd08cf332afb296e3099b6714c562c8ed)]:
  - @astryx-vue/core@0.7.9

## 0.7.8

### Patch Changes

- [#444](https://github.com/astryx-vue/astryx-vue/pull/444) [`00c41e4`](https://github.com/astryx-vue/astryx-vue/commit/00c41e44bf9c1a5c477898f0fe34eea22b7b97ce) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 修复 RichText 任务勾选框在缩略预览中错位的问题。使用 transform 缩放时，先把视口坐标换算回本地 CSS 像素，再计算位置和 RTL 左偏，确保勾选框仍对齐自己的任务项。
- Updated dependencies [[`63cfdac`](https://github.com/astryx-vue/astryx-vue/commit/63cfdac4324597396e1be4f7029e9a73282a235b), [`09d2796`](https://github.com/astryx-vue/astryx-vue/commit/09d2796d233d2ca7a82aadf1b476d31739b3c0c6)]:
  - @astryx-vue/core@0.7.8

## 0.7.7

### Patch Changes

- Updated dependencies [[`4351a2b`](https://github.com/astryx-vue/astryx-vue/commit/4351a2baf8a5f81a93744994d3621ba40eedef3d)]:
  - @astryx-vue/core@0.7.7

## 0.7.6

### Patch Changes

- Updated dependencies [[`b3a63e7`](https://github.com/astryx-vue/astryx-vue/commit/b3a63e769e1be385051ee892b1f3c73d27702684)]:
  - @astryx-vue/core@0.7.6

## 0.7.5

### Patch Changes

- Updated dependencies [[`9e510f3`](https://github.com/astryx-vue/astryx-vue/commit/9e510f3a8608c8f24656de70aa7545dbd31225b1)]:
  - @astryx-vue/core@0.7.5

## 0.7.4

### Patch Changes

- Updated dependencies [[`30ae6eb`](https://github.com/astryx-vue/astryx-vue/commit/30ae6eba1f83f87b6120081a6d668fa71e50a575)]:
  - @astryx-vue/core@0.7.4

## 0.7.3

### Patch Changes

- Updated dependencies [[`59d5124`](https://github.com/astryx-vue/astryx-vue/commit/59d5124182f376013d12bc8ee6667acc02b58a61)]:
  - @astryx-vue/core@0.7.3

## 0.7.2

### Patch Changes

- Updated dependencies [[`99c6e58`](https://github.com/astryx-vue/astryx-vue/commit/99c6e58da250ce44e7306d12b62bce18e5186256)]:
  - @astryx-vue/core@0.7.2

## 0.7.1

### Patch Changes

- Updated dependencies [[`d54c4a1`](https://github.com/astryx-vue/astryx-vue/commit/d54c4a1e3f9bd97697e3ec4ce93c0db7cbc07668)]:
  - @astryx-vue/core@0.7.1

## 0.7.0

### Patch Changes

- Updated dependencies [[`dacf1fe`](https://github.com/astryx-vue/astryx-vue/commit/dacf1fe1fe16bd653cf15b78798e16819a292b29)]:
  - @astryx-vue/core@0.7.0

## 0.6.1

### Patch Changes

- Updated dependencies [[`f0edcfe`](https://github.com/astryx-vue/astryx-vue/commit/f0edcfec10c33ae019c076a7d05b87665cbcf347), [`fb0dacd`](https://github.com/astryx-vue/astryx-vue/commit/fb0dacdda76aa603025210406e12e4c9b41907f7)]:
  - @astryx-vue/core@0.6.1

## 0.6.0

### Patch Changes

- [#412](https://github.com/astryx-vue/astryx-vue/pull/412) [`2a9b503`](https://github.com/astryx-vue/astryx-vue/commit/2a9b50310e32eb840caac6afe1fbaba65a810f8c) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 修正 Markdown 与富文本的表格边框：每个单元格四条边都画线，不再只有行与行之间的分隔线；表格外沿由表格自身的边框闭合，和格线折叠成一条 1px 的线，不会在边缘叠成双线。两个界面用同一套 `--astryx-color-border` 行线和列线，最后一行、最后一列不重复画线，所以同一张表在 Markdown 阅读状态和富文本里的格子边界一致。
- Updated dependencies [[`88e2214`](https://github.com/astryx-vue/astryx-vue/commit/88e22141ad5d24ce3f6db2aefe082a9df44a5359), [`c4f2aa5`](https://github.com/astryx-vue/astryx-vue/commit/c4f2aa52b3834549263b8a98e7787ef6a54262c3), [`004f655`](https://github.com/astryx-vue/astryx-vue/commit/004f655f04fcae2194eb694c9a6b61b19adaff0a), [`22e9a74`](https://github.com/astryx-vue/astryx-vue/commit/22e9a74dcc1bcc38bea4bb8499212afbddf7bbd1), [`9685f9a`](https://github.com/astryx-vue/astryx-vue/commit/9685f9a39d4b01c73f59237f1cff0326bd60864e), [`6d366de`](https://github.com/astryx-vue/astryx-vue/commit/6d366de2fac28a02a75315f0b7283a5eed100ca1), [`78d5669`](https://github.com/astryx-vue/astryx-vue/commit/78d56695cc7ee13c01d3347e4b7dd5ce24665c7a), [`2a9b503`](https://github.com/astryx-vue/astryx-vue/commit/2a9b50310e32eb840caac6afe1fbaba65a810f8c), [`346ff39`](https://github.com/astryx-vue/astryx-vue/commit/346ff392db97126214613c6b5608a173b79240a8), [`a74832f`](https://github.com/astryx-vue/astryx-vue/commit/a74832fee24df16e017324f5fb80e8eff76c9baa), [`7ba5cb9`](https://github.com/astryx-vue/astryx-vue/commit/7ba5cb9a0de1d4e824baf235ec23524f4c11be7b)]:
  - @astryx-vue/core@0.6.0

## 0.5.2

### Patch Changes

- Updated dependencies [[`748f379`](https://github.com/astryx-vue/astryx-vue/commit/748f37980c93fbc5d2f90a07d8a488e34a4fcecd)]:
  - @astryx-vue/core@0.5.2

## 0.5.1

### Patch Changes

- [#257](https://github.com/astryx-vue/astryx-vue/pull/257) [`5688596`](https://github.com/astryx-vue/astryx-vue/commit/5688596e50ead2c7ad8ed458a6a76ddba3850fad) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 修正富文本的几处样式：代码块的语言名和复制按钮不再溢出代码块；聚焦框改成和 `TextArea` 一致；表格单元格的段落不再留上下外边距，单元格高度和原版一致；代码块背景和边框改用 core 的 `--astryx-code-block-*` 变量。
- Updated dependencies []:
  - @astryx-vue/core@0.5.1

## 0.5.0

### Minor Changes

- **新包 `@astryx-vue/richtext`：富文本编辑器首发。**
  
  - `RichTextEditor`：基于 Lexical 的所见即所得编辑器。标题、列表、引用、链接、代码块、表格、分割线；撤销重做；输入 `# `、`- ` 变成标题和列表；按 Escape 再按 Tab 离开编辑器。只读和禁用是两种状态，读屏软件读得出区别。
  - `RichTextEditorToolbar`：块格式、行内格式、链接对话框（Cmd/Ctrl+K）。图标可以被主题用 `richtext:*` 键换掉。
  - `RichTextView`：只读视图，是文档内容而不是表单控件。内容读不出来时不会带崩页面，改走 `errorFallback` 插槽。
  - 任务项勾选框、代码块标题栏与复制按钮、代码语法高亮、表格列宽、自动链接插件 `RichTextEditorAutoLinkPlugin`。
  - Markdown 原样往返：`markdownToEditorStateJSON` 和 `editorStateJSONToMarkdown`。没改过的块原样导出，只有改动过的块用规范写法。从 `@astryx-vue/richtext/markdown` 引入，服务端可用。
  - Markdown 插件节点：`createRichTextExtension` 加 `markdownExtensions`，节点按 core 的 `Markdown` 一样渲染，当成一个整体编辑。
  - Lexical（`lexical` 和 `@lexical/*`，锁在 0.52）是可选依赖，使用者自己安装。
  
  **core 和 themes 同步升到 0.5.0**（三个包共用一条版本线）：
  
  - 按钮字重、`Text` 的默认颜色（次要文字不再被压成主色）。
  - 表格：内边距、列宽计算、选择列宽度、分组头高度。表格数据模式的列宽现在按声明的比例分配。
  - `Toolbar` 外面套了 `Section`，`variant` 新增 `section`。
  - `StatusDot` 补上 `accent`；`Button` 接上 `icon` 属性；`OverflowList` 按真实的溢出内容测量；`Table` 的 `column.header` 可以传函数。
  - Markdown：标题间距按源文档的标题深度取；`parseInlineAst` 现在能读出放在原文开头的插件语法，起点偏移不再出现 -1。

### Patch Changes

- Updated dependencies []:
  - @astryx-vue/core@0.5.0
