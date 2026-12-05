<!-- 由 Upstream Sync 工作流生成。可以直接勾选、在条目下缩进两格写备注，下次生成会保留。 -->

# 上游待同步清单

上游范围：`v0.7.18..v0.7.19`，27 个组件族，73 个提交。

逐条核实后再勾选：采纳的在条目下写上对应 PR；不适用的在条目下写明理由。Vue 版不机械照搬 React 实现。

## 基础展示与动作按钮（area:core）

### v0.7.19

- [x] [`f9e98fe74`](https://github.com/meta/astryx/commit/f9e98fe74) [Component Audit] Skeleton: docs describe the pulse, and motion and contrast modes are checked in a real browser (#14200)
  - 已移植：[#741](https://github.com/astryx-vue/astryx-vue/pull/741)。中英 Skeleton 文档改为脉动、写明 1000ms+100ms×index 起始与 aria-busy 最佳实践，library 文案同步；浏览器审计测试不适用
- [x] [`7d6b0c859`](https://github.com/meta/astryx/commit/7d6b0c859) test(core): a component a record declares a static render fails the server-safe check when it gains 'use client' (#14275)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`8c5743ea3`](https://github.com/meta/astryx/commit/8c5743ea3) fix(press): in ClickableCard, SelectableCard, Item, TreeList and Token, a mouse or pen press on a nested control that does not run the container paints only the control (except the List Reorder handle) (#12231)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`4eaa15762`](https://github.com/meta/astryx/commit/4eaa15762) fix(Text): a multi-line clamp measures line centres, so most padded inline children no longer read as truncation (#14219)
  - 已移植：[#741](https://github.com/astryx-vue/astryx-vue/pull/741)。多行截断改为在无变换框里按行的垂直中心判断（Text/measureTruncation.ts），行内子元素上下内边距不再算截断，转动等情况仍按内容高度，补单测和中英文档
- [x] [`b7ad68dfb`](https://github.com/meta/astryx/commit/b7ad68dfb) spec: Core loads statically outside the existing layer surfaces and Item's deprecated swipe loader (#14229)
  - 不适用：上游内部规范和架构文档（自动初筛）

## build 构建插件（area:core）

### v0.7.19

- [x] [`8718522ef`](https://github.com/meta/astryx/commit/8718522ef) fix(build): isolate PostCSS caches per plugin instance (#14287)
  - 不适用：build 包只服务 StyleX，不移植（ADR 0001）、只改上游测试（自动初筛）

## 命令行搜索与更新（area:cli）

### v0.7.19

- [x] [`89ea65068`](https://github.com/meta/astryx/commit/89ea65068) test(cli): supply the Table Infinity measured-rows swizzle sample (#14325)
  - 不适用：只改上游测试（自动初筛）

## 命令行新增页面模板（area:cli）

### v0.7.19

- [x] [`f9e98fe74`](https://github.com/meta/astryx/commit/f9e98fe74) [Component Audit] Skeleton: docs describe the pulse, and motion and contrast modes are checked in a real browser (#14200)
  - 已移植：[#741](https://github.com/astryx-vue/astryx-vue/pull/741)。中英 Skeleton 文档改为脉动、写明 1000ms+100ms×index 起始与 aria-busy 最佳实践，library 文案同步；浏览器审计测试不适用

## 属性规则与样式分层（area:core）

### v0.7.19

- [x] [`0b316be27`](https://github.com/meta/astryx/commit/0b316be27) fix(RefreshControl): under Reduce Motion on a phone, a release cross-fades a list the copy can hold (up to 1,500 elements, no blank canvas) (#11087)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`8c5743ea3`](https://github.com/meta/astryx/commit/8c5743ea3) fix(press): in ClickableCard, SelectableCard, Item, TreeList and Token, a mouse or pen press on a nested control that does not run the container paints only the control (except the List Reorder handle) (#12231)
  - 已移植：[#743](https://github.com/astryx-vue/astryx-vue/pull/743)。控制器在鼠标或笔按到容器里别的控件时给 ClickableCard、SelectableCard、列表行、TreeList 行、Token 写 data-astryx-nested-press，容器的 :active 零权重让开、悬停照旧；列表行把只读输入框等原生控件也算别的控件，补测试和文档
- [x] [`78c6ca5b2`](https://github.com/meta/astryx/commit/78c6ca5b2) fix(Item): a pointer press on an enabled delegated control that is itself a pressable surface paints the row once, in an enabled row that no swipe holds open (#14034)
  - 已移植：[#743](https://github.com/astryx-vue/astryx-vue/pull/743)。Item 行可用时给 interactiveRef 控件写 data-astryx-press-delegate，指针按它只画行（行禁用或被横滑按住不画），按键留在控件上，控件自己的 :active 让开，补测试
- [x] [`d86d40953`](https://github.com/meta/astryx/commit/d86d40953) fix(SideNav): a mouse or pen press on a button in a row's actions, or on its expand toggle, paints only that control (#14303)
  - 不适用：只改上游测试（自动初筛）
- [x] [`b7ad68dfb`](https://github.com/meta/astryx/commit/b7ad68dfb) spec: Core loads statically outside the existing layer surfaces and Item's deprecated swipe loader (#14229)
  - 不适用：上游内部规范和架构文档（自动初筛）

## 状态反馈与加载（area:core）

### v0.7.19

- [x] [`f9e98fe74`](https://github.com/meta/astryx/commit/f9e98fe74) [Component Audit] Skeleton: docs describe the pulse, and motion and contrast modes are checked in a real browser (#14200)
  - 已移植：[#741](https://github.com/astryx-vue/astryx-vue/pull/741)。中英 Skeleton 文档改为脉动、写明 1000ms+100ms×index 起始与 aria-busy 最佳实践，library 文案同步；浏览器审计测试不适用
- [x] [`1aed8e600`](https://github.com/meta/astryx/commit/1aed8e600) [Component Audit] Spinner: an empty name falls back to a string label, then "Loading", and each shade and part is tested (#14247)
  - 已移植：[#741](https://github.com/astryx-vue/astryx-vue/pull/741)。Spinner 空或空白 aria-label/label 视为未设并回退到字符串 label 再到加载中，空 label 保留标签布局，补单测和中英文档

## 工程质量与同步基础设施（area:sync）

### v0.7.19

- [x] [`08a1d5073`](https://github.com/meta/astryx/commit/08a1d5073) Define contextual non-text contrast review (#7766)
  - 不适用：上游内部规范和架构文档、上游内部工具包（自动初筛）

## 交互逻辑常用函数（area:core）

### v0.7.19

- [x] [`855cc07f6`](https://github.com/meta/astryx/commit/855cc07f6) perf(List): a List without an animatedLayout handle loads no row layout animation (#11608) (#11635)
  - 已移植：[#743](https://github.com/astryx-vue/astryx-vue/pull/743)。List 的行布局函数改由 useAnimatedLayout 建的句柄携带（叶子模块 motion/listLayoutKey.ts），List 只类型导入 motion/layout，加静态导入图测试
- [x] [`d50e5a351`](https://github.com/meta/astryx/commit/d50e5a351) fix(List): a tap on a reorder handle no longer crashes the page in Android Chrome 133 (#14277)
  - 已移植：[#743](https://github.com/astryx-vue/astryx-vue/pull/743)。崩溃源于 CSS 锚点定位的 position-try 后备，Vue 提示一直用 JS 定位没有该调用；照上游新几何让重排提示起始对齐、末端放不下时挪回视口并留浮层空隙，补测试
- [x] [`4801bb0cf`](https://github.com/meta/astryx/commit/4801bb0cf) fix(Selector): a hover onto a disabled option keeps the fill alone (#14278)
  - Vue 版已有：Selector 悬停不移动高亮且禁用项无悬停底色（selector.css 的 :hover:not(.is-disabled)），MultiSelector 的 highlight() 遇禁用项直接返回不记指针移动
- [x] [`0b316be27`](https://github.com/meta/astryx/commit/0b316be27) fix(RefreshControl): under Reduce Motion on a phone, a release cross-fades a list the copy can hold (up to 1,500 elements, no blank canvas) (#11087)
  - 已移植：[#742](https://github.com/astryx-vue/astryx-vue/pull/742)。core 新增 reducedMotionCrossFade 并从 internal/touch 导出，placeOver 返回宿主缩放；lab useRefreshTouch 在松手和刷新结束时交叉淡化列表副本（上限 1500 元素，复制不了退回淡出淡入），开始刷新和卸载结束进行中的交叉淡化，补测试和文档
- [x] [`8c5743ea3`](https://github.com/meta/astryx/commit/8c5743ea3) fix(press): in ClickableCard, SelectableCard, Item, TreeList and Token, a mouse or pen press on a nested control that does not run the container paints only the control (except the List Reorder handle) (#12231)
  - 已移植：[#743](https://github.com/astryx-vue/astryx-vue/pull/743)。控制器在鼠标或笔按到容器里别的控件时给 ClickableCard、SelectableCard、列表行、TreeList 行、Token 写 data-astryx-nested-press，容器的 :active 零权重让开、悬停照旧；列表行把只读输入框等原生控件也算别的控件，补测试和文档
- [x] [`3573999f8`](https://github.com/meta/astryx/commit/3573999f8) fix(motion): an animation keeps its layer until it retires or a waiting call holds its channel (#13646)
  - 已移植：[#742](https://github.com/astryx-vue/astryx-vue/pull/742)。motion/engine/promotion.ts 的降级在还有退役计时器时继续等，动画时钟落后或被暂停时不提前去掉合成层，移植上游两个单元用例
- [x] [`97b1d0097`](https://github.com/meta/astryx/commit/97b1d0097) fix(DropdownMenu): in the touch modes, once the menu has entered, a finger's or pen's tap outside it, and outside any closed shadow root that holds it, closes it, and no control beneath it in its document that acts on a click gets the tap (#12216)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`8894de4ce`](https://github.com/meta/astryx/commit/8894de4ce) perf(keyboard): the keyboard height no longer loads the selection lock (#14289)
  - 已移植：[#742](https://github.com/astryx-vue/astryx-vue/pull/742)。Vue 的键盘点按聚焦经 selectionRanges 连带加载 selectionLock，拆出 utils/caretAt.ts 并加模块图测试
- [x] [`78c6ca5b2`](https://github.com/meta/astryx/commit/78c6ca5b2) fix(Item): a pointer press on an enabled delegated control that is itself a pressable surface paints the row once, in an enabled row that no swipe holds open (#14034)
  - 已移植：[#743](https://github.com/astryx-vue/astryx-vue/pull/743)。Item 行可用时给 interactiveRef 控件写 data-astryx-press-delegate，指针按它只画行（行禁用或被横滑按住不画），按键留在控件上，控件自己的 :active 让开，补测试
- [x] [`d86d40953`](https://github.com/meta/astryx/commit/d86d40953) fix(SideNav): a mouse or pen press on a button in a row's actions, or on its expand toggle, paints only that control (#14303)
  - 不适用：上游内部规范和架构文档（自动初筛）

## 实验包：对话类组件（area:lab）

### v0.7.19

- [x] [`4bf6867d4`](https://github.com/meta/astryx/commit/4bf6867d4) fix(Comments): after a focused Mark as resolved or Reopen, or one picked from the more menu, focus stays in the comment's header in a narrow comment (#14251)
  - 暂缓：Vue CommentActions 头部未接 OverflowList，窄评论不会把操作收进更多菜单，缺头部溢出收起设施，届时接 getFallbackTarget
  - 已移植：[#746](https://github.com/astryx-vue/astryx-vue/pull/746)。Comments 头部操作接上 core OverflowList 从末尾收进更多菜单，标为已解决/重新打开（含从菜单选中）后焦点用 getFallbackTarget 留在头部，补测试和中英文档
- [x] [`5a502128e`](https://github.com/meta/astryx/commit/5a502128e) refactor(Comments): Core's focus-swap hook takes a fallback target, and Comments drops its own hand-offs (#14285)
  - 已移植：[#741](https://github.com/astryx-vue/astryx-vue/pull/741)。core 内部 useFocusAcrossSwap 增加 getFallbackTarget 后备目标并补单测；Vue Comments 本无自建焦点交接可删

## 实验包：展示类组件（area:lab）

### v0.7.19

- [x] [`0b316be27`](https://github.com/meta/astryx/commit/0b316be27) fix(RefreshControl): under Reduce Motion on a phone, a release cross-fades a list the copy can hold (up to 1,500 elements, no blank canvas) (#11087)
  - 已移植：[#742](https://github.com/astryx-vue/astryx-vue/pull/742)。core 新增 reducedMotionCrossFade 并从 internal/touch 导出，placeOver 返回宿主缩放；lab useRefreshTouch 在松手和刷新结束时交叉淡化列表副本（上限 1500 元素，复制不了退回淡出淡入），开始刷新和卸载结束进行中的交叉淡化，补测试和文档
- [x] [`874232255`](https://github.com/meta/astryx/commit/874232255) spec(AST-017): a Lab-to-Core promotion removes the Lab copy with no alias (#14295)
  - 已移植：[#741](https://github.com/astryx-vue/astryx-vue/pull/741)。删除 lab 的 InfoTip 弃用转出口及 lab 文档页示例侧栏，加 promotedComponents 测试，lab 记 minor

## 实验包：使用文档（area:lab）

### v0.7.19

- [x] [`874232255`](https://github.com/meta/astryx/commit/874232255) spec(AST-017): a Lab-to-Core promotion removes the Lab copy with no alias (#14295)
  - 已移植：[#741](https://github.com/astryx-vue/astryx-vue/pull/741)。删除 lab 的 InfoTip 弃用转出口及 lab 文档页示例侧栏，加 promotedComponents 测试，lab 记 minor
- [x] [`b9525d880`](https://github.com/meta/astryx/commit/b9525d880) feat(lab, TableInfinity): rows can take the height of a measured column (#14271)
  - 已移植：[#744](https://github.com/astryx-vue/astryx-vue/pull/744)。新增 useTableInfinityMeasuredRows：隐藏惰性副本加 ResizeObserver 量行高，被量列换行、其余截断，从 lab 导出，补 measured 测试和中英文档

## 实验包：输入类组件（area:lab）

### v0.7.19

- [x] [`d50e5a351`](https://github.com/meta/astryx/commit/d50e5a351) fix(List): a tap on a reorder handle no longer crashes the page in Android Chrome 133 (#14277)
  - 不适用：上游内部规范和架构文档（自动初筛）

## 浮层图层运行时（area:core）

### v0.7.19

- [x] [`d50e5a351`](https://github.com/meta/astryx/commit/d50e5a351) fix(List): a tap on a reorder handle no longer crashes the page in Android Chrome 133 (#14277)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`97b1d0097`](https://github.com/meta/astryx/commit/97b1d0097) fix(DropdownMenu): in the touch modes, once the menu has entered, a finger's or pen's tap outside it, and outside any closed shadow root that holds it, closes it, and no control beneath it in its document that acts on a click gets the tap (#12216)
  - 已移植：[#742](https://github.com/astryx-vue/astryx-vue/pull/742)。inputHold 新增 'outside' 暂挡范围（外面手指或笔的按压挡到结束，平移开始或抬起时关菜单，移动不取消、closed shadow root 算里面），按压暂挡只在呈现时记帧和取消单指移动；DropdownMenu（非 popover）和 MoreMenu 顶层菜单接上，补单元测试和中英文档

## 布局与排版容器（area:core）

### v0.7.19

- [x] [`855cc07f6`](https://github.com/meta/astryx/commit/855cc07f6) perf(List): a List without an animatedLayout handle loads no row layout animation (#11608) (#11635)
  - 已移植：[#743](https://github.com/astryx-vue/astryx-vue/pull/743)。List 的行布局函数改由 useAnimatedLayout 建的句柄携带（叶子模块 motion/listLayoutKey.ts），List 只类型导入 motion/layout，加静态导入图测试
- [x] [`7d6b0c859`](https://github.com/meta/astryx/commit/7d6b0c859) test(core): a component a record declares a static render fails the server-safe check when it gains 'use client' (#14275)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`8c5743ea3`](https://github.com/meta/astryx/commit/8c5743ea3) fix(press): in ClickableCard, SelectableCard, Item, TreeList and Token, a mouse or pen press on a nested control that does not run the container paints only the control (except the List Reorder handle) (#12231)
  - 已移植：[#743](https://github.com/astryx-vue/astryx-vue/pull/743)。控制器在鼠标或笔按到容器里别的控件时给 ClickableCard、SelectableCard、列表行、TreeList 行、Token 写 data-astryx-nested-press，容器的 :active 零权重让开、悬停照旧；列表行把只读输入框等原生控件也算别的控件，补测试和文档
- [x] [`8f7c55813`](https://github.com/meta/astryx/commit/8f7c55813) [Component Audit] StackItem: fill, static and self-alignment are checked, and every doc set describes scrolling (#14313)
  - 已移植：[#741](https://github.com/astryx-vue/astryx-vue/pull/741)。调用方 role 保留且只用调用方 aria-label 的行为 Vue 已有并补测试，中英 Stack/StackItem 文档补 isScrollable 说明

## 列表与树形结构（area:core）

### v0.7.19

- [x] [`855cc07f6`](https://github.com/meta/astryx/commit/855cc07f6) perf(List): a List without an animatedLayout handle loads no row layout animation (#11608) (#11635)
  - 已移植：[#743](https://github.com/astryx-vue/astryx-vue/pull/743)。List 的行布局函数改由 useAnimatedLayout 建的句柄携带（叶子模块 motion/listLayoutKey.ts），List 只类型导入 motion/layout，加静态导入图测试
- [x] [`8c5743ea3`](https://github.com/meta/astryx/commit/8c5743ea3) fix(press): in ClickableCard, SelectableCard, Item, TreeList and Token, a mouse or pen press on a nested control that does not run the container paints only the control (except the List Reorder handle) (#12231)
  - 已移植：[#743](https://github.com/astryx-vue/astryx-vue/pull/743)。控制器在鼠标或笔按到容器里别的控件时给 ClickableCard、SelectableCard、列表行、TreeList 行、Token 写 data-astryx-nested-press，容器的 :active 零权重让开、悬停照旧；列表行把只读输入框等原生控件也算别的控件，补测试和文档
- [x] [`78c6ca5b2`](https://github.com/meta/astryx/commit/78c6ca5b2) fix(Item): a pointer press on an enabled delegated control that is itself a pressable surface paints the row once, in an enabled row that no swipe holds open (#14034)
  - 已移植：[#743](https://github.com/astryx-vue/astryx-vue/pull/743)。Item 行可用时给 interactiveRef 控件写 data-astryx-press-delegate，指针按它只画行（行禁用或被横滑按住不画），按键留在控件上，控件自己的 :active 让开，补测试
- [x] [`87b6f5661`](https://github.com/meta/astryx/commit/87b6f5661) fix(List): disable the reorder hint's move past either end (#11680)
  - 已移植：[#743](https://github.com/astryx-vue/astryx-vue/pull/743)。重排控制器记录模式行在哪一端并在每次提交后更新，提示里越界的上移或下移用 aria-disabled 禁用并变淡，补测试和文档

## 菜单家族（area:core）

### v0.7.19

- [x] [`97b1d0097`](https://github.com/meta/astryx/commit/97b1d0097) fix(DropdownMenu): in the touch modes, once the menu has entered, a finger's or pen's tap outside it, and outside any closed shadow root that holds it, closes it, and no control beneath it in its document that acts on a click gets the tap (#12216)
  - 已移植：[#742](https://github.com/astryx-vue/astryx-vue/pull/742)。inputHold 新增 'outside' 暂挡范围（外面手指或笔的按压挡到结束，平移开始或抬起时关菜单，移动不取消、closed shadow root 算里面），按压暂挡只在呈现时记帧和取消单指移动；DropdownMenu（非 popover）和 MoreMenu 顶层菜单接上，补单元测试和中英文档

## 页面导航（area:core）

### v0.7.19

- [x] [`d86d40953`](https://github.com/meta/astryx/commit/d86d40953) fix(SideNav): a mouse or pen press on a button in a row's actions, or on its expand toggle, paints only that control (#14303)
  - 已移植：[#743](https://github.com/astryx-vue/astryx-vue/pull/743)。SideNav 拆开的行把外层标成可按容器、主元素标成动作，按展开按钮时外层 :active 让开；行尾 actions 在 Vue 本来就在行外，补测试

## 弹出浮层家族（area:core）

### v0.7.19

- [x] [`9342b0745`](https://github.com/meta/astryx/commit/9342b0745) spec(Tooltip): open question on letting presses pass through the surface (#14224)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`874232255`](https://github.com/meta/astryx/commit/874232255) spec(AST-017): a Lab-to-Core promotion removes the Lab copy with no alias (#14295)
  - 已移植：[#741](https://github.com/astryx-vue/astryx-vue/pull/741)。删除 lab 的 InfoTip 弃用转出口及 lab 文档页示例侧栏，加 promotedComponents 测试，lab 记 minor

## 发布与包说明（area:release）

### v0.7.19

- [x] [`874232255`](https://github.com/meta/astryx/commit/874232255) spec(AST-017): a Lab-to-Core promotion removes the Lab copy with no alias (#14295)
  - 不适用：上游内部规范和架构文档（自动初筛）

## 富文本编辑器（area:richtext）

### v0.7.19

- [x] [`468f1bc52`](https://github.com/meta/astryx/commit/468f1bc52) [Component Audit] RichTextEditorAutoLinkPlugin: a custom matchers array replaces the URL and email links (split from #13784) (#14201)
  - 已移植：[#741](https://github.com/astryx-vue/astryx-vue/pull/741)。自定义 matchers 本就替换默认值，补替换与展开默认值的测试，中英文档写明替换语义和同页打开

## 快捷搜索与命令面板（area:core）

### v0.7.19

- [x] [`0fa19354a`](https://github.com/meta/astryx/commit/0fa19354a) fix(CommandPalette): a newer query ends the searches it replaces (#14262)
  - Vue 版已有：useAsyncSource 用请求序号丢弃过期结果且忙碌只看当前请求，补回归测试

## 选择器家族（area:core）

### v0.7.19

- [x] [`c75fa5032`](https://github.com/meta/astryx/commit/c75fa5032) fix(MultiSelector): a mouse press on an option keeps focus in the field (#14274)
  - Vue 版已有：MultiSelectorPanel 的选项、全选、创建行都 @mousedown.prevent，行操作格只 stop 照常取焦点；本 PR 补了一条测试锁住
- [x] [`4801bb0cf`](https://github.com/meta/astryx/commit/4801bb0cf) fix(Selector): a hover onto a disabled option keeps the fill alone (#14278)
  - Vue 版已有：Selector 悬停不移动高亮且禁用项无悬停底色（selector.css 的 :hover:not(.is-disabled)），MultiSelector 的 highlight() 遇禁用项直接返回不记指针移动

## 数据表格（area:core）

### v0.7.19

- [x] [`8cdef4640`](https://github.com/meta/astryx/commit/8cdef4640) test(Table): the column timing proof warms up before each probe and takes 300 samples (#14280)
  - 不适用：上游内部规范和架构文档、只改上游测试（自动初筛）
- [x] [`19c919437`](https://github.com/meta/astryx/commit/19c919437) feat(lab, TableInfinity): scroll geometry walks per-item sizes at a cost that never grows with the count (#14263)
  - 已移植：[#744](https://github.com/astryx-vue/astryx-vue/pull/744)。scrollWindow.ts 逐项尺寸的有界遍历（walkLimit、按典型尺寸跳过），开销不随数量增长，照上游补读取次数上限等测试
- [x] [`af4b7de1d`](https://github.com/meta/astryx/commit/af4b7de1d) feat(lab, TableInfinity): rowHeight and columnWidth also take a function of the index (#14265)
  - 已移植：[#744](https://github.com/astryx-vue/astryx-vue/pull/744)。rowHeight、columnWidth 可传按下标的函数，带最小值、sizeGeneration/dataGeneration 保持、fitMinimums 格子预算和 stepPosition 步进，补 sizes 测试
- [x] [`b7ad68dfb`](https://github.com/meta/astryx/commit/b7ad68dfb) spec: Core loads statically outside the existing layer surfaces and Item's deprecated swipe loader (#14229)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`8e8c50d98`](https://github.com/meta/astryx/commit/8e8c50d98) spec(Table): row windowing warns in development when a parent with no height makes it mount past its first window (#11010)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`d55b8ad61`](https://github.com/meta/astryx/commit/d55b8ad61) spec(Table): a Table asked to window keeps its parent-sized box when it falls back (#11008)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`730a9464f`](https://github.com/meta/astryx/commit/730a9464f) feat(lab, TableInfinity): a cache of measured row heights; each trim of the current source keeps the mounted rows plus at most 512 by default (#14266)
  - 已移植：[#744](https://github.com/astryx-vue/astryx-vue/pull/744)。RowMeasurements 量行高缓存，按来源区分，每次修剪保留挂载行和最多 512 行，测试照上游
- [x] [`5f0157435`](https://github.com/meta/astryx/commit/5f0157435) spec(Table): flat tables can opt into an accessible grid plugin with row focus (#13992)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`22cbbc34f`](https://github.com/meta/astryx/commit/22cbbc34f) spec(Table): single selection is its own plugin hook over the selection internals (#13993)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`3a1427eed`](https://github.com/meta/astryx/commit/3a1427eed) docs(spec): Table shows column header groups above the column header row (#14014)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`473c4ad6e`](https://github.com/meta/astryx/commit/473c4ad6e) spec(Table): loading, cell placeholder and row error fallbacks (#14004)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`b9525d880`](https://github.com/meta/astryx/commit/b9525d880) feat(lab, TableInfinity): rows can take the height of a measured column (#14271)
  - 已移植：[#744](https://github.com/astryx-vue/astryx-vue/pull/744)。新增 useTableInfinityMeasuredRows：隐藏惰性副本加 ResizeObserver 量行高，被量列换行、其余截断，从 lab 导出，补 measured 测试和中英文档
- [x] [`fed62d5f0`](https://github.com/meta/astryx/commit/fed62d5f0) perf(lab, TableInfinity): a thumb drag that jumps mounts only the visible rows or columns on its axis, measured rows at their estimate (#14272)
  - 已移植：[#744](https://github.com/astryx-vue/astryx-vue/pull/744)。拖滑块跳出挂载窗口时该轴只挂可见行列，停 100ms 且 3 帧或松手后补回缓冲区，两轴各自计时，补 drag 测试
- [x] [`bc5bc1af1`](https://github.com/meta/astryx/commit/bc5bc1af1) test(lab, TableInfinity): a story switches between fixed, per-index and measured sizes (#14273)
  - 不适用：只改上游测试（自动初筛）

## 主题系统与设计变量（area:core）

### v0.7.19

- [x] [`08a1d5073`](https://github.com/meta/astryx/commit/08a1d5073) Define contextual non-text contrast review (#7766)
  - 不适用：上游内部非文本对比度评审规范，不改 token 和组件行为，颜色文档已写明控件边框 3:1
- [x] [`8c5743ea3`](https://github.com/meta/astryx/commit/8c5743ea3) fix(press): in ClickableCard, SelectableCard, Item, TreeList and Token, a mouse or pen press on a nested control that does not run the container paints only the control (except the List Reorder handle) (#12231)
  - 已移植：[#743](https://github.com/astryx-vue/astryx-vue/pull/743)。控制器在鼠标或笔按到容器里别的控件时给 ClickableCard、SelectableCard、列表行、TreeList 行、Token 写 data-astryx-nested-press，容器的 :active 零权重让开、悬停照旧；列表行把只读输入框等原生控件也算别的控件，补测试和文档

## 主题包

### v0.7.19

- [x] [`08a1d5073`](https://github.com/meta/astryx/commit/08a1d5073) Define contextual non-text contrast review (#7766)
  - 不适用：上游组件规范文档（自动初筛）

## 常用工具函数（area:core）

### v0.7.19

- [x] [`5a502128e`](https://github.com/meta/astryx/commit/5a502128e) refactor(Comments): Core's focus-swap hook takes a fallback target, and Comments drops its own hand-offs (#14285)
  - 已移植：[#741](https://github.com/astryx-vue/astryx-vue/pull/741)。core 内部 useFocusAcrossSwap 增加 getFallbackTarget 后备目标并补单测；Vue Comments 本无自建焦点交接可删
- [x] [`deabaff33`](https://github.com/meta/astryx/commit/deabaff33) test(core): the focus-return reveal spec closes only once a keyboard open has moved focus into the surface (#14301)
  - 不适用：只改上游测试（自动初筛）
- [x] [`8894de4ce`](https://github.com/meta/astryx/commit/8894de4ce) perf(keyboard): the keyboard height no longer loads the selection lock (#14289)
  - 已移植：[#742](https://github.com/astryx-vue/astryx-vue/pull/742)。Vue 的键盘点按聚焦经 selectionRanges 连带加载 selectionLock，拆出 utils/caretAt.ts 并加模块图测试

## vega 包（area:charts）

### v0.7.19

- [x] [`865078cb1`](https://github.com/meta/astryx/commit/865078cb1) feat(vega): theme Vega-Lite charts by default, with the charts package's palette (#4411)
  - 不适用：上游内部规范和架构文档、vega 包暂不移植（ADR 0001）、只改上游测试（自动初筛）
