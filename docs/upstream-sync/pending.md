<!-- 由 Upstream Sync 工作流生成。可以直接勾选、在条目下缩进两格写备注，下次生成会保留。 -->

# 上游待同步清单

上游范围：`v0.7.18..v0.7.19`，27 个组件族，73 个提交。

逐条核实后再勾选：采纳的在条目下写上对应 PR；不适用的在条目下写明理由。Vue 版不机械照搬 React 实现。

## 基础展示与动作按钮（area:core）

### v0.7.19

- [ ] [`f9e98fe74`](https://github.com/meta/astryx/commit/f9e98fe74) [Component Audit] Skeleton: docs describe the pulse, and motion and contrast modes are checked in a real browser (#14200)
- [x] [`7d6b0c859`](https://github.com/meta/astryx/commit/7d6b0c859) test(core): a component a record declares a static render fails the server-safe check when it gains 'use client' (#14275)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`8c5743ea3`](https://github.com/meta/astryx/commit/8c5743ea3) fix(press): in ClickableCard, SelectableCard, Item, TreeList and Token, a mouse or pen press on a nested control that does not run the container paints only the control (except the List Reorder handle) (#12231)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [ ] [`4eaa15762`](https://github.com/meta/astryx/commit/4eaa15762) fix(Text): a multi-line clamp measures line centres, so most padded inline children no longer read as truncation (#14219)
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

- [ ] [`f9e98fe74`](https://github.com/meta/astryx/commit/f9e98fe74) [Component Audit] Skeleton: docs describe the pulse, and motion and contrast modes are checked in a real browser (#14200)

## 属性规则与样式分层（area:core）

### v0.7.19

- [x] [`0b316be27`](https://github.com/meta/astryx/commit/0b316be27) fix(RefreshControl): under Reduce Motion on a phone, a release cross-fades a list the copy can hold (up to 1,500 elements, no blank canvas) (#11087)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [ ] [`8c5743ea3`](https://github.com/meta/astryx/commit/8c5743ea3) fix(press): in ClickableCard, SelectableCard, Item, TreeList and Token, a mouse or pen press on a nested control that does not run the container paints only the control (except the List Reorder handle) (#12231)
- [ ] [`78c6ca5b2`](https://github.com/meta/astryx/commit/78c6ca5b2) fix(Item): a pointer press on an enabled delegated control that is itself a pressable surface paints the row once, in an enabled row that no swipe holds open (#14034)
- [x] [`d86d40953`](https://github.com/meta/astryx/commit/d86d40953) fix(SideNav): a mouse or pen press on a button in a row's actions, or on its expand toggle, paints only that control (#14303)
  - 不适用：只改上游测试（自动初筛）
- [x] [`b7ad68dfb`](https://github.com/meta/astryx/commit/b7ad68dfb) spec: Core loads statically outside the existing layer surfaces and Item's deprecated swipe loader (#14229)
  - 不适用：上游内部规范和架构文档（自动初筛）

## 状态反馈与加载（area:core）

### v0.7.19

- [ ] [`f9e98fe74`](https://github.com/meta/astryx/commit/f9e98fe74) [Component Audit] Skeleton: docs describe the pulse, and motion and contrast modes are checked in a real browser (#14200)
- [ ] [`1aed8e600`](https://github.com/meta/astryx/commit/1aed8e600) [Component Audit] Spinner: an empty name falls back to a string label, then "Loading", and each shade and part is tested (#14247)

## 工程质量与同步基础设施（area:sync）

### v0.7.19

- [x] [`08a1d5073`](https://github.com/meta/astryx/commit/08a1d5073) Define contextual non-text contrast review (#7766)
  - 不适用：上游内部规范和架构文档、上游内部工具包（自动初筛）

## 交互逻辑常用函数（area:core）

### v0.7.19

- [ ] [`855cc07f6`](https://github.com/meta/astryx/commit/855cc07f6) perf(List): a List without an animatedLayout handle loads no row layout animation (#11608) (#11635)
- [ ] [`d50e5a351`](https://github.com/meta/astryx/commit/d50e5a351) fix(List): a tap on a reorder handle no longer crashes the page in Android Chrome 133 (#14277)
- [ ] [`4801bb0cf`](https://github.com/meta/astryx/commit/4801bb0cf) fix(Selector): a hover onto a disabled option keeps the fill alone (#14278)
- [ ] [`0b316be27`](https://github.com/meta/astryx/commit/0b316be27) fix(RefreshControl): under Reduce Motion on a phone, a release cross-fades a list the copy can hold (up to 1,500 elements, no blank canvas) (#11087)
- [ ] [`8c5743ea3`](https://github.com/meta/astryx/commit/8c5743ea3) fix(press): in ClickableCard, SelectableCard, Item, TreeList and Token, a mouse or pen press on a nested control that does not run the container paints only the control (except the List Reorder handle) (#12231)
- [ ] [`3573999f8`](https://github.com/meta/astryx/commit/3573999f8) fix(motion): an animation keeps its layer until it retires or a waiting call holds its channel (#13646)
- [x] [`97b1d0097`](https://github.com/meta/astryx/commit/97b1d0097) fix(DropdownMenu): in the touch modes, once the menu has entered, a finger's or pen's tap outside it, and outside any closed shadow root that holds it, closes it, and no control beneath it in its document that acts on a click gets the tap (#12216)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [ ] [`8894de4ce`](https://github.com/meta/astryx/commit/8894de4ce) perf(keyboard): the keyboard height no longer loads the selection lock (#14289)
- [ ] [`78c6ca5b2`](https://github.com/meta/astryx/commit/78c6ca5b2) fix(Item): a pointer press on an enabled delegated control that is itself a pressable surface paints the row once, in an enabled row that no swipe holds open (#14034)
- [x] [`d86d40953`](https://github.com/meta/astryx/commit/d86d40953) fix(SideNav): a mouse or pen press on a button in a row's actions, or on its expand toggle, paints only that control (#14303)
  - 不适用：上游内部规范和架构文档（自动初筛）

## 实验包：对话类组件（area:lab）

### v0.7.19

- [ ] [`4bf6867d4`](https://github.com/meta/astryx/commit/4bf6867d4) fix(Comments): after a focused Mark as resolved or Reopen, or one picked from the more menu, focus stays in the comment's header in a narrow comment (#14251)
- [ ] [`5a502128e`](https://github.com/meta/astryx/commit/5a502128e) refactor(Comments): Core's focus-swap hook takes a fallback target, and Comments drops its own hand-offs (#14285)

## 实验包：展示类组件（area:lab）

### v0.7.19

- [ ] [`0b316be27`](https://github.com/meta/astryx/commit/0b316be27) fix(RefreshControl): under Reduce Motion on a phone, a release cross-fades a list the copy can hold (up to 1,500 elements, no blank canvas) (#11087)
- [ ] [`874232255`](https://github.com/meta/astryx/commit/874232255) spec(AST-017): a Lab-to-Core promotion removes the Lab copy with no alias (#14295)

## 实验包：使用文档（area:lab）

### v0.7.19

- [ ] [`874232255`](https://github.com/meta/astryx/commit/874232255) spec(AST-017): a Lab-to-Core promotion removes the Lab copy with no alias (#14295)
- [ ] [`b9525d880`](https://github.com/meta/astryx/commit/b9525d880) feat(lab, TableInfinity): rows can take the height of a measured column (#14271)

## 实验包：输入类组件（area:lab）

### v0.7.19

- [x] [`d50e5a351`](https://github.com/meta/astryx/commit/d50e5a351) fix(List): a tap on a reorder handle no longer crashes the page in Android Chrome 133 (#14277)
  - 不适用：上游内部规范和架构文档（自动初筛）

## 浮层图层运行时（area:core）

### v0.7.19

- [x] [`d50e5a351`](https://github.com/meta/astryx/commit/d50e5a351) fix(List): a tap on a reorder handle no longer crashes the page in Android Chrome 133 (#14277)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [ ] [`97b1d0097`](https://github.com/meta/astryx/commit/97b1d0097) fix(DropdownMenu): in the touch modes, once the menu has entered, a finger's or pen's tap outside it, and outside any closed shadow root that holds it, closes it, and no control beneath it in its document that acts on a click gets the tap (#12216)

## 布局与排版容器（area:core）

### v0.7.19

- [ ] [`855cc07f6`](https://github.com/meta/astryx/commit/855cc07f6) perf(List): a List without an animatedLayout handle loads no row layout animation (#11608) (#11635)
- [x] [`7d6b0c859`](https://github.com/meta/astryx/commit/7d6b0c859) test(core): a component a record declares a static render fails the server-safe check when it gains 'use client' (#14275)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [ ] [`8c5743ea3`](https://github.com/meta/astryx/commit/8c5743ea3) fix(press): in ClickableCard, SelectableCard, Item, TreeList and Token, a mouse or pen press on a nested control that does not run the container paints only the control (except the List Reorder handle) (#12231)
- [ ] [`8f7c55813`](https://github.com/meta/astryx/commit/8f7c55813) [Component Audit] StackItem: fill, static and self-alignment are checked, and every doc set describes scrolling (#14313)

## 列表与树形结构（area:core）

### v0.7.19

- [ ] [`855cc07f6`](https://github.com/meta/astryx/commit/855cc07f6) perf(List): a List without an animatedLayout handle loads no row layout animation (#11608) (#11635)
- [ ] [`8c5743ea3`](https://github.com/meta/astryx/commit/8c5743ea3) fix(press): in ClickableCard, SelectableCard, Item, TreeList and Token, a mouse or pen press on a nested control that does not run the container paints only the control (except the List Reorder handle) (#12231)
- [ ] [`78c6ca5b2`](https://github.com/meta/astryx/commit/78c6ca5b2) fix(Item): a pointer press on an enabled delegated control that is itself a pressable surface paints the row once, in an enabled row that no swipe holds open (#14034)
- [ ] [`87b6f5661`](https://github.com/meta/astryx/commit/87b6f5661) fix(List): disable the reorder hint's move past either end (#11680)

## 菜单家族（area:core）

### v0.7.19

- [ ] [`97b1d0097`](https://github.com/meta/astryx/commit/97b1d0097) fix(DropdownMenu): in the touch modes, once the menu has entered, a finger's or pen's tap outside it, and outside any closed shadow root that holds it, closes it, and no control beneath it in its document that acts on a click gets the tap (#12216)

## 页面导航（area:core）

### v0.7.19

- [ ] [`d86d40953`](https://github.com/meta/astryx/commit/d86d40953) fix(SideNav): a mouse or pen press on a button in a row's actions, or on its expand toggle, paints only that control (#14303)

## 弹出浮层家族（area:core）

### v0.7.19

- [x] [`9342b0745`](https://github.com/meta/astryx/commit/9342b0745) spec(Tooltip): open question on letting presses pass through the surface (#14224)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [ ] [`874232255`](https://github.com/meta/astryx/commit/874232255) spec(AST-017): a Lab-to-Core promotion removes the Lab copy with no alias (#14295)

## 发布与包说明（area:release）

### v0.7.19

- [x] [`874232255`](https://github.com/meta/astryx/commit/874232255) spec(AST-017): a Lab-to-Core promotion removes the Lab copy with no alias (#14295)
  - 不适用：上游内部规范和架构文档（自动初筛）

## 富文本编辑器（area:richtext）

### v0.7.19

- [ ] [`468f1bc52`](https://github.com/meta/astryx/commit/468f1bc52) [Component Audit] RichTextEditorAutoLinkPlugin: a custom matchers array replaces the URL and email links (split from #13784) (#14201)

## 快捷搜索与命令面板（area:core）

### v0.7.19

- [ ] [`0fa19354a`](https://github.com/meta/astryx/commit/0fa19354a) fix(CommandPalette): a newer query ends the searches it replaces (#14262)

## 选择器家族（area:core）

### v0.7.19

- [ ] [`c75fa5032`](https://github.com/meta/astryx/commit/c75fa5032) fix(MultiSelector): a mouse press on an option keeps focus in the field (#14274)
- [ ] [`4801bb0cf`](https://github.com/meta/astryx/commit/4801bb0cf) fix(Selector): a hover onto a disabled option keeps the fill alone (#14278)

## 数据表格（area:core）

### v0.7.19

- [x] [`8cdef4640`](https://github.com/meta/astryx/commit/8cdef4640) test(Table): the column timing proof warms up before each probe and takes 300 samples (#14280)
  - 不适用：上游内部规范和架构文档、只改上游测试（自动初筛）
- [ ] [`19c919437`](https://github.com/meta/astryx/commit/19c919437) feat(lab, TableInfinity): scroll geometry walks per-item sizes at a cost that never grows with the count (#14263)
- [ ] [`af4b7de1d`](https://github.com/meta/astryx/commit/af4b7de1d) feat(lab, TableInfinity): rowHeight and columnWidth also take a function of the index (#14265)
- [x] [`b7ad68dfb`](https://github.com/meta/astryx/commit/b7ad68dfb) spec: Core loads statically outside the existing layer surfaces and Item's deprecated swipe loader (#14229)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`8e8c50d98`](https://github.com/meta/astryx/commit/8e8c50d98) spec(Table): row windowing warns in development when a parent with no height makes it mount past its first window (#11010)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`d55b8ad61`](https://github.com/meta/astryx/commit/d55b8ad61) spec(Table): a Table asked to window keeps its parent-sized box when it falls back (#11008)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [ ] [`730a9464f`](https://github.com/meta/astryx/commit/730a9464f) feat(lab, TableInfinity): a cache of measured row heights; each trim of the current source keeps the mounted rows plus at most 512 by default (#14266)
- [x] [`5f0157435`](https://github.com/meta/astryx/commit/5f0157435) spec(Table): flat tables can opt into an accessible grid plugin with row focus (#13992)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`22cbbc34f`](https://github.com/meta/astryx/commit/22cbbc34f) spec(Table): single selection is its own plugin hook over the selection internals (#13993)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`3a1427eed`](https://github.com/meta/astryx/commit/3a1427eed) docs(spec): Table shows column header groups above the column header row (#14014)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`473c4ad6e`](https://github.com/meta/astryx/commit/473c4ad6e) spec(Table): loading, cell placeholder and row error fallbacks (#14004)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [ ] [`b9525d880`](https://github.com/meta/astryx/commit/b9525d880) feat(lab, TableInfinity): rows can take the height of a measured column (#14271)
- [ ] [`fed62d5f0`](https://github.com/meta/astryx/commit/fed62d5f0) perf(lab, TableInfinity): a thumb drag that jumps mounts only the visible rows or columns on its axis, measured rows at their estimate (#14272)
- [x] [`bc5bc1af1`](https://github.com/meta/astryx/commit/bc5bc1af1) test(lab, TableInfinity): a story switches between fixed, per-index and measured sizes (#14273)
  - 不适用：只改上游测试（自动初筛）

## 主题系统与设计变量（area:core）

### v0.7.19

- [ ] [`08a1d5073`](https://github.com/meta/astryx/commit/08a1d5073) Define contextual non-text contrast review (#7766)
- [ ] [`8c5743ea3`](https://github.com/meta/astryx/commit/8c5743ea3) fix(press): in ClickableCard, SelectableCard, Item, TreeList and Token, a mouse or pen press on a nested control that does not run the container paints only the control (except the List Reorder handle) (#12231)

## 主题包

### v0.7.19

- [x] [`08a1d5073`](https://github.com/meta/astryx/commit/08a1d5073) Define contextual non-text contrast review (#7766)
  - 不适用：上游组件规范文档（自动初筛）

## 常用工具函数（area:core）

### v0.7.19

- [ ] [`5a502128e`](https://github.com/meta/astryx/commit/5a502128e) refactor(Comments): Core's focus-swap hook takes a fallback target, and Comments drops its own hand-offs (#14285)
- [x] [`deabaff33`](https://github.com/meta/astryx/commit/deabaff33) test(core): the focus-return reveal spec closes only once a keyboard open has moved focus into the surface (#14301)
  - 不适用：只改上游测试（自动初筛）
- [ ] [`8894de4ce`](https://github.com/meta/astryx/commit/8894de4ce) perf(keyboard): the keyboard height no longer loads the selection lock (#14289)

## vega 包（area:charts）

### v0.7.19

- [x] [`865078cb1`](https://github.com/meta/astryx/commit/865078cb1) feat(vega): theme Vega-Lite charts by default, with the charts package's palette (#4411)
  - 不适用：上游内部规范和架构文档、vega 包暂不移植（ADR 0001）、只改上游测试（自动初筛）
