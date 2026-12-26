# @astryx-vue/charts

## 0.16.0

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

## 0.15.2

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

## 0.15.1

### Patch Changes

- Updated dependencies [[`ea4c48f`](https://github.com/astryx-vue/astryx-vue/commit/ea4c48f40bbfa98cb0d1e627306508b9afa1bf69)]:
  - @astryx-vue/core@0.59.0

## 0.15.0

### Minor Changes

- [#785](https://github.com/astryx-vue/astryx-vue/pull/785) [`d2725c6`](https://github.com/astryx-vue/astryx-vue/commit/d2725c6d5abfb6ecf4729883ce02783878ddd3dd) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - - `Chart` 新增 `bottomAxisTitle`、`leftAxisTitle` 轴标题预留空间、截断悬停/轻触全文提示与完整本地化读屏描述，并对标题与副标题按自身文字方向做双向隔离。
  - `ChartAxis` 为分类轴引入按词换行、旋转、截断、抽稀与四边空间协调（新增 `maxLabelLines`），连续轴保持原有行为。
  - `compactNumber`、`percent`、`currency`、`fullNumber` 与连续 x 定位共用 `isMissingValue`，将空白字符串与布尔值视为缺失值，消除 `-0` 舍入负号，并为 `currency` 新增 `{ compact: false }` 完整金额选项与小数位校验。
  - `@astryx-vue/core` 新增内部子路径导出 `./internal/text-direction` 供同仓库包复用 `cutTextDirection`。

### Patch Changes

- Updated dependencies [[`d2725c6`](https://github.com/astryx-vue/astryx-vue/commit/d2725c6d5abfb6ecf4729883ce02783878ddd3dd), [`d2725c6`](https://github.com/astryx-vue/astryx-vue/commit/d2725c6d5abfb6ecf4729883ce02783878ddd3dd), [`d2725c6`](https://github.com/astryx-vue/astryx-vue/commit/d2725c6d5abfb6ecf4729883ce02783878ddd3dd), [`d2725c6`](https://github.com/astryx-vue/astryx-vue/commit/d2725c6d5abfb6ecf4729883ce02783878ddd3dd)]:
  - @astryx-vue/core@0.58.0

## 0.14.1

### Patch Changes

- Updated dependencies [[`85612d0`](https://github.com/astryx-vue/astryx-vue/commit/85612d020616dff9361c8442fc94968819ef056d)]:
  - @astryx-vue/core@0.57.0

## 0.14.0

### Minor Changes

- [#773](https://github.com/astryx-vue/astryx-vue/pull/773) [`1cefef2`](https://github.com/astryx-vue/astryx-vue/commit/1cefef245dac8bb0721d237d8238ea22d4670016) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 新增 `fullNumber(options?)` 格式化函数：不用缩写，按语言习惯分组写出完整数字，如 `1,234,567`；小数默认最多三位，可用 `minimumFractionDigits`、`maximumFractionDigits` 调整。

### Patch Changes

- Updated dependencies [[`d940689`](https://github.com/astryx-vue/astryx-vue/commit/d94068988051052139bf02476c27a81d4c366731)]:
  - @astryx-vue/core@0.56.1

## 0.13.8

### Patch Changes

- Updated dependencies [[`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208), [`6f45eef`](https://github.com/astryx-vue/astryx-vue/commit/6f45eef15d32785ed8a57f304129aa700a4d2208)]:
  - @astryx-vue/core@0.56.0

## 0.13.7

### Patch Changes

- Updated dependencies [[`53e36da`](https://github.com/astryx-vue/astryx-vue/commit/53e36da8787cc99df86a25b816109f5c3c95897a)]:
  - @astryx-vue/core@0.55.0

## 0.13.6

### Patch Changes

- Updated dependencies [[`d64ec50`](https://github.com/astryx-vue/astryx-vue/commit/d64ec50760fece88e0b0359f5492d8945299c9fc)]:
  - @astryx-vue/core@0.54.0

## 0.13.5

### Patch Changes

- Updated dependencies [[`402ac63`](https://github.com/astryx-vue/astryx-vue/commit/402ac633fc2d32d9ae4699e62caa5f472d702aec), [`402ac63`](https://github.com/astryx-vue/astryx-vue/commit/402ac633fc2d32d9ae4699e62caa5f472d702aec), [`402ac63`](https://github.com/astryx-vue/astryx-vue/commit/402ac633fc2d32d9ae4699e62caa5f472d702aec), [`402ac63`](https://github.com/astryx-vue/astryx-vue/commit/402ac633fc2d32d9ae4699e62caa5f472d702aec)]:
  - @astryx-vue/core@0.53.0

## 0.13.4

### Patch Changes

- Updated dependencies [[`58a5692`](https://github.com/astryx-vue/astryx-vue/commit/58a56928596c5caae49e231fd424d6065b47f432), [`0ce92f2`](https://github.com/astryx-vue/astryx-vue/commit/0ce92f20829ddec768427213c7c3e75cf05190d3), [`c368779`](https://github.com/astryx-vue/astryx-vue/commit/c36877915b5456ed4d9b5696831bf2e5c2a5f189), [`c368779`](https://github.com/astryx-vue/astryx-vue/commit/c36877915b5456ed4d9b5696831bf2e5c2a5f189), [`71ce32d`](https://github.com/astryx-vue/astryx-vue/commit/71ce32db49ad61e49846ec96c2d762bb9db6a878), [`58a5692`](https://github.com/astryx-vue/astryx-vue/commit/58a56928596c5caae49e231fd424d6065b47f432), [`0076b72`](https://github.com/astryx-vue/astryx-vue/commit/0076b723db5d40c24979d4756c459ffae0c37c42), [`76eeb6c`](https://github.com/astryx-vue/astryx-vue/commit/76eeb6cdf0a98ab80e79dc1a237f65374bcd6c0b)]:
  - @astryx-vue/core@0.52.0

## 0.13.3

### Patch Changes

- Updated dependencies [[`e809bfe`](https://github.com/astryx-vue/astryx-vue/commit/e809bfe34bd5e0ddba8e9ad631ab0d519788a351)]:
  - @astryx-vue/core@0.51.0

## 0.13.2

### Patch Changes

- [#736](https://github.com/astryx-vue/astryx-vue/pull/736) [`c75e03f`](https://github.com/astryx-vue/astryx-vue/commit/c75e03f428b258eb5df5dab1c6aa917ddc0dd465) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 主题设了 `motion.reducedMotion: 'always'` 时，所有响应「减少动态效果」的组件样式和脚本都同样生效：旋转、滑动、过渡立即落定，浮层在手指操作下原地淡入，按压淡出、吸附翻页、标签栏回顶、3D 图表自动旋转等也不再只看系统设置。
- Updated dependencies [[`c75e03f`](https://github.com/astryx-vue/astryx-vue/commit/c75e03f428b258eb5df5dab1c6aa917ddc0dd465)]:
  - @astryx-vue/core@0.50.4

## 0.13.1

### Patch Changes

- Updated dependencies []:
  - @astryx-vue/core@0.50.0

## 0.13.0

### Minor Changes

- [#730](https://github.com/astryx-vue/astryx-vue/pull/730) [`30ecbcb`](https://github.com/astryx-vue/astryx-vue/commit/30ecbcb9669355ccca5e9a777caf3a63cc93015f) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 图表的 bar、line、area、dot、candlestick 新增 `formatValue`，Chart 新增 `formatXValue`，提示框和隐藏数据表按它们写值，提示框每行带 `formattedValue`；不读任何数据列的系列不再在提示框里多出一行，画了多个主系列时每行都带系列名。

## 0.12.0

### Minor Changes

- [#729](https://github.com/astryx-vue/astryx-vue/pull/729) [`eef96f2`](https://github.com/astryx-vue/astryx-vue/commit/eef96f201ab069581a744d4933424d928e46af95) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - ChartAxis 新增 `formatTick`，拿到刻度值、语言和历法，内置格式化函数可直接传入（`tickFormat` 保留为已弃用的旧名）；没有格式时连续刻度显示 `String(value)`，年份不再写成 `2,019`；图例在左右两侧时绘图区按剩下的宽度定尺寸，末端的柱子不再被裁掉。

## 0.11.0

### Minor Changes

- [#725](https://github.com/astryx-vue/astryx-vue/pull/725) [`1734b18`](https://github.com/astryx-vue/astryx-vue/commit/1734b18024910da129cb44275f8dcf460753b6c1) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 图表新增 `trendLine()` 趋势线标注；`referenceLine` 支持 `x`、`x2` 涂出 x 区间，分类轴上可写分类名；新增 `follow()`，区间带跟随折线取色、误差条跟随柱子画在自己的柱子上。

## 0.10.15

### Patch Changes

- Updated dependencies [[`f395729`](https://github.com/astryx-vue/astryx-vue/commit/f39572901a9647fe461eb68aef3644da5d41fcc7)]:
  - @astryx-vue/core@0.49.0

## 0.10.14

### Patch Changes

- Updated dependencies [[`f1b43d9`](https://github.com/astryx-vue/astryx-vue/commit/f1b43d99daf0e1847aaef68a25a7615e3b477f1c)]:
  - @astryx-vue/core@0.48.0

## 0.10.13

### Patch Changes

- [#716](https://github.com/astryx-vue/astryx-vue/pull/716) [`65f4624`](https://github.com/astryx-vue/astryx-vue/commit/65f4624313f531d507a965b83e2ba67492cb5b7a) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 文案目录跟进上游 v0.7.18：越南语译文补全；Thumbnail 的「标签 — 图片描述」、lab CommentComposer 斜杠菜单两行、lab Tour 的按钮与进度改由当前语言的文案给出（新增 `tourMessages`）；lab ListInput 不传 `itemName` 时用翻译好的名词，空状态不再给名词加复数词尾或冠词；图表提示框和隐藏数据表把空值读作「无数据」。
- Updated dependencies [[`65f4624`](https://github.com/astryx-vue/astryx-vue/commit/65f4624313f531d507a965b83e2ba67492cb5b7a)]:
  - @astryx-vue/core@0.47.0

## 0.10.12

### Patch Changes

- Updated dependencies [[`f6214e2`](https://github.com/astryx-vue/astryx-vue/commit/f6214e2d244073c5ff7874923dde2638a4ff5c49)]:
  - @astryx-vue/core@0.46.0

## 0.10.11

### Patch Changes

- Updated dependencies [[`2c4b7a6`](https://github.com/astryx-vue/astryx-vue/commit/2c4b7a61118290c892fc1fa491dc3c105ccb92a9), [`2c4b7a6`](https://github.com/astryx-vue/astryx-vue/commit/2c4b7a61118290c892fc1fa491dc3c105ccb92a9), [`2c4b7a6`](https://github.com/astryx-vue/astryx-vue/commit/2c4b7a61118290c892fc1fa491dc3c105ccb92a9), [`2c4b7a6`](https://github.com/astryx-vue/astryx-vue/commit/2c4b7a61118290c892fc1fa491dc3c105ccb92a9)]:
  - @astryx-vue/core@0.45.0

## 0.10.10

### Patch Changes

- Updated dependencies [[`7f8df3a`](https://github.com/astryx-vue/astryx-vue/commit/7f8df3a735ee9336d78ba5f950c00ec706e30075), [`7f8df3a`](https://github.com/astryx-vue/astryx-vue/commit/7f8df3a735ee9336d78ba5f950c00ec706e30075)]:
  - @astryx-vue/core@0.44.0

## 0.10.9

### Patch Changes

- Updated dependencies [[`7091216`](https://github.com/astryx-vue/astryx-vue/commit/7091216e126a2a6f4469aee51c75d0004d52c8d1), [`44f9b4d`](https://github.com/astryx-vue/astryx-vue/commit/44f9b4dfc6232d52e7462825aac507d44ee679c0)]:
  - @astryx-vue/core@0.43.0

## 0.10.8

### Patch Changes

- Updated dependencies [[`852bdbf`](https://github.com/astryx-vue/astryx-vue/commit/852bdbfa4dd4e2b5ab0003d5537e200eaf6fa547), [`90380bc`](https://github.com/astryx-vue/astryx-vue/commit/90380bcc5cde8902e107ba2fa1ab6479c59d1561), [`dab0232`](https://github.com/astryx-vue/astryx-vue/commit/dab0232a9b77719a6aa62d931954a22569fbde48)]:
  - @astryx-vue/core@0.42.0

## 0.10.7

### Patch Changes

- Updated dependencies [[`612e54b`](https://github.com/astryx-vue/astryx-vue/commit/612e54bb3e77845545a81ed2b18142b6039d1aef)]:
  - @astryx-vue/core@0.41.0

## 0.10.6

### Patch Changes

- Updated dependencies [[`21f1c19`](https://github.com/astryx-vue/astryx-vue/commit/21f1c19715b8b7a9400ea089826e6c5fb1b8fef2), [`c88c676`](https://github.com/astryx-vue/astryx-vue/commit/c88c6761b00d2b98a23215a1308b02e618fbbdca), [`c88c676`](https://github.com/astryx-vue/astryx-vue/commit/c88c6761b00d2b98a23215a1308b02e618fbbdca), [`c88c676`](https://github.com/astryx-vue/astryx-vue/commit/c88c6761b00d2b98a23215a1308b02e618fbbdca)]:
  - @astryx-vue/core@0.40.0

## 0.10.5

### Patch Changes

- Updated dependencies [[`80d3280`](https://github.com/astryx-vue/astryx-vue/commit/80d3280dbb0aafafce7a4c22a9797c3573661f13), [`80d3280`](https://github.com/astryx-vue/astryx-vue/commit/80d3280dbb0aafafce7a4c22a9797c3573661f13)]:
  - @astryx-vue/core@0.39.0

## 0.10.4

### Patch Changes

- Updated dependencies [[`7334333`](https://github.com/astryx-vue/astryx-vue/commit/73343337fa497d3bf4b9f813e1c89f9921ffd5f0), [`a8ff6f5`](https://github.com/astryx-vue/astryx-vue/commit/a8ff6f57ef576333c7b547fc29d9da6b54c4e66d)]:
  - @astryx-vue/core@0.38.0

## 0.10.3

### Patch Changes

- Updated dependencies [[`ab6ebe1`](https://github.com/astryx-vue/astryx-vue/commit/ab6ebe14956ea4157041898935efd65bf0cce9ac)]:
  - @astryx-vue/core@0.37.0

## 0.10.2

### Patch Changes

- Updated dependencies [[`e31a91c`](https://github.com/astryx-vue/astryx-vue/commit/e31a91cbb23b0032eb60e2ff75895b246206af04), [`e31a91c`](https://github.com/astryx-vue/astryx-vue/commit/e31a91cbb23b0032eb60e2ff75895b246206af04), [`e31a91c`](https://github.com/astryx-vue/astryx-vue/commit/e31a91cbb23b0032eb60e2ff75895b246206af04)]:
  - @astryx-vue/core@0.36.0

## 0.10.1

### Patch Changes

- Updated dependencies [[`0911d08`](https://github.com/astryx-vue/astryx-vue/commit/0911d088d7f71af5fd7f5bf48b63104d430372c6), [`0d0e09b`](https://github.com/astryx-vue/astryx-vue/commit/0d0e09b647f4a538d85896ab78c1bb9550b90e37), [`9a902a4`](https://github.com/astryx-vue/astryx-vue/commit/9a902a4ec8cd9f176ce1d93d862af6f7eb820f61)]:
  - @astryx-vue/core@0.35.0

## 0.10.0

### Minor Changes

- [#639](https://github.com/astryx-vue/astryx-vue/pull/639) [`1f7dee0`](https://github.com/astryx-vue/astryx-vue/commit/1f7dee0a241d9dbb9c03d16a67b10bd306593aa7) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 图表对齐上游：
  - `line()`、`area()`、`band()` 默认用直线段连点，要平滑曲线自己写 `curve: 'monotone'`。
  - 新增 `ChartValueFormat` 类型；内置的 `compactNumber`、`percent`、`shortDate`、`monthYear` 和 `currency()` 的返回值都能直接赋给它，值是 `null` 或 `undefined` 时返回 `undefined`（不再写成「0」「0%」「$0」或「null」）；`currency()` 返回的函数还接受调用时给的语言，工厂里指定的语言优先。
  - `ChartAxis` 的 `tickFormat` 可以返回 `null` 或 `undefined`，此时显示默认刻度文字；刻度抽稀后一定保留最后一个，距离前一个不足一个步长时顶替它。
  - 带圆点的折线和散点图把线性 x 范围往里收圆点半径，首尾的圆点不再被绘图区裁掉一半。
  - 分类 x 轴忽略 `xDomain`，柱子和其他标记不再因为线性比例尺放不下分类名而画不出来。
  - 面积图的渐变 id 整页唯一，同一页上两张画同一个系列的图不再互相引用渐变。

### Patch Changes

- Updated dependencies [[`2243356`](https://github.com/astryx-vue/astryx-vue/commit/22433567c3f9e208c9891c602cc4a3fcebfb7c5c), [`3da104c`](https://github.com/astryx-vue/astryx-vue/commit/3da104caa55b576f143ce968f729152b2aee78ff), [`d446b57`](https://github.com/astryx-vue/astryx-vue/commit/d446b570465a4175a84e3b2094e5d35c03c3a049), [`818a388`](https://github.com/astryx-vue/astryx-vue/commit/818a38871c0afc3e78ccb487f8d737a33ec3af49), [`ec357d0`](https://github.com/astryx-vue/astryx-vue/commit/ec357d061efa91437a1ed9a852108164a92255f7)]:
  - @astryx-vue/core@0.34.0

## 0.9.31

### Patch Changes

- [#629](https://github.com/astryx-vue/astryx-vue/pull/629) [`e5a6438`](https://github.com/astryx-vue/astryx-vue/commit/e5a6438c9fce3b10d92f34ba58be07e8d2efb0cd) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 图表包的类型声明用到了 d3-scale 和 d3-shape 的类型，现在随包一起安装对应的 `@types`，没开 `skipLibCheck` 的项目不再报找不到类型。

## 0.9.30

### Patch Changes

- Updated dependencies [[`3bafa56`](https://github.com/astryx-vue/astryx-vue/commit/3bafa56870e9f491c9f0cb4be4a84232773d61ea)]:
  - @astryx-vue/core@0.33.0

## 0.9.29

### Patch Changes

- Updated dependencies [[`e502448`](https://github.com/astryx-vue/astryx-vue/commit/e502448b10848a3752c9f5f41fd3f3af79e69e72)]:
  - @astryx-vue/core@0.32.0

## 0.9.28

### Patch Changes

- Updated dependencies [[`a23cb50`](https://github.com/astryx-vue/astryx-vue/commit/a23cb50279f130df2b3ef4fb83cdaa5b9dfb3663)]:
  - @astryx-vue/core@0.31.0

## 0.9.27

### Patch Changes

- Updated dependencies [[`7b1e341`](https://github.com/astryx-vue/astryx-vue/commit/7b1e3418e31dcafd7574ab8f895877ce49fe8ca3)]:
  - @astryx-vue/core@0.30.0

## 0.9.26

### Patch Changes

- Updated dependencies [[`ab1fac0`](https://github.com/astryx-vue/astryx-vue/commit/ab1fac025296f8cf7718c4fa9fd16b6bd30b1453)]:
  - @astryx-vue/core@0.29.0

## 0.9.25

### Patch Changes

- Updated dependencies [[`5d52498`](https://github.com/astryx-vue/astryx-vue/commit/5d52498bb80eb41ed2c29e73af37b91ca8483afa)]:
  - @astryx-vue/core@0.28.0

## 0.9.24

### Patch Changes

- Updated dependencies [[`89336db`](https://github.com/astryx-vue/astryx-vue/commit/89336db6111042c8304e548fd913d55ada404b05), [`8890c87`](https://github.com/astryx-vue/astryx-vue/commit/8890c87dff026c5e2d883fec12ee3db97335ad96)]:
  - @astryx-vue/core@0.27.0

## 0.9.23

### Patch Changes

- Updated dependencies [[`ec208da`](https://github.com/astryx-vue/astryx-vue/commit/ec208dae73420d8a2d053b238b5b6dde01c8c960), [`33cec03`](https://github.com/astryx-vue/astryx-vue/commit/33cec037092f04970b22a9265f365660f88c95a7), [`57250a9`](https://github.com/astryx-vue/astryx-vue/commit/57250a95eac0080bc86f795d96e5daf2b50dc0b0), [`500b7bb`](https://github.com/astryx-vue/astryx-vue/commit/500b7bb7ccab6c36627ae837180dbbe8f75b0f5c), [`d4a40a6`](https://github.com/astryx-vue/astryx-vue/commit/d4a40a6b1c2dc0bf5b3073f1786c2f2eb6a41a9c), [`c66168c`](https://github.com/astryx-vue/astryx-vue/commit/c66168c00e9f06435ae85cf4e170e7d178ca54bb), [`627d55a`](https://github.com/astryx-vue/astryx-vue/commit/627d55a2bd93c04b03009fbf92783f5de983d615), [`ee32ea2`](https://github.com/astryx-vue/astryx-vue/commit/ee32ea2a72a6a69f76fee6b511bdea0c5ff29793)]:
  - @astryx-vue/core@0.26.0

## 0.9.22

### Patch Changes

- Updated dependencies [[`996b581`](https://github.com/astryx-vue/astryx-vue/commit/996b58189e8e9764c33a6ea450b906f27563d521), [`1cd234e`](https://github.com/astryx-vue/astryx-vue/commit/1cd234e37cf1b8adfbcb4bbb1fd8ed57e2953c9d), [`9c99822`](https://github.com/astryx-vue/astryx-vue/commit/9c99822375b82404b48b2e93a01a5cbf666e78a5)]:
  - @astryx-vue/core@0.25.0

## 0.9.21

### Patch Changes

- Updated dependencies [[`d700d0d`](https://github.com/astryx-vue/astryx-vue/commit/d700d0dc97ad83056d72fa10a8985e1964b16854), [`8a56364`](https://github.com/astryx-vue/astryx-vue/commit/8a56364b5c1892ec4af4dc6736e4fe08edaa5ad2)]:
  - @astryx-vue/core@0.24.0

## 0.9.20

### Patch Changes

- Updated dependencies [[`b4c1246`](https://github.com/astryx-vue/astryx-vue/commit/b4c124601db95576e89bd372cb3a35f0f30bbe57), [`cb9b686`](https://github.com/astryx-vue/astryx-vue/commit/cb9b686abf974dc69c59b61072cc77aa4008cb75), [`09ce82c`](https://github.com/astryx-vue/astryx-vue/commit/09ce82c05935e677b00f8c301e877ce7817fa930), [`e54c2eb`](https://github.com/astryx-vue/astryx-vue/commit/e54c2ebe572c5fb88343175f9f0c67c56999d197)]:
  - @astryx-vue/core@0.23.0

## 0.9.19

### Patch Changes

- Updated dependencies [[`4659181`](https://github.com/astryx-vue/astryx-vue/commit/46591818f1f678ac81b6cf86a847cf8929008103)]:
  - @astryx-vue/core@0.22.0

## 0.9.18

### Patch Changes

- Updated dependencies [[`6e36420`](https://github.com/astryx-vue/astryx-vue/commit/6e36420c236439f2e81584d905501be1b63d79c3)]:
  - @astryx-vue/core@0.21.0

## 0.9.17

### Patch Changes

- [#580](https://github.com/astryx-vue/astryx-vue/pull/580) [`d14bab0`](https://github.com/astryx-vue/astryx-vue/commit/d14bab0a6236ca38b3874dfbb6e196bfbcebc661) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 日期与时间：日历按月格式化日期更快（同一语言和格式只建一次格式化器）；日优先的语言（如 en-GB）里 `12/01/2` 这类不完整的数字文字不再被当成月优先的日期；`createISOTimeString` 只认一位或两位数字的 `H:M`、`H:M:S`，`2:30 PM` 这类文字返回 null；没有整分钟落在范围内时，`clampTime` 保留边界本身而不是落到范围外；图表颜色解析遇到 `constructor`、`__proto__` 这类名字返回 null，不再得到 NaN 颜色。
- Updated dependencies [[`04df208`](https://github.com/astryx-vue/astryx-vue/commit/04df2084111d41780ec2c58efd68a3d1e5ba1288), [`d14bab0`](https://github.com/astryx-vue/astryx-vue/commit/d14bab0a6236ca38b3874dfbb6e196bfbcebc661), [`21f37ba`](https://github.com/astryx-vue/astryx-vue/commit/21f37baaa173c85e9892a91e2e15e59f8d1c56db)]:
  - @astryx-vue/core@0.20.1

## 0.9.16

### Patch Changes

- Updated dependencies [[`4c7b227`](https://github.com/astryx-vue/astryx-vue/commit/4c7b2277f9643201e9c37a39856941b821142dd4)]:
  - @astryx-vue/core@0.20.0

## 0.9.15

### Patch Changes

- Updated dependencies [[`dbc08b8`](https://github.com/astryx-vue/astryx-vue/commit/dbc08b8abccd4b06c24d1be3771a679801bea68f), [`427fe3c`](https://github.com/astryx-vue/astryx-vue/commit/427fe3c616eca359f46cf20dbe13d6965e3e9d16), [`eca17f2`](https://github.com/astryx-vue/astryx-vue/commit/eca17f24b65bd2e4860f223d687f0b6c12a93b1b)]:
  - @astryx-vue/core@0.19.0

## 0.9.14

### Patch Changes

- Updated dependencies [[`3482ec8`](https://github.com/astryx-vue/astryx-vue/commit/3482ec86f1a322a9fea811d67d456166e0378986), [`8f246ae`](https://github.com/astryx-vue/astryx-vue/commit/8f246ae8499d5cd9b1ac56db6e9ee441a2a5fc9a)]:
  - @astryx-vue/core@0.18.0

## 0.9.13

### Patch Changes

- Updated dependencies [[`a9ae1a0`](https://github.com/astryx-vue/astryx-vue/commit/a9ae1a0767b1781ec2af2333b0fc50f07f218b56), [`b272df5`](https://github.com/astryx-vue/astryx-vue/commit/b272df56af84a0ad60f9044a3c582221e7f4c52b), [`815fd22`](https://github.com/astryx-vue/astryx-vue/commit/815fd22cd455f3bf03ecfee74ee1d5260c925c4f)]:
  - @astryx-vue/core@0.17.0

## 0.9.12

### Patch Changes

- Updated dependencies [[`d27092a`](https://github.com/astryx-vue/astryx-vue/commit/d27092a9f35a07901650fe9100b60dbdadbf86f4), [`9f4cd31`](https://github.com/astryx-vue/astryx-vue/commit/9f4cd3181d8e390437b3f23b766525e3395d0c22)]:
  - @astryx-vue/core@0.16.0

## 0.9.11

### Patch Changes

- Updated dependencies [[`0dab467`](https://github.com/astryx-vue/astryx-vue/commit/0dab467a81ac4130ac5f33511c69c9fa0b3b30e7), [`b17b492`](https://github.com/astryx-vue/astryx-vue/commit/b17b4922330c59dec2eb8973615848aa1b22e63f)]:
  - @astryx-vue/core@0.15.0

## 0.9.10

### Patch Changes

- Updated dependencies [[`2f825cd`](https://github.com/astryx-vue/astryx-vue/commit/2f825cdf9c5c41cd4de6ab097ab28ee6665ad65e)]:
  - @astryx-vue/core@0.14.0

## 0.9.9

### Patch Changes

- Updated dependencies [[`fe992ac`](https://github.com/astryx-vue/astryx-vue/commit/fe992ac67b9b112c3685be0b249ab42dfbb670fc), [`d2849f1`](https://github.com/astryx-vue/astryx-vue/commit/d2849f15a3059c03dab71271bc64e5811fd766ec)]:
  - @astryx-vue/core@0.13.0

## 0.9.8

### Patch Changes

- Updated dependencies [[`b74909f`](https://github.com/astryx-vue/astryx-vue/commit/b74909fc6e89b8cf365eb9ce41cda4178c69cc99), [`083cd85`](https://github.com/astryx-vue/astryx-vue/commit/083cd85c3e72ee76353719f81598895b13707072)]:
  - @astryx-vue/core@0.12.0

## 0.9.7

### Patch Changes

- Updated dependencies [[`bf97b13`](https://github.com/astryx-vue/astryx-vue/commit/bf97b13f85a406f7e637a8f5b4977546504e28aa)]:
  - @astryx-vue/core@0.11.0

## 0.9.6

### Patch Changes

- [#532](https://github.com/astryx-vue/astryx-vue/pull/532) [`41a3277`](https://github.com/astryx-vue/astryx-vue/commit/41a32773b15cdbc36962d70c6bbb75c89394ac9e) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - RadialChart 的提示框只在 `interactive` 打开时响应触摸，关掉时触摸交给页面；ChartZoom 只有横向分量的滚轮不再拦住页面滚动；`shortDate`、`monthYear` 可以传入历法。

## 0.9.5

### Patch Changes

- Updated dependencies []:
  - @astryx-vue/core@0.10.0

## 0.9.4

### Patch Changes

- Updated dependencies [[`40d7a78`](https://github.com/astryx-vue/astryx-vue/commit/40d7a782e6a420ce21a3d9d2d8fe1dc6b2fd0162)]:
  - @astryx-vue/core@0.9.0

## 0.9.3

### Patch Changes

- Updated dependencies [[`76d1bb6`](https://github.com/astryx-vue/astryx-vue/commit/76d1bb68afc03cd54a727b22e8932ec8217862cb)]:
  - @astryx-vue/core@0.8.0

## 0.9.2

### Patch Changes

- [#487](https://github.com/astryx-vue/astryx-vue/pull/487) [`b6b9fbd`](https://github.com/astryx-vue/astryx-vue/commit/b6b9fbd7bfdd918058f30db187513be0b7e28a2f) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 3D 图表和径向图表写进 SVG 的坐标舍到 3 位小数（3D 的深度舍到 6 位），和 d3-shape 生成路径的精度一致。`Math.sin`、`Math.cos` 的结果由 JS 引擎自行近似，Node 和浏览器可能只差最后一位，之前服务端渲染的坐标和 hydration 算出的对不上。
- Updated dependencies [[`09406e4`](https://github.com/astryx-vue/astryx-vue/commit/09406e4bd9394300ebe5ddb06a60443a40916b51), [`7cc9752`](https://github.com/astryx-vue/astryx-vue/commit/7cc97528ab7160b7c7b0664b365a78ce407237f5), [`0178b04`](https://github.com/astryx-vue/astryx-vue/commit/0178b0495d010c81d4877af48763e4cb8532baeb), [`10044cd`](https://github.com/astryx-vue/astryx-vue/commit/10044cd7550c3e5234483490b017c33bf59efd29), [`900f0ed`](https://github.com/astryx-vue/astryx-vue/commit/900f0edeb7f06989850b955267249dfff5f3c5b3)]:
  - @astryx-vue/core@0.7.21

## 0.9.1

### Patch Changes

- [#470](https://github.com/astryx-vue/astryx-vue/pull/470) [`bef8ed0`](https://github.com/astryx-vue/astryx-vue/commit/bef8ed04e4eaf33de8de05e046e8e0647f83fc63) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 修复 ChartBrush 手机斜向拖动被原生滚动打断的问题，并在 pointercancel 时丢弃未完成选区而不是误提交；ChartZoom 使用相同的根 SVG 触摸约束。

## 0.9.0

### Minor Changes

- [#469](https://github.com/astryx-vue/astryx-vue/pull/469) [`2e3ad0a`](https://github.com/astryx-vue/astryx-vue/commit/2e3ad0a24576ab674c600ba73ba10cccad538079) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 新增 ThreeDChart、ThreeDScatter、ThreeDBar、ThreeDGrid、ThreeDAxis、ThreeDSurface 和 use3D，提供纯 SVG 三维投影、深度排序、指针/键盘相机控制、自动旋转和减少动态效果支持。

## 0.8.0

### Minor Changes

- [#468](https://github.com/astryx-vue/astryx-vue/pull/468) [`7dad994`](https://github.com/astryx-vue/astryx-vue/commit/7dad994c3da3bc7eb72dfd9c5b9f290a9e97ead2) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 新增 SankeyChart、SankeyGrid、SankeyLink、SankeyNode、SankeyLabel 和 useSankey，支持自动/显式分列、渐变流向带、响应式滚动、标签、SSR 和无障碍数据表。

## 0.7.1

### Patch Changes

- [#466](https://github.com/astryx-vue/astryx-vue/pull/466) [`cb8377a`](https://github.com/astryx-vue/astryx-vue/commit/cb8377ae0e3bacca93319e0ac28cd9b071b99ceb) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - ChartZoom 工具栏改用 core Icon 承载标准放大、缩小和刷新图形，修正 reset 图标辨识度并统一尺寸与居中。

## 0.7.0

### Minor Changes

- [#464](https://github.com/astryx-vue/astryx-vue/pull/464) [`1a3e7b0`](https://github.com/astryx-vue/astryx-vue/commit/1a3e7b088a071a78ee52708330261ca44e1fb794) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 新增完整 Radial 组件族：雷达图、饼图/donut、网格、面积、轴标签、真实扇区圆角、悬停/触摸提示框、响应式尺寸、SSR 和无障碍数据表。

## 0.6.0

### Minor Changes

- [#463](https://github.com/astryx-vue/astryx-vue/pull/463) [`258c023`](https://github.com/astryx-vue/astryx-vue/commit/258c023a6e88934c0d87434c62e9023def979abf) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 新增 `useChartRange` 组合式函数，用受控 x/y domain 管理流式数据，支持滑动窗口、自动 y 范围、固定范围、padding、零点居中和重置。

## 0.5.0

### Minor Changes

- [#462](https://github.com/astryx-vue/astryx-vue/pull/462) [`ed329c6`](https://github.com/astryx-vue/astryx-vue/commit/ed329c646331bed771edc22b858509f03c2452be) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 新增 `m4Reduce` 大数据折线缩减工具，按像素桶保留首点、尾点、最低点和最高点，并支持自定义 x 轴范围。

## 0.4.0

### Minor Changes

- [#459](https://github.com/astryx-vue/astryx-vue/pull/459) [`c52b154`](https://github.com/astryx-vue/astryx-vue/commit/c52b154a480506c596ead260af886e1bec130a63) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 新增 ChartZoom，支持滚轮和双指缩放、拖动平移、x/y 轴向限制、分类 x 轴保护，以及放大、缩小、重置工具栏。

## 0.3.0

### Minor Changes

- [#458](https://github.com/astryx-vue/astryx-vue/pull/458) [`0f3f490`](https://github.com/astryx-vue/astryx-vue/commit/0f3f490a8fa77c7993e34081470c67bf3f94d4e0) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 新增 ChartSelect，支持点击或触摸最近数据点、受控选中项、选中圆环，以及 Shift/Meta 多选切换。

## 0.2.0

### Minor Changes

- [#454](https://github.com/astryx-vue/astryx-vue/pull/454) [`463244a`](https://github.com/astryx-vue/astryx-vue/commit/463244ae0a4eba3f00a6daae9f6f175a88d63706) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 新增 ChartBrush：在 Chart 的 interactions 插槽中拖动选择 x 或 xy 数据范围，返回数据坐标与命中行，支持点击清除。

## 0.1.2

### Patch Changes

- Updated dependencies [[`dacf1fe`](https://github.com/astryx-vue/astryx-vue/commit/dacf1fe1fe16bd653cf15b78798e16819a292b29)]:
  - @astryx-vue/core@0.7.0

## 0.1.1

### Patch Changes

- Updated dependencies [[`88e2214`](https://github.com/astryx-vue/astryx-vue/commit/88e22141ad5d24ce3f6db2aefe082a9df44a5359), [`c4f2aa5`](https://github.com/astryx-vue/astryx-vue/commit/c4f2aa52b3834549263b8a98e7787ef6a54262c3), [`004f655`](https://github.com/astryx-vue/astryx-vue/commit/004f655f04fcae2194eb694c9a6b61b19adaff0a), [`22e9a74`](https://github.com/astryx-vue/astryx-vue/commit/22e9a74dcc1bcc38bea4bb8499212afbddf7bbd1), [`9685f9a`](https://github.com/astryx-vue/astryx-vue/commit/9685f9a39d4b01c73f59237f1cff0326bd60864e), [`6d366de`](https://github.com/astryx-vue/astryx-vue/commit/6d366de2fac28a02a75315f0b7283a5eed100ca1), [`78d5669`](https://github.com/astryx-vue/astryx-vue/commit/78d56695cc7ee13c01d3347e4b7dd5ce24665c7a), [`2a9b503`](https://github.com/astryx-vue/astryx-vue/commit/2a9b50310e32eb840caac6afe1fbaba65a810f8c), [`346ff39`](https://github.com/astryx-vue/astryx-vue/commit/346ff392db97126214613c6b5608a173b79240a8), [`a74832f`](https://github.com/astryx-vue/astryx-vue/commit/a74832fee24df16e017324f5fb80e8eff76c9baa), [`7ba5cb9`](https://github.com/astryx-vue/astryx-vue/commit/7ba5cb9a0de1d4e824baf235ec23524f4c11be7b)]:
  - @astryx-vue/core@0.6.0

## 0.1.0

### Minor Changes

- [#257](https://github.com/astryx-vue/astryx-vue/pull/257) [`5688596`](https://github.com/astryx-vue/astryx-vue/commit/5688596e50ead2c7ad8ed458a6a76ddba3850fad) Thanks [@ShenQingchuan](https://github.com/ShenQingchuan)! - 首次公开发布 Charts 组件包，包含 Chart 画布、坐标轴、网格、图例、提示框和多种 SVG 数据系列。

### Patch Changes

- Updated dependencies []:
  - @astryx-vue/core@0.5.1
