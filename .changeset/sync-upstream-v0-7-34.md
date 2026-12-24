---
'@astryx-vue/core': minor
'@astryx-vue/richtext': minor
'@astryx-vue/themes': patch
'@astryx-vue/charts': patch
'@astryx-vue/lab': patch
'@astryx-vue/cli': patch
---

对齐上游 `meta/astryx` v0.7.32 → v0.7.34：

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
