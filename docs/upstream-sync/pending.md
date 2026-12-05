<!-- 由 Upstream Sync 工作流生成。可以直接勾选、在条目下缩进两格写备注，下次生成会保留。 -->

# 上游待同步清单

上游范围：`v0.7.17..v0.7.18`，38 个组件族，884 个提交。

逐条核实后再勾选：采纳的在条目下写上对应 PR；不适用的在条目下写明理由。Vue 版不机械照搬 React 实现。

## 基础展示与动作按钮（area:core）

### v0.7.18

- [x] [`63b6b254f`](https://github.com/meta/astryx/commit/63b6b254f) docs(Kbd): don't place Kbd inside a Tooltip; write the shortcut in the tooltip's text (#12379)
  - 已移植：[#693](https://github.com/astryx-vue/astryx-vue/pull/693)。Kbd 文档（中英）去掉“放在工具提示里”，加一条避免把 Kbd 放进 Tooltip、改把快捷键写进提示文字
- [x] [`35bda7f8f`](https://github.com/meta/astryx/commit/35bda7f8f) fix(core): five components' assembled built-in text follows the locale (#13132)
  - 不适用：本清单只涉及 Thumbnail：上游把“{label} — {alt}”拼名改成目录消息，但 v0.7.18 只给 en.json 加了 nameWithAlt，Vue 的 Thumbnail 文案走 locale/messages 两种语言、拼名结果与上游英文一致，无用户可见差异；目录对齐归 i18n 目录同步
- [x] [`e10484a49`](https://github.com/meta/astryx/commit/e10484a49) fix(Citation): a citation pill grows with its label when the text grows past it (#12461)
  - 已移植：[#693](https://github.com/astryx-vue/astryx-vue/pull/693)。Citation 标签芯片高度 max(20px, 1lh)，编号徽标 max(20px, min(1lh, 1.5em))，大字号下随文字长高，补 CSS 测试
- [x] [`70bc14918`](https://github.com/meta/astryx/commit/70bc14918) chore: land batch 138 (4 pull requests) (#13249)
  - 已移植：[#693](https://github.com/astryx-vue/astryx-vue/pull/693)。Badge variant 说明（中英）补“逐项重复的状态用 StatusDot 加 Text，实色语义 Badge 留给少数需要注意的项”
- [x] [`95dd7cd7f`](https://github.com/meta/astryx/commit/95dd7cd7f) perf(core): a cut label's tooltip and its measurement load after the first paint (#12443)
  - 不适用：上游把 Button 首屏 bundle 里 Text 截断提示与 interest 代码拆成首绘后加载的 React 模块；Vue Button 不引入 Text 截断代码，测量只在键盘聚焦时做（useCutTextOnKeyboardFocus），提示 v-if 才挂，无对应的首屏模块可拆
- [x] [`ec22ee55c`](https://github.com/meta/astryx/commit/ec22ee55c) chore: land batch 148 (1 pull requests) (#13407)
  - 已移植：[#693](https://github.com/astryx-vue/astryx-vue/pull/693)。Icon 的 icon 属性、IconButton 默认插槽说明（中英）改写为“内置含义或图标库里任意 SVG 组件”，附示例
- [x] [`ee2afa844`](https://github.com/meta/astryx/commit/ee2afa844) chore: land batch 155 (1 pull requests) (#13475)
  - Vue 版已有：只加搜索关键词“semantic icon name”和用词替换；Vue 文档本身以“semantic names”组织，CLI 搜索已能命中，icon 属性说明已在 ec22ee55c 一并改为“内置含义（语义名）”
- [x] [`4c3bcab99`](https://github.com/meta/astryx/commit/4c3bcab99) perf(Table): a default cell measures its truncation on first hover or focus (#11933)
  - Vue 版已有：Vue Table 默认单元格只用 CSS 截断、不挂 Text 截断测量；Text 的 useTruncation 首次测量走共享 ResizeObserver 首次通知，挂载时不强制排版，无可延后的挂载测量
- [x] [`31edb22a1`](https://github.com/meta/astryx/commit/31edb22a1) fix(core): a truncating Table loads its cut-heading module after the first paint (#13385)
  - 不适用：依赖 95dd7cd7f 的 React 延迟模块（表头截断模块在首绘后加载）；Vue useHeaderCutText 随 Table 同步加载且只在聚焦时测量，没有可推迟的模块请求
- [x] [`170df1595`](https://github.com/meta/astryx/commit/170df1595) docs(Button): FR18 names its real-browser cut-label spec (#13469)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`425b81087`](https://github.com/meta/astryx/commit/425b81087) fix(core): on a right-to-left page, a cut Latin label keeps its start in Button, SegmentedControl and a plain-text Table heading (#13413)
  - 已移植：[#686](https://github.com/astryx-vue/astryx-vue/pull/686)。Button 标签（prop 或纯文字插槽）按 cutTextDirection 设 dir，加页面对齐类；Table 一侧由 table 代理复用
- [x] [`424064441`](https://github.com/meta/astryx/commit/424064441) chore: land batch 162 (7 pull requests) (#13503)
  - Vue 版已有：useIcon 文档加关键词和用词替换；Vue 对应 useSemanticIcon，说明在 Icon 页，已用语义名描述，CLI 搜索可命中
- [x] [`183848ebb`](https://github.com/meta/astryx/commit/183848ebb) fix(Token): the remove button paints its own hover and press (#13569)
  - 已移植：[#693](https://github.com/astryx-vue/astryx-vue/pull/693)。Token 删除按钮带 data-astryx-pressable，在自己的圆形底上画悬停、:active 和触屏按压色，补测试
- [x] [`d83410490`](https://github.com/meta/astryx/commit/d83410490) fix(Text, Heading): the truncation tooltip adds no description, so the cut text is read once (#12653)
  - 已移植：[#693](https://github.com/astryx-vue/astryx-vue/pull/693)。截断提示（Text、Heading、LineClamp 共用 TruncationTooltip）不再给锚点加 aria-describedby，改测试并更新中英 props 文档
- [x] [`3ad8639cc`](https://github.com/meta/astryx/commit/3ad8639cc) refactor(core): the remaining Reduce Motion script readers read a theme's reducedMotion 'always' (#13138)
  - 已移植：[#693](https://github.com/astryx-vue/astryx-vue/pull/693)。Carousel 按钮驱动的滚动和 CSS 平滑滚动同时读主题 reducedMotion: 'always' 标记（themeReducesMotion），补测试
- [x] [`79c2de4af`](https://github.com/meta/astryx/commit/79c2de4af) fix(Button, SegmentedControl, Table, Outline, Chat, TopNav): a cut label in one script takes its direction, so a Hebrew or Arabic label keeps its start on a left-to-right page (#13624)
  - 已移植：[#686](https://github.com/astryx-vue/astryx-vue/pull/686)。共享 cutTextDirection：单一文字按自己方向（含 rtl），混排沿用页面；Button 部分已接，共享函数在 utils/textDirection.ts
- [x] [`9be5ccc22`](https://github.com/meta/astryx/commit/9be5ccc22) fix(Badge, Token): a cut Hebrew or Arabic label in a Badge, a static Token or a link Token without Remove keeps its start on a left-to-right page (#13638)
  - 已移植：[#686](https://github.com/astryx-vue/astryx-vue/pull/686)。Badge、Token 三种结构的标签改用 cutTextDirection 加页面对齐类，补测试
- [x] [`c29077c83`](https://github.com/meta/astryx/commit/c29077c83) fix(Token): preserve focus across disabled link transitions (#11399)
  - 已移植：[#693](https://github.com/astryx-vue/astryx-vue/pull/693)。新增 Token/useTokenFocusHandoff.ts：路由链接 Token 禁用或恢复时把焦点交给新的根、动作链接或删除按钮，补测试
- [x] [`68c2907fa`](https://github.com/meta/astryx/commit/68c2907fa) fix(Tooltip): a trigger that appears under a still pointer opens no tooltip (#11831)
  - 已移植：[#693](https://github.com/astryx-vue/astryx-vue/pull/693)。Text、Heading 截断提示的悬停从第一次 pointermove 算起，出现在静止指针下不挂载；鼠标按下结束本次悬停直到离开；Tooltip 本体归 popover
- [x] [`2bfebe7bc`](https://github.com/meta/astryx/commit/2bfebe7bc) perf(Tooltip): the layer mounts at the tooltip's first show (#11916)
  - Vue 版已有：Button 一侧：Vue Button 的提示是传送到 body 的轻量 div（ButtonTooltip），不是层运行时，也不在按钮组里占兄弟位，组圆角不受影响；Tooltip 本体的延迟挂载归 popover
- [ ] [`c46deaa0f`](https://github.com/meta/astryx/commit/c46deaa0f) feat(Icon, List): a drag icon; the reorder handle is its grip alone, with a 24px target (#11445)
  - 暂缓：Icon 一侧要新增共享内置名 drag（连带 IconName、各主题和 CLI 主题模板的图标映射），它的用途是 List 重排把手只留握柄、24px 目标，在 List 一侧且不在本清单，留给 List 族一起做
- [x] [`47e850502`](https://github.com/meta/astryx/commit/47e850502) fix(ButtonGroup): in forced colors, a last child with the hidden attribute leaves the outer edge closed on the last visible button (#13724)
  - 不适用：上游内部规范和架构文档、只改上游测试（自动初筛）
- [x] [`12a513c41`](https://github.com/meta/astryx/commit/12a513c41) fix(Button): a tooltip that a built-in name already contains is not read again (#11967)
  - 已移植：[#690](https://github.com/astryx-vue/astryx-vue/pull/690)。内部 buttonTooltipInNameContextKey 与 ButtonTooltipInName：Banner 关闭按钮、输入框清除按钮的提示不再挂成描述；Timestamp 复制按钮在 Vue 版无提示
- [x] [`932072f28`](https://github.com/meta/astryx/commit/932072f28) fix(Popover): a press does not shrink a control that an open popover points at (#13712)
  - 已移植：[#690](https://github.com/astryx-vue/astryx-vue/pull/690)。Button 按压缩放改读 --_astryx-press-scale（按钮上默认 initial），弹层可在锚点上设为 1；usePopover 一侧归 popover
- [x] [`6b4ecb50a`](https://github.com/meta/astryx/commit/6b4ecb50a) perf(core): the scroll hooks, TabList and SegmentedControl read no layout as they mount (#13387)
  - 已移植：[#693](https://github.com/astryx-vue/astryx-vue/pull/693)。Carousel 挂载时不再强制排版，首次测量放到 ResizeObserver 第一次通知；那一帧两端按钮不淡入（data-unfaded），补测试
- [x] [`9642f4f03`](https://github.com/meta/astryx/commit/9642f4f03) perf(core): a scrollable area measures once as it mounts (#13779)
  - 已移植：[#693](https://github.com/astryx-vue/astryx-vue/pull/693)。Carousel 首次通知里滚动区和卡片的条目一起到，只量一遍，之后才走 rAF 合并测量
- [x] [`0c7e06140`](https://github.com/meta/astryx/commit/0c7e06140) docs(Button, IconButton): the tooltip prop says it shows above, and points to Tooltip for more (#13814)
  - 已移植：[#690](https://github.com/astryx-vue/astryx-vue/pull/690)。Button、IconButton 的 tooltip 说明（中英）补“显示在上方，其他需求改用 Tooltip（placement、content 插槽、isOpen）”
- [x] [`3fd98b28b`](https://github.com/meta/astryx/commit/3fd98b28b) fix(Token): end content shrinks with the label, so Remove stays in view (#13818)
  - 已移植：[#693](https://github.com/astryx-vue/astryx-vue/pull/693)。Token 尾部内容装进 astryx-token-end（min-width:0、overflow:hidden，四周留焦点环宽度），删除按钮不再被挤出，补测试
- [x] [`e23098c92`](https://github.com/meta/astryx/commit/e23098c92) fix(Tooltip): a wrapping Tooltip whose text repeats its trigger's name adds no description (#13817)
  - 不适用：上游内部规范和架构文档、只改上游测试（自动初筛）
- [x] [`5f50d3959`](https://github.com/meta/astryx/commit/5f50d3959) test(Token): the end-content focus-ring check measures Core's ring (#13824)
  - 不适用：只改上游测试（自动初筛）
- [x] [`bafed151a`](https://github.com/meta/astryx/commit/bafed151a) fix(Token): disabling a link token with a rejected destination adds no tab stop (#14043)
  - Vue 版已有：Vue Token 遇到被拒绝的地址（javascript: 等）时不是链接结构而是静态 span，禁用前后都不增加 Tab 停留点
- [x] [`0f1938198`](https://github.com/meta/astryx/commit/0f1938198) fix(Button): preserve disabled link focus and block caller activation (#11514)
  - 已移植：[#690](https://github.com/astryx-vue/astryx-vue/pull/690)。禁用的链接 Button 退回 button 时焦点交给新元素（utils/rootFocusHandoff.ts），真正禁用时调用方监听除焦点、失焦外不再交给元素，补测试
- [x] [`e7c234991`](https://github.com/meta/astryx/commit/e7c234991) chore(lint): a11y specs attach their reports, and no-console errors (#13888)
  - 不适用：只改上游测试（自动初筛）
- [x] [`3678d46b2`](https://github.com/meta/astryx/commit/3678d46b2) docs(Button): record the owner decision that keeps the anchored-press exception (FR19) (#14091)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`8204874b7`](https://github.com/meta/astryx/commit/8204874b7) fix(Link): preserve focus when becoming disabled (#11392)
  - 已移植：[#690](https://github.com/astryx-vue/astryx-vue/pull/690)。Link 禁用、恢复时根在路由链接与 a 之间切换，焦点交给新元素；Link 的 tabindex 已用调用方值优先，补测试
- [x] [`2608fe44d`](https://github.com/meta/astryx/commit/2608fe44d) fix(Button): let a Control- or Command-click on a busy link open a new tab (#14070)
  - 已移植：[#690](https://github.com/astryx-vue/astryx-vue/pull/690)。忙碌链接按钮的平台新标签页点击（Apple 上 Command，其余 Control）保留默认，调用方和祖先收不到，补测试
- [x] [`b2914afe1`](https://github.com/meta/astryx/commit/b2914afe1) fix(core): a click on a form control's label in a card or a list row without a parent role belongs to that control (#14137)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`7aa6e8a03`](https://github.com/meta/astryx/commit/7aa6e8a03) spec(AST-143): runtime checks need a named reason; diagnostics stay out of production (#14102)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`86d39a90b`](https://github.com/meta/astryx/commit/86d39a90b) fix(Button, IconButton, ToggleButton): a held Enter key is one press (#9997)
  - 已移植：[#690](https://github.com/astryx-vue/astryx-vue/pull/690)。Button 在调用方 keydown 之后取消自动重复的 Enter，按住 Enter 只算一次（IconButton、ToggleButton 同样生效），补测试

## 底部抽屉（area:core）

### v0.7.18

- [x] [`7dfa42821`](https://github.com/meta/astryx/commit/7dfa42821) chore: land batch 116 (1 pull requests) (#13119)
  - 不适用：开发期缺 onOpenChange 的替身被 323ac4d7c 撤回，净变化为零
- [x] [`8b5d5e97f`](https://github.com/meta/astryx/commit/8b5d5e97f) fix(BottomSheet): a finger drag yields to content whose touch-action allows no one-finger pan (#12888)
  - Vue 版已有：#698 已移植：touchActionAllowsPan 加 boundary，手指拖动让给 touch-action 不允许单指平移的内容
- [x] [`8229be900`](https://github.com/meta/astryx/commit/8229be900) test(BottomSheet): the drag restyle proof keeps its trace, a screenshot and its rendering events on failure (#13408)
  - 不适用：只改上游测试（自动初筛）
- [x] [`7111951a4`](https://github.com/meta/astryx/commit/7111951a4) fix(BottomSheet): a scrim press dismisses only when it starts and ends on the scrim (#11589) (#11611)
  - 已移植：[#715](https://github.com/astryx-vue/astryx-vue/pull/715)。BottomSheet 和 BottomSheetSwitcher 的遮罩改走 useBackdropPress，按下和松手都在遮罩上才关；useBackdropPress 开始看 pointerup 和 pointercancel，Dialog、Drawer 同样受益，补测试
- [x] [`3ad8639cc`](https://github.com/meta/astryx/commit/3ad8639cc) refactor(core): the remaining Reduce Motion script readers read a theme's reducedMotion 'always' (#13138)
  - 已移植：[#715](https://github.com/astryx-vue/astryx-vue/pull/715)。被替换面板的对齐、手指关闭的原地淡出、弹簧退场和落档振动改用 reducesMotion(panel)，认主题减少动效标记，补测试
- [x] [`15d47effb`](https://github.com/meta/astryx/commit/15d47effb) docs(BottomSheet): the switcher's scrim comment says each handler checks for the active dialog (#13642)
  - 不适用：只改上游源码注释
- [x] [`ac8736832`](https://github.com/meta/astryx/commit/ac8736832) fix(BottomSheet): a resize while the sheet settles lands it on its detent in the new window (#13704)
  - 已移植：[#715](https://github.com/astryx-vue/astryx-vue/pull/715)。窗口变化或旋转时按档位序号重新落档：静止时不带过渡直接落位，正在落定时只改终点、位移继续转向新窗口里的同一档，reserve 更新后再落一次，补测试
- [x] [`d63c24970`](https://github.com/meta/astryx/commit/d63c24970) test(BottomSheet): the drag-restyle proof names each oversized restyle's invalidations (#13721)
  - 不适用：只改上游测试（自动初筛）
- [x] [`5f89e0fbf`](https://github.com/meta/astryx/commit/5f89e0fbf) fix(core): transform transitions land at once under reduced motion, from the setting or a theme (#13512)
  - 已移植  #719：[#715](https://github.com/astryx-vue/astryx-vue/pull/715)。bottom-sheet.css 给面板、叠放位移和遮罩补主题标记下的 0.01s 规则（#715）；overlay.css 在系统和主题减少动效下过渡与裁剪延迟为 0（#719），补 CSS 测试
- [x] [`312a4199c`](https://github.com/meta/astryx/commit/312a4199c) fix(focusReturn): a returning focus shows a Tab-stop opener the page scrolled out of view (FR9) (#13826)
  - 已移植：[#715](https://github.com/astryx-vue/astryx-vue/pull/715)。BottomSheet 和 BottomSheetSwitcher 归还焦点后调用 revealReturnTarget，滚出视野的 Tab 停靠点打开者滚回最近的边，补测试
- [x] [`8345a0a4f`](https://github.com/meta/astryx/commit/8345a0a4f) fix(useFocusTrap): a modal focus region's Tab cycle skips elements with a negative tabindex (#12265)
  - 不适用：只改上游测试（自动初筛）
- [x] [`e1255b30a`](https://github.com/meta/astryx/commit/e1255b30a) test(BottomSheetSwitcher): the lock's backdrop-drag case runs in WebKit with the harness's real touch input (#13862)
  - 不适用：只改上游测试（自动初筛）
- [x] [`3866c72b4`](https://github.com/meta/astryx/commit/3866c72b4) docs(BottomSheetSwitcher): put the scrim comment in active voice (#13667) (#13930)
  - 不适用：只改上游源码注释
- [x] [`9f234dda6`](https://github.com/meta/astryx/commit/9f234dda6) spec(BottomSheet): define the peek once (#14169)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`4d07b8af3`](https://github.com/meta/astryx/commit/4d07b8af3) spec(BottomSheet): an owner holds a sheet at its peek with isClosePending (#14171)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`476096a36`](https://github.com/meta/astryx/commit/476096a36) fix(BottomSheet): an autoFocus field in a standalone modal sheet's open commit is not recorded as the opener, when an HTML opener in the same document had focus (#14143)
  - Vue 版已有：Vue 没有提交时就聚焦的 autoFocus，面板自动聚焦走 data-autofocus、在 show/showModal 之后；关着的对话框 display:none，里面的字段呈现前拿不到焦点，记下的打开者总是页面元素
- [x] [`ee4414bea`](https://github.com/meta/astryx/commit/ee4414bea) fix(BottomSheetSwitcher): a step's autoFocus field is not recorded as a modal flow's opener, when a focused HTML opener is in the page (#14192)
  - Vue 版已有：同 476096a36：切换器流程的自动聚焦在步骤呈现之后才发生，关着的步骤对话框里的字段拿不到焦点，打开者记的是页面上的元素
- [x] [`7cacc4ca2`](https://github.com/meta/astryx/commit/7cacc4ca2) test(bottom-sheet): assert coarse pointer before backdrop drag (#14142)
  - 不适用：只改上游测试（自动初筛）
- [x] [`d9b15940e`](https://github.com/meta/astryx/commit/d9b15940e) fix(BottomSheet): a standalone no-scrim sheet returns focus when its focused content closes with it (#14226)
  - 已移植：[#715](https://github.com/astryx-vue/astryx-vue/pull/715)。没有遮罩的独立面板记着焦点最后在它里面的元素（sheetFocusNote），内容随面板一起移除、焦点掉到 body 时照样还给打开者，焦点挪到页面上则作废，补测试
- [x] [`323ac4d7c`](https://github.com/meta/astryx/commit/323ac4d7c) revert(Dialog): drop the development stand-in for a missing onOpenChange; the props stay typed required (#14096)
  - 不适用：撤回 7dfa42821 的开发期替身，净变化为零
- [x] [`a51b53bdc`](https://github.com/meta/astryx/commit/a51b53bdc) chore(BottomSheetSwitcher): drop a comment that repeats the opener note (#14264)
  - 不适用：只删上游源码里一条重复注释

## build 构建插件（area:core）

### v0.7.18

- [x] [`85efed987`](https://github.com/meta/astryx/commit/85efed987) fix(build): normalize Windows path separators for library pattern matching (#11810) (#11847)
  - 不适用：build 包只服务 StyleX，不移植（ADR 0001）、只改上游测试（自动初筛）
- [x] [`a90cd4a11`](https://github.com/meta/astryx/commit/a90cd4a11) perf(build): each StyleX relation names its rule's class, not a bare * (#13619)
  - 不适用：build 包只服务 StyleX，不移植（ADR 0001）、只改上游测试（自动初筛）
- [x] [`89d125ce0`](https://github.com/meta/astryx/commit/89d125ce0) fix(build): under a relative Vite base, the stylesheet link added to a nested page points to the shared StyleX stylesheet (#14217)
  - 不适用：只改上游测试、build 包只服务 StyleX，不移植（ADR 0001）（自动初筛）

## 图表包（area:charts）

### v0.7.18

- [x] [`895e84eab`](https://github.com/meta/astryx/commit/895e84eab) chore: land batch 146 (1 pull requests) (#13384)
  - 已移植：[#725](https://github.com/astryx-vue/astryx-vue/pull/725)。line、area 的 curve 注释和中英文档补「实测数据保持直线段、平滑曲线在点间画出插值」的说明
- [ ] [`cd11e7674`](https://github.com/meta/astryx/commit/cd11e7674) feat(charts): streamGL's handleRef accepts a callback ref (#12559)
  - 暂缓：streamGL 属 WebGL 标记，按 ADR 0001 R8 WebGL 部分暂不做，Vue 版没有 streamGL
- [x] [`c77f5f221`](https://github.com/meta/astryx/commit/c77f5f221) fix(charts): skip tooltip rows for series without a value key (#12778)
  - 已移植：[#730](https://github.com/astryx-vue/astryx-vue/pull/730)。提示框跳过不读数据列的主系列，画了多个主系列时默认卡片每行都写系列名，补测试
- [x] [`7716d266a`](https://github.com/meta/astryx/commit/7716d266a) test(charts): cover the remaining AST-115 FR14 tooltip and table cases (#13703) (#13772)
  - 不适用：只改上游测试（自动初筛）
- [x] [`12211d52a`](https://github.com/meta/astryx/commit/12211d52a) feat(charts): read empty values as "No data" in the tooltip and data table (#13145)
  - 已移植：[#716](https://github.com/astryx-vue/astryx-vue/pull/716)。图表提示框与隐藏数据表把 null、undefined 读作 No data，已由 #716 完成
- [x] [`5d14a16a7`](https://github.com/meta/astryx/commit/5d14a16a7) feat(charts): rename ChartAxis tickFormat to formatTick and pass it the locale and calendar (#13146)
  - 已移植：[#729](https://github.com/astryx-vue/astryx-vue/pull/729)。ChartAxis 新增 formatTick（拿到刻度值、provider 语言和历法），tickFormat 留作弃用别名，补测试和中英文档
- [x] [`841322a24`](https://github.com/meta/astryx/commit/841322a24) feat(charts): format series and x values in the tooltip and data table (#14150)
  - 已移植：[#730](https://github.com/astryx-vue/astryx-vue/pull/730)。bar、line、area、dot、candlestick 新增 formatValue，Chart 新增 formatXValue，提示框行带 formattedValue，数据表按列格式写值，补测试和中英文档
- [x] [`84091d1d9`](https://github.com/meta/astryx/commit/84091d1d9) feat(charts): show String(value) as the default continuous tick text (#14128)
  - 已移植：[#729](https://github.com/astryx-vue/astryx-vue/pull/729)。连续刻度默认显示 String(value)，不再用 d3 的千分位和排版负号，补测试和中英文档
- [x] [`8d336ca73`](https://github.com/meta/astryx/commit/8d336ca73) fix(charts): size the plot beside a start or end legend (#14183)
  - 已移植：[#729](https://github.com/astryx-vue/astryx-vue/pull/729)。图例在左右两侧时观察绘图区宽度定尺寸，换位置清掉旧宽度，未报宽度前只撑高度，补测试
- [x] [`c42653093`](https://github.com/meta/astryx/commit/c42653093) feat(charts): add a trendLine utility mark (#14196)
  - 已移植：[#725](https://github.com/astryx-vue/astryx-vue/pull/725)。新增 trendLine 标注（虚线、跨缺失行连线、末点标签牌、不进提示框图例调色板数据表），line 与 trendLine 共用 linePath，补测试和中英文档示例
- [x] [`36545df89`](https://github.com/meta/astryx/commit/36545df89) feat(charts): shade an x range with referenceLine x and x2 (#14227)
  - 已移植：[#725](https://github.com/astryx-vue/astryx-vue/pull/725)。referenceLine 支持 x、x2 区间着色，分类轴写分类名并盖住整步，x2 无位置时警告一次，补测试和中英文档
- [x] [`8c76540fd`](https://github.com/meta/astryx/commit/8c76540fd) feat(charts): a band can take the color of the line it belongs to (#14151)
  - 已移植：[#725](https://github.com/astryx-vue/astryx-vue/pull/725)。新增 follow()，band 跟随折线取它的显式或调色板颜色，链接断开用兜底色并开发期警告，补测试和中英文档示例
- [x] [`1b5e64fed`](https://github.com/meta/astryx/commit/1b5e64fed) feat(charts): an error bar can draw on the bar it belongs to (#14152)
  - 已移植：[#725](https://github.com/astryx-vue/astryx-vue/pull/725)。errorBar 用 follow(bar) 画在所属柱子的 x 上（分组、堆叠都对），链接断开保留自己的 x 并警告，补测试和中英文档示例

## 对话组件（area:core）

### v0.7.18

- [x] [`ec22ee55c`](https://github.com/meta/astryx/commit/ec22ee55c) chore: land batch 148 (1 pull requests) (#13407)
  - Vue 版已有：Vue 的 ChatSendButton、ChatToolCalls 文档没有「来自图标注册表」的措辞，Icon 措辞已由 #693 改过
- [x] [`5569fe6e8`](https://github.com/meta/astryx/commit/5569fe6e8) fix(Chat): dictation's interim words use secondary text at full opacity, so they keep 4.5:1 on the composer (#13434)
  - 已移植：[#728](https://github.com/astryx-vue/astryx-vue/pull/728)。听写未确认文字改用次要文字色、去掉 0.7 透明度以保持 4.5:1，补 CSS 测试
- [x] [`b8d210461`](https://github.com/meta/astryx/commit/b8d210461) refactor(core): a theme's reducedMotion 'always' reaches the hooks that hold no element; the chat scroll and streaming text read it (#9763)
  - 已移植：[#708](https://github.com/astryx-vue/astryx-vue/pull/708)。聊天滚动与流式文字读主题 reducedMotion 已由 #708 完成
- [x] [`e4721c0cb`](https://github.com/meta/astryx/commit/e4721c0cb) fix(Outline, Chat, TopNav): a cut Latin label keeps its start on a right-to-left page (#13584)
  - 已移植：[#704](https://github.com/astryx-vue/astryx-vue/pull/704)。ChatToolCalls 与触发菜单截短标签按方向保留开头已由 #704 完成
- [x] [`79c2de4af`](https://github.com/meta/astryx/commit/79c2de4af) fix(Button, SegmentedControl, Table, Outline, Chat, TopNav): a cut label in one script takes its direction, so a Hebrew or Arabic label keeps its start on a left-to-right page (#13624)
  - 不适用：只改上游测试（自动初筛）
- [x] [`a54af7f87`](https://github.com/meta/astryx/commit/a54af7f87) fix(ChatComposerInput): restore tokens from loaded or recalled drafts through deserialize (#9739)
  - 已移植：[#713](https://github.com/astryx-vue/astryx-vue/pull/713)。ChatComposerInput 草稿经 deserialize 还原芯片已由 #713 完成
- [x] [`5f89e0fbf`](https://github.com/meta/astryx/commit/5f89e0fbf) fix(core): transform transitions land at once under reduced motion, from the setting or a theme (#13512)
  - 已移植：[#728](https://github.com/astryx-vue/astryx-vue/pull/728)。主题 data-astryx-reduced-motion 下滚动按钮、工具调用箭头、听写音量条不过渡（系统设置早已如此），补 CSS 测试
- [x] [`653ffa09f`](https://github.com/meta/astryx/commit/653ffa09f) fix(Theme): a nested Theme's focus ring takes its own accent where a build lowers light-dark() (#13923)
  - 不适用：只改上游测试（自动初筛）
- [x] [`4595ece14`](https://github.com/meta/astryx/commit/4595ece14) test(rtl): re-verify the Chat parts' verified-N/A receipts; ChatToolCalls and ChatComposerInput leave the registry (#13983)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`080c1e3b2`](https://github.com/meta/astryx/commit/080c1e3b2) fix(ChatComposerInput): keep the draft when a parent commits each emitted value late, in order, and sets no value of its own (#14188)
  - 已移植：[#728](https://github.com/astryx-vue/astryx-vue/pull/728)。受控时发出的值按序排队，只有最早未提交值算回声，同值发出不排队，发送后清空也排队，补测试和中英文档
- [x] [`3b877dbb2`](https://github.com/meta/astryx/commit/3b877dbb2) fix(theme): text fields and checkbox and radio boxes get an edge at 3:1 (#11658)
  - 已移植：[#728](https://github.com/astryx-vue/astryx-vue/pull/728)。elevation none 的输入区静止与悬停边框读 --color-border-control（3:1），补 CSS 测试
- [x] [`6b50f10f8`](https://github.com/meta/astryx/commit/6b50f10f8) spec(ChatComposerInput): a loaded draft restores its tokens through a trigger's deserialize (#14245)
  - 不适用：上游内部规范和架构文档（自动初筛）

## 样式分层自动迁移脚本（area:cli）

### v0.7.18

- [x] [`452016907`](https://github.com/meta/astryx/commit/452016907) chore: merge v0.7.17 release outputs to main (#13133)
  - 不适用：样式分层迁移脚本只服务 StyleX 与 React 组件改名；Vue 版靠迁移指南与 upgrade 命令，没有转换脚本引擎
- [x] [`63fcaa684`](https://github.com/meta/astryx/commit/63fcaa684) test(cli): the bottom-sheet padding codemod keeps an export const sheet idempotent and pads a Section a component shadows (#13981)
  - 不适用：底部面板内边距迁移脚本的测试，同属 StyleX 迁移脚本，Vue 版没有

## 命令行搜索与更新（area:cli）

### v0.7.18

- [x] [`63b6b254f`](https://github.com/meta/astryx/commit/63b6b254f) docs(Kbd): don't place Kbd inside a Tooltip; write the shortcut in the tooltip's text (#12379)
  - 不适用：只改上游测试（自动初筛）
- [x] [`5521d250c`](https://github.com/meta/astryx/commit/5521d250c) chore: land batch 101 (1 pull requests) (#13064)
  - 不适用：search 里家族根节点领先部件（rootLeads、weakRootsOf）这套排序机制在我们的 query.ts 里不存在，本条只是在它上面加限制
- [x] [`16fde59f7`](https://github.com/meta/astryx/commit/16fde59f7) chore: land batch 103 (1 pull requests) (#13068)
  - 不适用：上游主题编辑器与 theme build 的损坏安装报错（ERR_DEP_MISSING、missing-dependency），我们的 CLI 没有这些命令和依赖
- [x] [`f58e64459`](https://github.com/meta/astryx/commit/f58e64459) [Component Audit] NavIcon: docs name the headings it belongs in and who decides what its icon announces (#12067)
  - 不适用：只改上游搜索卡片数据 _cards.json（NavIcon 文档措辞），我们的搜索直接读 catalog，文档措辞归导航族
- [x] [`ab882aaa4`](https://github.com/meta/astryx/commit/ab882aaa4) chore: land batch 104 (1 pull requests) (#13071)
  - 不适用：上游 doctor 对项目集成加载失败、组件替换与 integration 警告的处理，只服务上游集成管理器，我们没有集成机制
- [x] [`1f5f1cb77`](https://github.com/meta/astryx/commit/1f5f1cb77) chore: land batch 106 (1 pull requests) (#13080)
  - 不适用：只服务上游 swizzle（源码拷贝）命令的模块图与记录读取
- [x] [`de3e9ff26`](https://github.com/meta/astryx/commit/de3e9ff26) chore: land batch 109 (1 pull requests) (#13098)
  - 不适用：上游 doctor 对项目集成加载失败、组件替换与 integration 警告的处理，只服务上游集成管理器，我们没有集成机制
- [x] [`aeedc8d72`](https://github.com/meta/astryx/commit/aeedc8d72) chore: land batch 108 (3 pull requests) (#13097)
  - 不适用：上游 doctor/render/export 用 TypeScript 读 React JSX 页面检查 Core 属性名并渲染，我们没有 render 命令也不检查 React 页面
- [x] [`fd968d342`](https://github.com/meta/astryx/commit/fd968d342) chore: land batch 113 (1 pull requests) (#13111)
  - 不适用：上游 hook 命令（给 Claude Code 钩子注入属性文档），我们的 CLI 没有该命令
- [x] [`938dbc46e`](https://github.com/meta/astryx/commit/938dbc46e) chore: land batch 112 (1 pull requests) (#13110)
  - 已移植：[#687](https://github.com/astryx-vue/astryx-vue/pull/687)。三个词以上的名称，查询逐词写出且至多拼错一个词（首字母不变）时领先，compoundNameScore 新增容错并补测试
- [x] [`93c91a7cb`](https://github.com/meta/astryx/commit/93c91a7cb) test(cli): keep the packed-gather-cache CLI from installing the published Core in the background (#13136)
  - 不适用：只改上游测试（自动初筛）
- [x] [`135af1314`](https://github.com/meta/astryx/commit/135af1314) chore: land batch 119 (1 pull requests) (#13149)
  - 不适用：上游图标集（icon sets）与图标查找命令（experimental icon、icon-index、图标集校验），我们没有这些命令，图标是 Icon 组件加搜索关键词
- [x] [`7c777550b`](https://github.com/meta/astryx/commit/7c777550b) chore: land batch 107 (5 pull requests) (#13083)
  - 不适用：上游实验性主题编辑器（experimental theme editor 的 how/set/show/undo、调色板生成、预览渲染与检查），我们的 theme 命令只列内置主题，没有这套能力
- [x] [`bafaeba61`](https://github.com/meta/astryx/commit/bafaeba61) chore: land batch 121 (1 pull requests) (#13162)
  - 不适用：上游图标集（icon sets）与图标查找命令（experimental icon、icon-index、图标集校验），我们没有这些命令，图标是 Icon 组件加搜索关键词
- [x] [`51d94100f`](https://github.com/meta/astryx/commit/51d94100f) chore: land batch 118 (1 pull requests) (#13140)
  - 已移植：[#687](https://github.com/astryx-vue/astryx-vue/pull/687)。未知命令只提示拼写相近（1 到 2 个编辑，交换算一次）的命令，其余指向帮助而不再列出全部命令，icons 指向 docs guide/icons；update 早已指向 upgrade，补测试
- [x] [`d24135bde`](https://github.com/meta/astryx/commit/d24135bde) chore: land batch 120 (2 pull requests) (#13161)
  - 不适用：上游实验性主题编辑器（experimental theme editor 的 how/set/show/undo、调色板生成、预览渲染与检查），我们的 theme 命令只列内置主题，没有这套能力
- [x] [`982c1f38e`](https://github.com/meta/astryx/commit/982c1f38e) chore: land batch 122 (1 pull requests) (#13163)
  - 不适用：上游 doctor/render/export 用 TypeScript 读 React JSX 页面检查 Core 属性名并渲染，我们没有 render 命令也不检查 React 页面
- [x] [`77097e339`](https://github.com/meta/astryx/commit/77097e339) chore: land batch 124 (1 pull requests) (#13165)
  - 不适用：只改上游测试（自动初筛）
- [x] [`bd7b188a8`](https://github.com/meta/astryx/commit/bd7b188a8) chore: land batch 125 (1 pull requests) (#13166)
  - 不适用：上游实验性主题编辑器（experimental theme editor 的 how/set/show/undo、调色板生成、预览渲染与检查），我们的 theme 命令只列内置主题，没有这套能力
- [x] [`f31af8015`](https://github.com/meta/astryx/commit/f31af8015) chore: land batch 127 (1 pull requests) (#13177)
  - 不适用：纯性能优化（上游词法搜索器按词预算、复合名只访问可能命名的片段），不改结果，我们的评分器规模小没有对应热点
- [x] [`7ee32e5f8`](https://github.com/meta/astryx/commit/7ee32e5f8) chore: land batch 126 (1 pull requests) (#13173)
  - 不适用：上游实验性主题编辑器（experimental theme editor 的 how/set/show/undo、调色板生成、预览渲染与检查），我们的 theme 命令只列内置主题，没有这套能力
- [x] [`eafcbfe61`](https://github.com/meta/astryx/commit/eafcbfe61) chore: land batch 131 (2 pull requests) (#13189)
  - 不适用：上游实验性主题编辑器（experimental theme editor 的 how/set/show/undo、调色板生成、预览渲染与检查），我们的 theme 命令只列内置主题，没有这套能力
- [x] [`b0f2ca7fd`](https://github.com/meta/astryx/commit/b0f2ca7fd) test(cli): one helper removes the background Core step from test CLI copies (#13157)
  - 不适用：只改上游测试（自动初筛）
- [x] [`96c180617`](https://github.com/meta/astryx/commit/96c180617) test(cli): packed-search-catalog's CLI runs install from an offline registry (#13158)
  - 不适用：只改上游测试（自动初筛）
- [x] [`08a1c09ee`](https://github.com/meta/astryx/commit/08a1c09ee) chore: land batch 135 (1 pull requests) (#13221)
  - 不适用：上游 agent 块里 experimental export 单文件分享那一行，我们没有 export 命令
- [x] [`00c318190`](https://github.com/meta/astryx/commit/00c318190) chore: land batch 136 (2 pull requests) (#13236)
  - 不适用：纯性能优化（上游词法搜索器按词预算、复合名只访问可能命名的片段），不改结果，我们的评分器规模小没有对应热点
- [x] [`70bc14918`](https://github.com/meta/astryx/commit/70bc14918) chore: land batch 138 (4 pull requests) (#13249)
  - 已移植：[#687](https://github.com/astryx-vue/astryx-vue/pull/687)。回退到帮助时保留已输入的 --json；项目 package.json 脚本同名的提示我们没有对应能力，未做
- [x] [`3d313c666`](https://github.com/meta/astryx/commit/3d313c666) chore: land batch 139 (2 pull requests) (#13258)
  - 不适用：上游「每词都命中」档位对非文档条目要求两个强词，以及 theme build 读 package.json 名字缓存；我们的评分没有这一档位，也没有 theme build
- [x] [`2b726d3c7`](https://github.com/meta/astryx/commit/2b726d3c7) chore: land batch fe-theme-2 (7 pull requests) (#13226)
  - 不适用：上游实验性主题编辑器（experimental theme editor 的 how/set/show/undo、调色板生成、预览渲染与检查），我们的 theme 命令只列内置主题，没有这套能力
- [x] [`e4fa4895f`](https://github.com/meta/astryx/commit/e4fa4895f) chore: land batch 140 (1 pull requests) (#13291)
  - 不适用：只改上游 unknown-command 的文件头注释与发版说明，行为已随 51d94100f 对齐
- [x] [`7869990ec`](https://github.com/meta/astryx/commit/7869990ec) chore: land batch 141 (1 pull requests) (#13292)
  - 不适用：上游 theme build 的文档（.modules 目录）与 --check 对主题家族成员行的处理，我们没有 theme build
- [x] [`9aab75fbf`](https://github.com/meta/astryx/commit/9aab75fbf) chore: land batch fe-theme-3 (7 pull requests) (#13276)
  - 不适用：上游实验性主题编辑器（experimental theme editor 的 how/set/show/undo、调色板生成、预览渲染与检查），我们的 theme 命令只列内置主题，没有这套能力
- [x] [`67b821f39`](https://github.com/meta/astryx/commit/67b821f39) [Component Audit] PowerSearch: docs describe each prop once and correctly, and name the field's parts (#13094)
  - 不适用：只改上游测试（自动初筛）
- [x] [`30e7021ff`](https://github.com/meta/astryx/commit/30e7021ff) chore: land batch 142 (2 pull requests) (#13318)
  - 不适用：只改上游测试（自动初筛）
- [x] [`66b90a5c1`](https://github.com/meta/astryx/commit/66b90a5c1) test(cli): the stopped-request test waits for the server's close (#13056)
  - 不适用：只改上游测试（自动初筛）
- [x] [`98c4c6db7`](https://github.com/meta/astryx/commit/98c4c6db7) chore: land batch 144 (2 pull requests) (#13353)
  - 不适用：上游命令在 Core 未构建时的自动构建（ensure-core-built），只服务上游仓库内开发
- [x] [`7916ed572`](https://github.com/meta/astryx/commit/7916ed572) chore: land batch fe-theme-4 (9 pull requests) (#13315)
  - 不适用：上游实验性主题编辑器（experimental theme editor 的 how/set/show/undo、调色板生成、预览渲染与检查），我们的 theme 命令只列内置主题，没有这套能力
- [x] [`b620a1040`](https://github.com/meta/astryx/commit/b620a1040) fix(cli): the IDE template's History entries use a clock Icon, not a hand-drawn dot (#11556)
  - 不适用：只改上游测试（自动初筛）
- [x] [`ba566d7b2`](https://github.com/meta/astryx/commit/ba566d7b2) chore: land batch fe-theme-5 (8 pull requests) (#13377)
  - 不适用：上游实验性主题编辑器（experimental theme editor 的 how/set/show/undo、调色板生成、预览渲染与检查），我们的 theme 命令只列内置主题，没有这套能力
- [x] [`ec22ee55c`](https://github.com/meta/astryx/commit/ec22ee55c) chore: land batch 148 (1 pull requests) (#13407)
  - 不适用：只改上游测试（自动初筛）
- [x] [`9980c381d`](https://github.com/meta/astryx/commit/9980c381d) chore: land batch 149 (1 pull requests) (#13419)
  - 不适用：只改上游测试（自动初筛）
- [x] [`2cfb4d422`](https://github.com/meta/astryx/commit/2cfb4d422) fix(cli): the official package list is derived when the CLI is packed, so a Lab component needs no CLI edit (#13122)
  - 不适用：上游 discover 命令的官方包列表在打包时派生，我们没有 discover
- [x] [`b8e1516d4`](https://github.com/meta/astryx/commit/b8e1516d4) fix(cli): a rendered file's note tells an offline reader to install the CLI first (#12977)
  - 不适用：上游 render 命令的文件头说明与包解析钩子，我们没有 render
- [x] [`2d84baba4`](https://github.com/meta/astryx/commit/2d84baba4) chore: land batch fe-theme-6 (13 pull requests) (#13412)
  - 不适用：上游实验性主题编辑器（experimental theme editor 的 how/set/show/undo、调色板生成、预览渲染与检查），我们的 theme 命令只列内置主题，没有这套能力
- [x] [`b660bba92`](https://github.com/meta/astryx/commit/b660bba92) chore: land batch 152 (1 pull requests) (#13465)
  - 不适用：上游 render 命令的文件头说明与包解析钩子，我们没有 render
- [x] [`420408d5f`](https://github.com/meta/astryx/commit/420408d5f) docs(Toast): the card's doc marks isAutoHide and autoHideDuration required, and the show-only options leave its table (#13259)
  - 不适用：只改上游测试（自动初筛）
- [x] [`7f31956e9`](https://github.com/meta/astryx/commit/7f31956e9) fix(cli): the theme preview gives each part the callbacks its doc requires (#13279)
  - 不适用：上游实验性主题编辑器（experimental theme editor 的 how/set/show/undo、调色板生成、预览渲染与检查），我们的 theme 命令只列内置主题，没有这套能力
- [x] [`f8e8066de`](https://github.com/meta/astryx/commit/f8e8066de) chore: land batch 154 (1 pull requests) (#13467)
  - 不适用：上游 docs 路由跳级建议只对多级文档树有意义，我们的 docs 话题是扁平的 guide/xxx 共 37 个，没有跳级
- [x] [`82d60eb91`](https://github.com/meta/astryx/commit/82d60eb91) test(cli): name a process id no machine can run in the damaged step record temp-file case (#12117)
  - 不适用：只改上游测试（自动初筛）
- [x] [`8609d5300`](https://github.com/meta/astryx/commit/8609d5300) chore: land batch 156 (1 pull requests) (#13482)
  - 不适用：上游图标集（icon sets）与图标查找命令（experimental icon、icon-index、图标集校验），我们没有这些命令，图标是 Icon 组件加搜索关键词
- [x] [`1da637df2`](https://github.com/meta/astryx/commit/1da637df2) chore: land batch fe-theme-7 (18 pull requests) (#13470)
  - 不适用：上游实验性主题编辑器（experimental theme editor 的 how/set/show/undo、调色板生成、预览渲染与检查），我们的 theme 命令只列内置主题，没有这套能力
- [x] [`7c5f10a0f`](https://github.com/meta/astryx/commit/7c5f10a0f) chore: land batch 157 (1 pull requests) (#13485)
  - 不适用：上游图标集（icon sets）与图标查找命令（experimental icon、icon-index、图标集校验），我们没有这些命令，图标是 Icon 组件加搜索关键词
- [x] [`1a9768400`](https://github.com/meta/astryx/commit/1a9768400) chore: land batch 158 (1 pull requests) (#13487)
  - 不适用：上游图标集（icon sets）与图标查找命令（experimental icon、icon-index、图标集校验），我们没有这些命令，图标是 Icon 组件加搜索关键词
- [x] [`7c5d6b396`](https://github.com/meta/astryx/commit/7c5d6b396) chore: land batch 160 (2 pull requests) (#13491)
  - 不适用：上游组件查找未命中时补建议「只有家族文档、没有同名组件文件」的目录，我们的建议来自 catalog 记录，没有这类目录
- [x] [`e489e6fac`](https://github.com/meta/astryx/commit/e489e6fac) TEST: Cover the failed-install memory that keeps offline runs from re… (#11714)
  - 不适用：只改上游测试（自动初筛）
- [x] [`673377394`](https://github.com/meta/astryx/commit/673377394) chore: land batch 161 (1 pull requests) (#13497)
  - 不适用：上游图标集（icon sets）与图标查找命令（experimental icon、icon-index、图标集校验），我们没有这些命令，图标是 Icon 组件加搜索关键词
- [x] [`1a72fa650`](https://github.com/meta/astryx/commit/1a72fa650) chore: land batch 164 (1 pull requests) (#13508)
  - 不适用：上游图标集（icon sets）与图标查找命令（experimental icon、icon-index、图标集校验），我们没有这些命令，图标是 Icon 组件加搜索关键词
- [x] [`32556bb8b`](https://github.com/meta/astryx/commit/32556bb8b) fix(docsite): add footer destinations to the SideNav showcase (#11267)
  - 不适用：只改上游测试（自动初筛）
- [x] [`493edb923`](https://github.com/meta/astryx/commit/493edb923) fix(cli): theme build --check ignores the command on each member line of a theme family (#11542)
  - 不适用：上游 theme build 的文档（.modules 目录）与 --check 对主题家族成员行的处理，我们没有 theme build
- [x] [`f202288e9`](https://github.com/meta/astryx/commit/f202288e9) docs(cli): add the visualization namespace and a data-colors guide (#12203)
  - 已移植：[#697](https://github.com/astryx-vue/astryx-vue/pull/697)。visualization 命名空间与图表取色指南：Vue 版在 themes/color.md 中英补了 SVG、Canvas、配置驱动渲染器各自怎么取数据色（不照搬 StyleX 与 dataVars 部分）
- [x] [`b72692796`](https://github.com/meta/astryx/commit/b72692796) refactor(Table): row plugins publish row state, and Table alone writes the row fill (#13472)
  - Vue 版已有：数据表格族已确认：行底色只由 table.css 按选中状态写，CLI 无 theme-edit
- [x] [`df0209b08`](https://github.com/meta/astryx/commit/df0209b08) perf(theme): an adaptation's token block selects the scope root by its theme attribute (#12679)
  - 不适用：只改上游测试（自动初筛）
- [x] [`a8c3ae20e`](https://github.com/meta/astryx/commit/a8c3ae20e) chore: land batch 159 (2 pull requests) (#13489)
  - 不适用：上游 theme-edit 主题编辑器、theme build 或 theme add/remove 的改动，我们 CLI 没有这些命令
- [x] [`424064441`](https://github.com/meta/astryx/commit/424064441) chore: land batch 162 (7 pull requests) (#13503)
  - Vue 版已有：图标集与图标查找命令是 React 专属，我们没有；useIcon 关键词替换对应的 useSemanticIcon 说明已在 Icon 页
- [x] [`e957aad2b`](https://github.com/meta/astryx/commit/e957aad2b) chore: land batch 163 (2 pull requests) (#13505)
  - 不适用：上游 render、export 与整页图片命令，我们没有这些命令
- [x] [`9b64eeb9c`](https://github.com/meta/astryx/commit/9b64eeb9c) chore: land batch 168 (1 pull requests) (#13546)
  - 不适用：上游 render 命令的包解析钩子与页面 worker，我们没有 render 命令
- [x] [`a1260d061`](https://github.com/meta/astryx/commit/a1260d061) chore: land batch 167 (1 pull requests) (#13545)
  - 不适用：上游图标集命令的排序与写入，我们没有图标集命令
- [x] [`5d7ae4c1a`](https://github.com/meta/astryx/commit/5d7ae4c1a) chore: land batch 165 (2 pull requests) (#13541)
  - 不适用：其中的未知命令建议只针对上游命令名（hook、render、export 等）与排序，我们的未知命令提示已由 #687 处理
- [x] [`9d1923577`](https://github.com/meta/astryx/commit/9d1923577) chore: land batch 166 (6 pull requests) (#13542)
  - 不适用：主要是 theme-edit、theme build、icon-sets 文档与黄金文件，我们 CLI 没有这些命令
- [x] [`7c1c76e6e`](https://github.com/meta/astryx/commit/7c1c76e6e) chore: land batch 169 (2 pull requests) (#13548)
  - Vue 版已有：query.ts 的 scoreText 里 name.includes(key) 给 75 分，已让 MetadataList 这类名字里的整词（3 字以上）算名称命中；tokens 页的数据色阶与中性色已在 themes/color.md
- [x] [`8ec8a3257`](https://github.com/meta/astryx/commit/8ec8a3257) chore: land batch 171 (3 pull requests) (#13558)
  - 不适用：上游 theme-edit 主题编辑器、theme build 或 theme add/remove 的改动，我们 CLI 没有这些命令
- [x] [`986ff88eb`](https://github.com/meta/astryx/commit/986ff88eb) chore: land batch 174 (2 pull requests) (#13566)
  - 不适用：上游 agent-docs 生成与 theme build 自包含测试，我们的 agents 说明是自己的实现
- [x] [`e31f8492f`](https://github.com/meta/astryx/commit/e31f8492f) chore: land batch 173 (1 pull requests) (#13561)
  - 不适用：上游图标集命令的排序与写入，我们没有图标集命令
- [x] [`8ce4a965c`](https://github.com/meta/astryx/commit/8ce4a965c) chore: land batch 172 (5 pull requests) (#13559)
  - 不适用：上游 theme-edit 主题编辑器、theme build 或 theme add/remove 的改动，我们 CLI 没有这些命令
- [x] [`c1250bc04`](https://github.com/meta/astryx/commit/c1250bc04) chore: land batch 176 (1 pull requests) (#13574)
  - 不适用：上游 render 命令的包解析钩子与页面 worker，我们没有 render 命令
- [x] [`9f0f023c9`](https://github.com/meta/astryx/commit/9f0f023c9) chore: land batch 175 (5 pull requests) (#13570)
  - 不适用：上游 theme-edit 主题编辑器、theme build 或 theme add/remove 的改动，我们 CLI 没有这些命令
- [x] [`66a8b4245`](https://github.com/meta/astryx/commit/66a8b4245) chore: land batch 178 (4 pull requests) (#13582)
  - 不适用：上游 theme-edit 主题编辑器、theme build 或 theme add/remove 的改动，我们 CLI 没有这些命令
- [x] [`19b4b421e`](https://github.com/meta/astryx/commit/19b4b421e) test(cli): split render.test.mjs by describe block so no render file sets a Node leg's floor (#13531)
  - 不适用：只改上游测试（自动初筛）
- [x] [`fa22c93d4`](https://github.com/meta/astryx/commit/fa22c93d4) chore: land batch 181 (3 pull requests) (#13587)
  - 不适用：上游 theme-edit 主题编辑器、theme build 或 theme add/remove 的改动，我们 CLI 没有这些命令
- [x] [`cc566c39e`](https://github.com/meta/astryx/commit/cc566c39e) chore: land batch 182 (1 pull requests) (#13589)
  - 不适用：上游 theme-edit 主题编辑器、theme build 或 theme add/remove 的改动，我们 CLI 没有这些命令
- [x] [`6edc1c947`](https://github.com/meta/astryx/commit/6edc1c947) chore: land batch 183 (2 pull requests) (#13591)
  - 不适用：上游 theme-edit 主题编辑器、theme build 或 theme add/remove 的改动，我们 CLI 没有这些命令
- [x] [`c552976d9`](https://github.com/meta/astryx/commit/c552976d9) chore: land batch 184 (1 pull requests) (#13596)
  - 不适用：其中的未知命令建议只针对上游命令名（hook、render、export 等）与排序，我们的未知命令提示已由 #687 处理
- [x] [`085246aba`](https://github.com/meta/astryx/commit/085246aba) chore: land batch 185 (6 pull requests) (#13599)
  - 不适用：上游 theme-edit 主题编辑器、theme build 或 theme add/remove 的改动，我们 CLI 没有这些命令
- [x] [`0a54ff567`](https://github.com/meta/astryx/commit/0a54ff567) test(cli): the shipped-recipe check freezes palette colors, not diagnostics (#13629)
  - 不适用：只改上游测试（自动初筛）
- [x] [`592768c81`](https://github.com/meta/astryx/commit/592768c81) test: keep the Node run's temp folder name short enough for Chromium's socket (#13630)
  - 不适用：只改上游测试（自动初筛）
- [x] [`57c971098`](https://github.com/meta/astryx/commit/57c971098) test(cli): the stylesheet show test expects the Node version refusal before Node 22.15 (#13631)
  - 不适用：只改上游测试（自动初筛）
- [x] [`7032abfec`](https://github.com/meta/astryx/commit/7032abfec) test(cli): packed-docs-routes starts no background Core download (#13634)
  - 不适用：只改上游测试（自动初筛）
- [x] [`276a2b6d8`](https://github.com/meta/astryx/commit/276a2b6d8) test(cli): packed-search-catalog's kept-store case starts no background Core download (#13639)
  - 不适用：只改上游测试（自动初筛）
- [x] [`c8aed8459`](https://github.com/meta/astryx/commit/c8aed8459) refactor(docsite): the SideNav showcase uses the shared template icons instead of inline SVGs (#13517) (#13529)
  - 不适用：只改上游测试（自动初筛）
- [x] [`2de464d31`](https://github.com/meta/astryx/commit/2de464d31) docs(motion): use the motion tokens in your own CSS, with the Reduce Motion fallback (#12535)
  - 已移植：[#697](https://github.com/astryx-vue/astryx-vue/pull/697)。themes/motion.md 中英新增「在自己的 CSS 里用动效 token」一节，含减少动态效果与触屏淡入的示例
- [x] [`c94ee1c88`](https://github.com/meta/astryx/commit/c94ee1c88) test(cli): stopped-process fixtures name a PID no process can hold (#13711)
  - 不适用：只改上游测试（自动初筛）
- [x] [`44ac32b64`](https://github.com/meta/astryx/commit/44ac32b64) docs(Layer, Popover): no top layer without the Popover API (#13714)
  - 不适用：Vue 的 Popover 不用 Popover API，没有那段退化说明
- [x] [`2bfebe7bc`](https://github.com/meta/astryx/commit/2bfebe7bc) perf(Tooltip): the layer mounts at the tooltip's first show (#11916)
  - 不适用：只改上游测试（自动初筛）
- [x] [`c46deaa0f`](https://github.com/meta/astryx/commit/c46deaa0f) feat(Icon, List): a drag icon; the reorder handle is its grip alone, with a 24px target (#11445)
  - 不适用：CLI 部分只是图标集编写工具的名称表和图标文档，我们 CLI 没有图标集命令；拖动图标与 List 手柄属图标与列表族
- [x] [`d3da5da25`](https://github.com/meta/astryx/commit/d3da5da25) perf(core): the breakpoint vocabulary has its own module (#13507)
  - 不适用：React 打包的断点模块拆分
- [x] [`e45003c68`](https://github.com/meta/astryx/commit/e45003c68) fix(cli): a recorded promise read of a refused URL rejects instead of throwing (#13793)
  - 不适用：上游录制回放（read-record）的 URL 拒绝处理，我们的 record 命令是组件记录查询，没有录制 URL 读取
- [x] [`f9f5f59af`](https://github.com/meta/astryx/commit/f9f5f59af) feat(lab): Tour takes its steps as data and the app names the active step (#13775)
  - 不适用：只改上游测试（自动初筛）
- [x] [`dd6f7a00f`](https://github.com/meta/astryx/commit/dd6f7a00f) test: the dialog-header whole-sheet case takes a Node leg of its own (#13820)
  - 不适用：只改上游测试（自动初筛）
- [x] [`941f04212`](https://github.com/meta/astryx/commit/941f04212) test(cli): door conformance runs at most 4 examples at a time, 2 on a busy box, and names what killed a run (#13857)
  - 不适用：只改上游测试（自动初筛）
- [x] [`48ebdde89`](https://github.com/meta/astryx/commit/48ebdde89) docs(records): describe the system instead of temporary project status (#13846)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`00417ea53`](https://github.com/meta/astryx/commit/00417ea53) test(theme-editor): the pill-token radio case reads a census with that radius instead of skipping on every current Core (#13890)
  - 不适用：只改上游测试（自动初筛）
- [x] [`872c34672`](https://github.com/meta/astryx/commit/872c34672) test(cli): the Windows per-user folder case runs on every host (#13891)
  - 不适用：上游用户目录（Windows per-user folder）解析，我们 CLI 没有这个模块
- [x] [`a6f026b16`](https://github.com/meta/astryx/commit/a6f026b16) fix(cli): theme build reads SFMono-Regular as SF Mono, not a webfont (#13918)
  - 不适用：上游 theme build 的字体警告，我们 CLI 没有 theme build
- [x] [`dc30bfe03`](https://github.com/meta/astryx/commit/dc30bfe03) chore(lint): fix curly's warnings and make it a strict-mode error (#13887)
  - 不适用：上游主题调色板派生的 lint 整理，我们没有调色板生成命令
- [x] [`e704e5853`](https://github.com/meta/astryx/commit/e704e5853) [Component Audit] MultiSelector: docs list every prop and the keys it follows (#11868)
  - 不适用：只改上游测试（自动初筛）
- [x] [`3997a5cac`](https://github.com/meta/astryx/commit/3997a5cac) fix(palette): the palette's single-mode token reads (#13927)
  - 不适用：上游调色板生成的单模式 token 读取，我们没有调色板生成命令
- [x] [`3803eed2c`](https://github.com/meta/astryx/commit/3803eed2c) fix(cli): doctor and theme build name the next/font fix when the root layout imports next/font (#13935)
  - 不适用：上游图标集、图片浏览器、静态描述读取或 next/font 提示的改动，我们 CLI 没有对应命令
- [x] [`2fb858137`](https://github.com/meta/astryx/commit/2fb858137) test(cli): the swizzle proof renders Lab's Table Infinity hook with valid geometry (#13944)
  - 不适用：只改上游测试（自动初筛）
- [x] [`df2dbf8a8`](https://github.com/meta/astryx/commit/df2dbf8a8) fix(cli): the next/font fix reaches pages/_app and a relative or paths-aliased font module one import away, printed once (#13942)
  - 不适用：上游图标集、图片浏览器、静态描述读取或 next/font 提示的改动，我们 CLI 没有对应命令
- [x] [`d955e4448`](https://github.com/meta/astryx/commit/d955e4448) docs(cli): theme build names where its outputs go and the extensionAlias trap (#13953)
  - 不适用：上游 theme build 命令文档，我们没有该命令
- [x] [`bd9224d77`](https://github.com/meta/astryx/commit/bd9224d77) test(cli): off CI, the cut-short picture cases skip, saying why, where no browser can take a picture (#12185)
  - 不适用：只改上游测试（自动初筛）
- [x] [`451bd729a`](https://github.com/meta/astryx/commit/451bd729a) docs(cli): a palette seed's dark accent, and how to keep one brand fill (#13954)
  - 不适用：上游 palette seed 与 author-a-theme 文档，Vue 版没有 palette 命令
- [x] [`2b59050a0`](https://github.com/meta/astryx/commit/2b59050a0) test(cli): the swizzle import check reads code, not import text in comments (#13967)
  - 不适用：只改上游测试（自动初筛）
- [x] [`702d8bbc8`](https://github.com/meta/astryx/commit/702d8bbc8) test(cli): packed-docs-routes retries its cleanup on a directory that is not yet empty (#13968)
  - 不适用：只改上游测试（自动初筛）
- [x] [`b2dbe99c4`](https://github.com/meta/astryx/commit/b2dbe99c4) test(cli): split experimental-isolation into its no-icon-set and icon-set suites (#13988)
  - 不适用：只改上游测试（自动初筛）
- [x] [`2711074c1`](https://github.com/meta/astryx/commit/2711074c1) test(cli): git in a test run's environment starts no detached automatic maintenance (#14026)
  - 不适用：只改上游测试（自动初筛）
- [x] [`4025f1315`](https://github.com/meta/astryx/commit/4025f1315) test(cli): the icons template case runs its three CLI calls through cliRun, in this process outside golden regeneration (#14027)
  - 不适用：只改上游测试（自动初筛）
- [x] [`eddff3267`](https://github.com/meta/astryx/commit/eddff3267) test(cli): doctor's text-mirrors-JSON test reads a home folder of its own (#14037)
  - 不适用：只改上游测试（自动初筛）
- [x] [`3db6eff23`](https://github.com/meta/astryx/commit/3db6eff23) docs(cli): NO_UPDATE_NOTIFIER turns off the update check, not the Core download (#14038)
  - 不适用：上游 NO_UPDATE_NOTIFIER 说明针对其更新检查与 Core 下载，我们 CLI 没有更新检查与下载
- [x] [`a816d1aac`](https://github.com/meta/astryx/commit/a816d1aac) [Component Audit] Selector: docs name the combobox pattern and its keys, and the ref and clear focus are described as they work (#14033)
  - 不适用：只改上游测试（自动初筛）
- [x] [`9080ff916`](https://github.com/meta/astryx/commit/9080ff916) fix(cli): use pathToFileURL in importTemplateModule (#13900)
  - 不适用：上游 importTemplateModule 的文档编译器，我们的模板是 catalog 内置数据，不动态 import 模块
- [x] [`a62211fd8`](https://github.com/meta/astryx/commit/a62211fd8) [Component Audit] SideNavHeading: docs place end content after the menu chevron and list `as`, and each form is tested (#14066)
  - 不适用：只改上游测试（自动初筛）
- [x] [`a0c31578e`](https://github.com/meta/astryx/commit/a0c31578e) test(cli): drop the icon vocabulary tests; the docs wording stays (#14093)
  - 不适用：只改上游测试（自动初筛）
- [x] [`55fae7430`](https://github.com/meta/astryx/commit/55fae7430) ci: CI's concurrency ceiling is 120 jobs (#14097)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`17a1feb06`](https://github.com/meta/astryx/commit/17a1feb06) fix(docsite): no Webpack cache warning from the template image loader (#14109)
  - 不适用：上游文档站模板图片 loader 的 Webpack 缓存警告，React 工具链专属
- [x] [`daa1167c0`](https://github.com/meta/astryx/commit/daa1167c0) test(cli): the swizzle proof renders three new Lab Table hooks with valid configs (#14120)
  - 不适用：只改上游测试（自动初筛）
- [x] [`cb78492e4`](https://github.com/meta/astryx/commit/cb78492e4) test(cli): the eight theme picture cases skip without a usable browser, fail on CI (#14090)
  - 不适用：只改上游测试（自动初筛）
- [x] [`3158f39f5`](https://github.com/meta/astryx/commit/3158f39f5) test(cli): five more picture cases skip without a usable browser, fail on CI (#14138)
  - 不适用：只改上游测试（自动初筛）
- [x] [`a13093a12`](https://github.com/meta/astryx/commit/a13093a12) chore(deps): next 16.3.6 → 16.4.5 (security releases) (#9788)
  - 不适用：上游 preview-app 的 Next 版本升级，我们没有 preview-app
- [x] [`860d41029`](https://github.com/meta/astryx/commit/860d41029) test(cli): the swizzle sample check reads a hook doc's required arguments (#14126)
  - 不适用：只改上游测试（自动初筛）
- [x] [`d232868c1`](https://github.com/meta/astryx/commit/d232868c1) cli: remove the experimental theme editor (#14212)
  - 不适用：上游移除实验性主题编辑器及其 theme-edit、预览应用等，我们的 CLI 从未有这些命令，无可移除
- [ ] [`3b877dbb2`](https://github.com/meta/astryx/commit/3b877dbb2) fix(theme): text fields and checkbox and radio boxes get an edge at 3:1 (#11658)
  - 暂缓：Vue 还没有 --color-border-control token（输入框与勾选框边框 3:1），属主题与输入组件，CLI 部分只是调色板映射与 token 文档
- [x] [`7bafdbfd7`](https://github.com/meta/astryx/commit/7bafdbfd7) fix(cli): the experimental icon commands say "look" for a set's look again (#13556)
  - 不适用：上游图标集、图片浏览器、静态描述读取或 next/font 提示的改动，我们 CLI 没有对应命令
- [x] [`eab6d2f08`](https://github.com/meta/astryx/commit/eab6d2f08) fix(cli): the picture browser no longer asks the system keychain (#14250) (#14252)
  - 不适用：上游图标集、图片浏览器、静态描述读取或 next/font 提示的改动，我们 CLI 没有对应命令
- [x] [`fe4b2f495`](https://github.com/meta/astryx/commit/fe4b2f495) chore(cli): split static descriptor reader from theme-discovery (#14161)
  - 不适用：上游图标集、图片浏览器、静态描述读取或 next/font 提示的改动，我们 CLI 没有对应命令

## 命令行新增页面模板（area:cli）

### v0.7.18

- [x] [`0d28afda8`](https://github.com/meta/astryx/commit/0d28afda8) chore: land batch 115 (1 pull requests) (#13118)
  - 已移植：[#711](https://github.com/astryx-vue/astryx-vue/pull/711)。template 越界路径的拒绝提示在建议从目标文件夹运行时同样这么说，补测试
- [x] [`37867054f`](https://github.com/meta/astryx/commit/37867054f) chore: land batch 117 (1 pull requests) (#13126)
  - 不适用：上游为让 build 免解析模板而在发布时预存导入；我们用正则扫描器读导入，没有解析器可省
- [x] [`bafaeba61`](https://github.com/meta/astryx/commit/bafaeba61) chore: land batch 121 (1 pull requests) (#13162)
  - 已移植：[#711](https://github.com/astryx-vue/astryx-vue/pull/711)。支付表单与 Citation、Markdown 引用示例不再加载别站图片，改用图标与 Badge；图标集校验黄金文件不适用
- [x] [`98c4c6db7`](https://github.com/meta/astryx/commit/98c4c6db7) chore: land batch 144 (2 pull requests) (#13353)
  - 不适用：只改上游测试（自动初筛）
- [x] [`b620a1040`](https://github.com/meta/astryx/commit/b620a1040) fix(cli): the IDE template's History entries use a clock Icon, not a hand-drawn dot (#11556)
  - 已移植：[#711](https://github.com/astryx-vue/astryx-vue/pull/711)。IDE 模板历史记录改用时钟图标，去掉手绘圆点
- [x] [`9980c381d`](https://github.com/meta/astryx/commit/9980c381d) chore: land batch 149 (1 pull requests) (#13419)
  - 不适用：只改上游测试（自动初筛）
- [x] [`1a9768400`](https://github.com/meta/astryx/commit/1a9768400) chore: land batch 158 (1 pull requests) (#13487)
  - 不适用：上游图标集与图标查找命令的文案，我们没有这些命令
- [x] [`673377394`](https://github.com/meta/astryx/commit/673377394) chore: land batch 161 (1 pull requests) (#13497)
  - 不适用：上游图标定义文档解析器的报错文案，我们没有图标定义文档类型
- [x] [`32556bb8b`](https://github.com/meta/astryx/commit/32556bb8b) fix(docsite): add footer destinations to the SideNav showcase (#11267)
  - 已移植：[#711](https://github.com/astryx-vue/astryx-vue/pull/711)。SideNav 总览示例补页脚入口（Help & docs、Settings）
- [x] [`9d1923577`](https://github.com/meta/astryx/commit/9d1923577) chore: land batch 166 (6 pull requests) (#13542)
  - 已移植：[#711](https://github.com/astryx-vue/astryx-vue/pull/711)。dashboard-scorecard 手机上按字号排两列并让涨跌幅换行；其余主题构建与图标集文档不适用
- [x] [`d64c99d25`](https://github.com/meta/astryx/commit/d64c99d25) chore: land batch 170 (1 pull requests) (#13557)
  - 已移植：[#711](https://github.com/astryx-vue/astryx-vue/pull/711)。editor 模板手机上脚本运行前就用 CSS 隐藏侧栏，首屏不被撑宽
- [x] [`c8aed8459`](https://github.com/meta/astryx/commit/c8aed8459) refactor(docsite): the SideNav showcase uses the shared template icons instead of inline SVGs (#13517) (#13529)
  - Vue 版已有：SideNav 示例本来就用图标类，没有内联 SVG
- [x] [`a60f664fa`](https://github.com/meta/astryx/commit/a60f664fa) docs(useIndicatorFocusRing): add live custom checkbox focus ring example block (#11373)
  - 已移植：[#711](https://github.com/astryx-vue/astryx-vue/pull/711)。useIndicatorFocusRing 文档页新增自定义复选框示例（中英）
- [x] [`23b7c18cd`](https://github.com/meta/astryx/commit/23b7c18cd) docs(useLongPress): add live touch and right-click context actions example block (#11371)
  - 已移植：[#711](https://github.com/astryx-vue/astryx-vue/pull/711)。useLongPress 文档页新增触摸按住与右键上下文操作示例（中英）
- [x] [`a54af7f87`](https://github.com/meta/astryx/commit/a54af7f87) fix(ChatComposerInput): restore tokens from loaded or recalled drafts through deserialize (#9739)
  - 已移植：[#713](https://github.com/astryx-vue/astryx-vue/pull/713)。核心补上 ChatComposerInput 草稿经 deserialize 还原成芯片，提及示例与 ai-chat-landing 的 deserialize 在 #711
- [x] [`2bfebe7bc`](https://github.com/meta/astryx/commit/2bfebe7bc) perf(Tooltip): the layer mounts at the tooltip's first show (#11916)
  - 不适用：只改上游测试（自动初筛）
- [x] [`48ebdde89`](https://github.com/meta/astryx/commit/48ebdde89) docs(records): describe the system instead of temporary project status (#13846)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`64e8039e0`](https://github.com/meta/astryx/commit/64e8039e0) docs(useLongPress): open the Actions panel below the button on narrow cards (#13701) (#13773)
  - 已移植：[#711](https://github.com/astryx-vue/astryx-vue/pull/711)。按最终形态写示例：Actions 用 DropdownMenu，窄卡片放下方由核心定位处理
- [x] [`76ab75633`](https://github.com/meta/astryx/commit/76ab75633) docs(SelectableCard): the showcase and elevated examples are multi-select (#14030)
  - 已移植：[#711](https://github.com/astryx-vue/astryx-vue/pull/711)。SelectableCard 总览与抬升示例改成多选并同步文案
- [x] [`a9d911648`](https://github.com/meta/astryx/commit/a9d911648) docs(SideNav): heading menus in stories and the header-menu block hold menu items (#14081)
  - Vue 版已有：header-menu 示例已经用 NavHeadingMenu 和 NavHeadingMenuItem
- [x] [`17a1feb06`](https://github.com/meta/astryx/commit/17a1feb06) fix(docsite): no Webpack cache warning from the template image loader (#14109)
  - 不适用：上游文档站模板图片 loader 的 Webpack 缓存警告，React 工具链专属
- [x] [`ba9a8cdd7`](https://github.com/meta/astryx/commit/ba9a8cdd7) docs(Table): a block renders a custom full-width row with a plugin (#14008)
  - 已移植：[#711](https://github.com/astryx-vue/astryx-vue/pull/711)。Table 新增自定义行示例；Vue 插件无 transformBodyRow，改用 TableRow 加横跨全部列的 TableCell
- [x] [`d232868c1`](https://github.com/meta/astryx/commit/d232868c1) cli: remove the experimental theme editor (#14212)
  - 不适用：只改上游测试（自动初筛）
- [x] [`3cc6a3e80`](https://github.com/meta/astryx/commit/3cc6a3e80) docs(useLongPress): the example's Actions button opens a Core DropdownMenu (#14182)
  - 已移植：[#711](https://github.com/astryx-vue/astryx-vue/pull/711)。useLongPress 示例的 Actions 按钮用 DropdownMenu，并与手写面板互斥
- [x] [`7bafdbfd7`](https://github.com/meta/astryx/commit/7bafdbfd7) fix(cli): the experimental icon commands say "look" for a set's look again (#13556)
  - 不适用：上游图标集命令的措辞，我们没有这些命令

## 属性规则与样式分层（area:core）

### v0.7.18

- [x] [`5ebe00f5b`](https://github.com/meta/astryx/commit/5ebe00f5b) fix(ClickableCard, SelectableCard): a control inside rings itself, not the card too (#8872)
  - 不适用：只改上游测试（自动初筛）
- [x] [`3f864102b`](https://github.com/meta/astryx/commit/3f864102b) test: disabled text entry fields ignore paste and drop and submit nothing (#13074)
  - 不适用：只改上游测试（自动初筛）
- [x] [`dbc4d8d1c`](https://github.com/meta/astryx/commit/dbc4d8d1c) fix(Field): label, description and status text, the status tooltip included, keep their written order on right-to-left pages (#11220)
  - 不适用：只改上游测试（自动初筛）
- [x] [`b8d210461`](https://github.com/meta/astryx/commit/b8d210461) refactor(core): a theme's reducedMotion 'always' reaches the hooks that hold no element; the chat scroll and streaming text read it (#9763)
  - 已移植：[#708](https://github.com/astryx-vue/astryx-vue/pull/708)。私有 reducedMotion 标记模块的 Vue 对应是 #708 的 data-astryx-reduced-motion 与 useReducesMotion
- [x] [`3ad8639cc`](https://github.com/meta/astryx/commit/3ad8639cc) refactor(core): the remaining Reduce Motion script readers read a theme's reducedMotion 'always' (#13138)
  - 已移植：[#708](https://github.com/astryx-vue/astryx-vue/pull/708)。脚本读取器认主题标记由 #708 及 #689、#693、#699、#700 完成，本文件无额外行为
- [x] [`cd11e7674`](https://github.com/meta/astryx/commit/cd11e7674) feat(charts): streamGL's handleRef accepts a callback ref (#12559)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`2bfebe7bc`](https://github.com/meta/astryx/commit/2bfebe7bc) perf(Tooltip): the layer mounts at the tooltip's first show (#11916)
  - 已移植：[#696](https://github.com/astryx-vue/astryx-vue/pull/696)。只涉及测试辅助与 StyleX 私有属性，Tooltip 首次显示才挂浮层已由 #696 完成
- [x] [`47e850502`](https://github.com/meta/astryx/commit/47e850502) fix(ButtonGroup): in forced colors, a last child with the hidden attribute leaves the outer edge closed on the last visible button (#13724)
  - 已移植：[#722](https://github.com/astryx-vue/astryx-vue/pull/722)。强制配色下 ButtonGroup 结束边跳过带 hidden 的末尾成员，外沿收在最后一个可见按钮，补 CSS 测试
- [x] [`db19fddef`](https://github.com/meta/astryx/commit/db19fddef) feat(List): createReorderable's handle option places the reorder handle and sets how it reveals (#11575)
  - 不适用：本清单只有 StyleX 公开命名空间测试和私有属性模块的 isReorderHandle 导出，只服务 StyleX；handle 选项本体归 List 族
- [x] [`a90cd4a11`](https://github.com/meta/astryx/commit/a90cd4a11) perf(build): each StyleX relation names its rule's class, not a bare * (#13619)
  - 不适用：只改上游测试（自动初筛）
- [x] [`9d8b4bbac`](https://github.com/meta/astryx/commit/9d8b4bbac) fix(List): a dropped row rides above the rows it passes until its glide rests (#13782)
  - 不适用：本清单只有 travelling.stylex.ts 的 StyleX 背景变量，只服务 StyleX；放下的行在滑行中压在上方归 List 族
- [x] [`d7c7aa428`](https://github.com/meta/astryx/commit/d7c7aa428) perf(Table): a Table that does not window its rows loads no windowing code (#13791)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`48ebdde89`](https://github.com/meta/astryx/commit/48ebdde89) docs(records): describe the system instead of temporary project status (#13846)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`33a90f80d`](https://github.com/meta/astryx/commit/33a90f80d) fix(VisuallyHidden): declare the ignored xstyle where the lint rule reads it; require-baseprops-passthrough errors in strict (#13881)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`9286b3747`](https://github.com/meta/astryx/commit/9286b3747) docs(architecture): name type-alias props in the passthrough rule's known gap (#13928)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`2b2e4c686`](https://github.com/meta/astryx/commit/2b2e4c686) fix(CodeBlock): code in a nested Theme whose theme sets Core color tokens takes that theme's syntax colors (#13972)
  - 已移植：[#712](https://github.com/astryx-vue/astryx-vue/pull/712)。嵌套主题写了颜色时代码高亮回到 Core 配色由 #712 完成
- [x] [`b3411f865`](https://github.com/meta/astryx/commit/b3411f865) fix(Comments): Mark as resolved and Reopen hand focus to the replacing control in the comment header (#14155)
  - 已移植：[#691](https://github.com/astryx-vue/astryx-vue/pull/691)。Comments 标记已解决与重新打开的焦点交接由 #691 完成，measureCopy 属性只服务 StyleX
- [x] [`7aa6e8a03`](https://github.com/meta/astryx/commit/7aa6e8a03) spec(AST-143): runtime checks need a named reason; diagnostics stay out of production (#14102)
  - 不适用：上游内部规范和架构文档（自动初筛）

## 日期与时间（area:core）

### v0.7.18

- [x] [`22b21da58`](https://github.com/meta/astryx/commit/22b21da58) fix(NumberInput, DateInput, TimeInput, DateTimeInput, DateRangeInput, FileInput, InputGroup): fields grow with larger text instead of cutting their line (#12550)
  - 已移植：[#717](https://github.com/astryx-vue/astryx-vue/pull/717)。DateInput、TimeInput、DateTimeInput、DateRangeInput 的字段高度取 max(控件高度, 一行正文加边框)，放大文字时跟着长高，iOS 粗指针下按 1rem 起算，补 CSS 测试；NumberInput、FileInput、InputGroup 归表单族
- [x] [`867804972`](https://github.com/meta/astryx/commit/867804972) test(Calendar): month buttons keep focus at a bound and do not scale under reduced motion (#12363)
  - 不适用：上游内部规范和架构文档、只改上游测试（自动初筛）
- [x] [`a6a910c5f`](https://github.com/meta/astryx/commit/a6a910c5f) fix(date inputs): clear rejected text on controlled clear (#12096)
  - Vue 版已有：useTypedDateEntry 本来就监听外部值，受控清空时丢掉被拒的文字；在 #717 补了回归测试
- [x] [`35bda7f8f`](https://github.com/meta/astryx/commit/35bda7f8f) fix(core): five components' assembled built-in text follows the locale (#13132)
  - 已移植：[#717](https://github.com/astryx-vue/astryx-vue/pull/717)。DateRangeInput 的范围文字和按钮名走内置文案 dateRangeInput.rangeValue 与 triggerLabel（en.json 加键、upstreamMap 映射、中文用全角冒号），补测试
- [x] [`f896f3ce2`](https://github.com/meta/astryx/commit/f896f3ce2) perf(Timestamp): format the hover card's rows only when it shows (#13115)
  - 已移植：[#717](https://github.com/astryx-vue/astryx-vue/pull/717)。Timestamp 悬停卡片打开后才格式化各行，时区条目在渲染时解析，固定时区的 Intl.DateTimeFormat 按语言和选项缓存，补构造次数测试
- [x] [`7111951a4`](https://github.com/meta/astryx/commit/7111951a4) fix(BottomSheet): a scrim press dismisses only when it starts and ends on the scrim (#11589) (#11611)
  - 不适用：只改上游测试（自动初筛）
- [x] [`cbb4c42a0`](https://github.com/meta/astryx/commit/cbb4c42a0) fix(TimeInput, DateTimeInput): time and date text read in the formatting locale's direction (#13151)
  - Vue 版已有：TimeInput、DateTimeInput 的时间日期文字按格式化语言方向排已由 #704 完成
- [x] [`b29bc4d47`](https://github.com/meta/astryx/commit/b29bc4d47) fix(focus return): a layer that closes while focus moves from inside it to another control leaves focus there (#13555)
  - 不适用：只改上游测试（自动初筛）
- [x] [`68c2907fa`](https://github.com/meta/astryx/commit/68c2907fa) fix(Tooltip): a trigger that appears under a still pointer opens no tooltip (#11831)
  - 不适用：只改上游测试（自动初筛）
- [x] [`2bfebe7bc`](https://github.com/meta/astryx/commit/2bfebe7bc) perf(Tooltip): the layer mounts at the tooltip's first show (#11916)
  - Vue 版已有：日期类字段一侧只改测试；Tooltip 首次显示才挂浮层已由 #696 完成
- [x] [`6f0a2685a`](https://github.com/meta/astryx/commit/6f0a2685a) fix(DateTimeInput): open the time list on the first click when React owns the document root (#11776)
  - 不适用：修的是 React 接管文档根时文档级点击监听吞掉第一次点击；Vue 的 DateTimeInput 在输入框自己的点击里直接打开时间列表
- [x] [`12a513c41`](https://github.com/meta/astryx/commit/12a513c41) fix(Button): a tooltip that a built-in name already contains is not read again (#11967)
  - Vue 版已有：Button 提示与内置名重复不再朗读由 #690 完成；Vue 的 Timestamp 复制按钮没有提示
- [x] [`c56c3fced`](https://github.com/meta/astryx/commit/c56c3fced) fix(DateInput): a formatted date reads in its locale's direction (#13792)
  - 已移植：[#717](https://github.com/astryx-vue/astryx-vue/pull/717)。DateInput 格式化后的日期按语言方向排：字段带 dir（调用方的优先），覆盖文字隔离并跟页面对齐，补测试
- [x] [`5f89e0fbf`](https://github.com/meta/astryx/commit/5f89e0fbf) fix(core): transform transitions land at once under reduced motion, from the setting or a theme (#13512)
  - 已移植：[#717](https://github.com/astryx-vue/astryx-vue/pull/717)。日期一侧：Vue 的 DateInput 触屏字段没有会旋转的箭头，无需改；TreeList 箭头在系统或主题减少动效时直接转到位放在 #717
- [x] [`5b0948efa`](https://github.com/meta/astryx/commit/5b0948efa) perf(DateRangeInput): the popover's Calendar loads on the field's first intent, not with the page (#13808)
  - 已移植：[#717](https://github.com/astryx-vue/astryx-vue/pull/717)。DateRangeInput 的月历改成动态加载，在指针进入、按下、聚焦或点按时预载，加载前记住打开意图、点到外面或 Escape 放弃，加载失败只警告一次且下次重试，补加载和失败测试
- [x] [`60e5e2149`](https://github.com/meta/astryx/commit/60e5e2149) fix(core): disabled SegmentedControl, DateInput and DateTimeInput run no caller handler but focus and blur (#13940)
  - 已移植：[#717](https://github.com/astryx-vue/astryx-vue/pull/717)。禁用的 DateInput 只运行调用方的 focus 和 blur 处理，锁定时不转发 click；DateTimeInput 本来不把调用方处理器转给内部控件；SegmentedControl 归表单族
- [x] [`3088c4a36`](https://github.com/meta/astryx/commit/3088c4a36) fix(TimeInput): a disabled TimeInput runs no caller handler but focus and blur (#14073)
  - 已移植：[#717](https://github.com/astryx-vue/astryx-vue/pull/717)。禁用的 TimeInput 只运行调用方的 focus 和 blur 处理，补测试
- [x] [`5d14a16a7`](https://github.com/meta/astryx/commit/5d14a16a7) feat(charts): rename ChartAxis tickFormat to formatTick and pass it the locale and calendar (#13146)
  - 不适用：日期族只涉及 internal/calendar-system 的头注释，图表 formatTick 改名不在本族
- [x] [`9d34d287b`](https://github.com/meta/astryx/commit/9d34d287b) test(DateTimeInput): settle each pending changeAction after its case (#14100)
  - 不适用：只改上游测试（自动初筛）
- [x] [`5719986b1`](https://github.com/meta/astryx/commit/5719986b1) test(DateRangeInput): the cases without Temporal restore the Temporal the file installed (#14098)
  - 不适用：只改上游测试（自动初筛）
- [x] [`7aa6e8a03`](https://github.com/meta/astryx/commit/7aa6e8a03) spec(AST-143): runtime checks need a named reason; diagnostics stay out of production (#14102)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`3b877dbb2`](https://github.com/meta/astryx/commit/3b877dbb2) fix(theme): text fields and checkbox and radio boxes get an edge at 3:1 (#11658)
  - 不适用：只改上游测试（自动初筛）

## 状态反馈与加载（area:core）

### v0.7.18

- [x] [`35bda7f8f`](https://github.com/meta/astryx/commit/35bda7f8f) fix(core): five components' assembled built-in text follows the locale (#13132)
  - 已移植：[#716](https://github.com/astryx-vue/astryx-vue/pull/716)。目录部分：en.json 加 thumbnail.nameWithAlt、slider.rangeValue、dateRangeInput.*，Thumbnail 拼名改走目录文案（zh 用全角冒号），补测试；Slider、DateRangeInput 两键记 coverage 归 form、datelist，overflowCount 由 #709 带
- [x] [`42644215f`](https://github.com/meta/astryx/commit/42644215f) fix(Stepper): the compact summary description carries the step-description target (#12228)
  - 已移植：[#722](https://github.com/astryx-vue/astryx-vue/pull/722)。折叠 Stepper 摘要里的标签和说明补上 data-progress、data-status，主题对 step-label、step-description 的规则也生效，补测试
- [x] [`229af21f8`](https://github.com/meta/astryx/commit/229af21f8) [Component Audit] ProgressBar: the bar slides with its label in mixed-direction pages and a theme-added variant keeps its fill (#13307)
  - 已移植：[#722](https://github.com/astryx-vue/astryx-vue/pull/722)。ProgressBar 不确定动画按 :dir(rtl) 镜像，主题新增变体先用强调色填充，中英文档补 variant 与读屏说明，补 CSS 测试
- [x] [`fff84c9de`](https://github.com/meta/astryx/commit/fff84c9de) [Component Audit] RadioIndicator: tests now catch a wrong size, color, motion or forced-colors dot (#13338)
  - 不适用：只改上游测试（自动初筛）
- [x] [`18aef2bd4`](https://github.com/meta/astryx/commit/18aef2bd4) docs(StatusDot): size playground icon to 6px (#12259)
  - 不适用：只改上游文档站 playground 里 StatusDot 示例图标尺寸，Vue 文档没有这个 playground 示例
- [x] [`2bfebe7bc`](https://github.com/meta/astryx/commit/2bfebe7bc) perf(Tooltip): the layer mounts at the tooltip's first show (#11916)
  - 不适用：只改上游测试（自动初筛）
- [x] [`e10edef00`](https://github.com/meta/astryx/commit/e10edef00) perf(EmptyState): look for a live-region ancestor before the visibility read (#13747)
  - 不适用：上游内部规范和架构文档、只改上游测试（自动初筛）
- [x] [`12a513c41`](https://github.com/meta/astryx/commit/12a513c41) fix(Button): a tooltip that a built-in name already contains is not read again (#11967)
  - 已移植：[#690](https://github.com/astryx-vue/astryx-vue/pull/690)。Banner 关闭按钮提示不再重复挂描述已由 #690 完成
- [x] [`5f89e0fbf`](https://github.com/meta/astryx/commit/5f89e0fbf) fix(core): transform transitions land at once under reduced motion, from the setting or a theme (#13512)
  - 已移植：[#722](https://github.com/astryx-vue/astryx-vue/pull/722)。主题 reducedMotion 标记下 Banner 箭头、ProgressBar 填充与呼吸、Stepper 连接线直接落位，补 CSS 测试
- [x] [`e23098c92`](https://github.com/meta/astryx/commit/e23098c92) fix(Tooltip): a wrapping Tooltip whose text repeats its trigger's name adds no description (#13817)
  - 不适用：只改上游测试（自动初筛）
- [x] [`48ebdde89`](https://github.com/meta/astryx/commit/48ebdde89) docs(records): describe the system instead of temporary project status (#13846)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`56fba22e0`](https://github.com/meta/astryx/commit/56fba22e0) test(a11y-spec): a known failure can be scoped to an engine build, and ProgressBar's value text is checked in its markup on every engine (#13864)
  - 不适用：只改上游测试（自动初筛）
- [x] [`09f5c9bab`](https://github.com/meta/astryx/commit/09f5c9bab) docs(List, StatusDot): readiness cells state gaps instead of build status (#13871)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`e7c234991`](https://github.com/meta/astryx/commit/e7c234991) chore(lint): a11y specs attach their reports, and no-console errors (#13888)
  - 不适用：只改上游测试（自动初筛）
- [x] [`3b877dbb2`](https://github.com/meta/astryx/commit/3b877dbb2) fix(theme): text fields and checkbox and radio boxes get an edge at 3:1 (#11658)
  - 已移植：[#714](https://github.com/astryx-vue/astryx-vue/pull/714)。复选框、单选框和输入框 3:1 控件边框角色由 #714 完成

## 界面文案与图标（area:core）

### v0.7.18

- [x] [`135af1314`](https://github.com/meta/astryx/commit/135af1314) chore: land batch 119 (1 pull requests) (#13149)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`51d94100f`](https://github.com/meta/astryx/commit/51d94100f) chore: land batch 118 (1 pull requests) (#13140)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`ffd00b388`](https://github.com/meta/astryx/commit/ffd00b388) fix(PowerSearch): the popover token reads its value in the provider locale (#13131)
  - 已移植：[#720](https://github.com/astryx-vue/astryx-vue/pull/720)。新增 createListFormatter 供 useListFormatter 与 PowerSearch 共用；标签值多项按语言列表格式连接、相对日期读作选项文字，formatFilterValue 加可选 sheetMessages，补测试
- [x] [`35bda7f8f`](https://github.com/meta/astryx/commit/35bda7f8f) fix(core): five components' assembled built-in text follows the locale (#13132)
  - 已移植：[#716](https://github.com/astryx-vue/astryx-vue/pull/716)。目录部分：en.json 加 thumbnail.nameWithAlt、slider.rangeValue、dateRangeInput.*，Thumbnail 拼名改走目录文案（zh 用全角冒号），补测试；Slider、DateRangeInput 两键记 coverage 归 form、datelist，overflowCount 由 #709 带
- [x] [`6f88f4e39`](https://github.com/meta/astryx/commit/6f88f4e39) docs(rtl-audit-evidence): admit reason-backed verified N/A as the audit already applies it (OQ1) (#10089)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`dbc4d8d1c`](https://github.com/meta/astryx/commit/dbc4d8d1c) fix(Field): label, description and status text, the status tooltip included, keep their written order on right-to-left pages (#11220)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`f3c70498c`](https://github.com/meta/astryx/commit/f3c70498c) fix(i18n): getLocaleDirection reports rtl in engines without Intl.Locale text info (#13174)
  - 已移植：[#720](https://github.com/astryx-vue/astryx-vue/pull/720)。getLocaleDirection 读 getTextInfo 或 textInfo 访问器，引擎都没有时按 maximize 后的文字查 ICU 右到左文字表，取代语言表，补测试和中英文档
- [x] [`ec22ee55c`](https://github.com/meta/astryx/commit/ec22ee55c) chore: land batch 148 (1 pull requests) (#13407)
  - 已移植：[#693](https://github.com/astryx-vue/astryx-vue/pull/693)。Icon、useIcon 文档措辞已由 #693 和 #707 改为内置含义或图标库 SVG 组件，本族无新增
- [x] [`ba042615d`](https://github.com/meta/astryx/commit/ba042615d) fix(Toast): a body that mixes text and a component is announced with the words it shows (#11966)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`ee2afa844`](https://github.com/meta/astryx/commit/ee2afa844) chore: land batch 155 (1 pull requests) (#13475)
  - Vue 版已有：只加搜索关键词和用词替换，Vue Icon 文档已按语义名组织，icon 属性说明已在 #693 改过
- [x] [`7c5f10a0f`](https://github.com/meta/astryx/commit/7c5f10a0f) chore: land batch 157 (1 pull requests) (#13485)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`17fd06b97`](https://github.com/meta/astryx/commit/17fd06b97) fix(MultiSelector): the labels trigger keeps labels in two directions in order (#13244)
  - 已移植：[#704](https://github.com/astryx-vue/astryx-vue/pull/704)。列表格式化与 MultiSelector 标签各自隔离方向已由 #704 完成
- [x] [`424064441`](https://github.com/meta/astryx/commit/424064441) chore: land batch 162 (7 pull requests) (#13503)
  - Vue 版已有：useIcon 文档关键词替换，Vue 对应 useSemanticIcon，说明在 Icon 页且已用语义名；图标集 spec 是 React 专属
- [x] [`a1260d061`](https://github.com/meta/astryx/commit/a1260d061) chore: land batch 167 (1 pull requests) (#13545)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`cbb4c42a0`](https://github.com/meta/astryx/commit/cbb4c42a0) fix(TimeInput, DateTimeInput): time and date text read in the formatting locale's direction (#13151)
  - 已移植：[#704](https://github.com/astryx-vue/astryx-vue/pull/704)。TimeInput、DateTimeInput 文字按格式化语言方向排及双向文档已由 #704 完成
- [x] [`79c2de4af`](https://github.com/meta/astryx/commit/79c2de4af) fix(Button, SegmentedControl, Table, Outline, Chat, TopNav): a cut label in one script takes its direction, so a Hebrew or Arabic label keeps its start on a left-to-right page (#13624)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`c46deaa0f`](https://github.com/meta/astryx/commit/c46deaa0f) feat(Icon, List): a drag icon; the reorder handle is its grip alone, with a 24px target (#11445)
  - 已移植：[#722](https://github.com/astryx-vue/astryx-vue/pull/722)。新增共享图标名 drag（IconName、lucide:grip-vertical 映射、内置六点字形、ICON_GLYPHS），IconRegistry 中可选，中英文档；Vue 主题包和 CLI 模板无图标映射；List 把手用法归 datelist
- [x] [`f9f5f59af`](https://github.com/meta/astryx/commit/f9f5f59af) feat(lab): Tour takes its steps as data and the app names the active step (#13775)
  - 已移植：[#716](https://github.com/astryx-vue/astryx-vue/pull/716)。目录部分：en.json 加 tour.*，lab Tour 关闭、上一步、下一步、完成和进度走新增 tourMessages，补测试；tour.skip 记 coverage（Vue Tour 无跳过按钮）
- [x] [`033e53f3d`](https://github.com/meta/astryx/commit/033e53f3d) fix(Selector, MultiSelector): an empty popup is a named group, not a listbox (#12087)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`45274c7e9`](https://github.com/meta/astryx/commit/45274c7e9) docs(Selector, MultiSelector): the empty group is named as its listbox is, and the announcement hook's example is the empty popup (#13874)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`32e9090de`](https://github.com/meta/astryx/commit/32e9090de) i18n: complete Vietnamese (vi-VN) catalog to full parity (700/700) (#13990)
  - 已移植：[#716](https://github.com/astryx-vue/astryx-vue/pull/716)。vi-VN.json 对齐 v0.7.18（overflowCount 一键随 #709 合入后再补）
- [x] [`12211d52a`](https://github.com/meta/astryx/commit/12211d52a) feat(charts): read empty values as "No data" in the tooltip and data table (#13145)
  - 已移植：[#716](https://github.com/astryx-vue/astryx-vue/pull/716)。图表提示框与隐藏数据表把 null、undefined 读作 No data（无数据），空字符串留空，共用 resolveValueText，补测试和中英文档
- [x] [`61fed4525`](https://github.com/meta/astryx/commit/61fed4525) fix(ListInput): records without an itemName take a translated noun (#13759)
  - 已移植：[#716](https://github.com/astryx-vue/astryx-vue/pull/716)。lab ListInput 不传 itemName 时用目录名词 listInput.defaultItemName（英文 item、中文条目），补测试和文档
- [ ] [`9064cbb97`](https://github.com/meta/astryx/commit/9064cbb97) feat(PowerSearch): an operator opts into value-only matches in the typeahead (#14163)
  - 暂缓：只把 en.json 的 valueOnlyMatch 三键加进目录并记 coverage；PowerSearch 只按值匹配联想本体（valueOnlyMatches、loader、source 改造约 1900 行）Vue 还没有，需单独移植
- [x] [`f0e3016ee`](https://github.com/meta/astryx/commit/f0e3016ee) fix(ListInput): the English empty state adds no plural ending or article to the noun (#13760)
  - 已移植：[#716](https://github.com/astryx-vue/astryx-vue/pull/716)。ListInput 空状态英文改为 No {itemName} added yet 与 Each {itemName} you add appears here.，中文同步改写，补测试
- [x] [`267688b84`](https://github.com/meta/astryx/commit/267688b84) fix(CommentComposer): the agent command menu words its rows through the catalog (#14158)
  - 已移植：[#716](https://github.com/astryx-vue/astryx-vue/pull/716)。lab CommentComposer 斜杠菜单两行走目录文案 agentCommandUsage、agentCommandSummary（中文占位词「提问」），补测试
- [x] [`7aa6e8a03`](https://github.com/meta/astryx/commit/7aa6e8a03) spec(AST-143): runtime checks need a named reason; diagnostics stay out of production (#14102)
  - 不适用：上游内部规范和架构文档（自动初筛）

## 工程质量与同步基础设施（area:sync）

### v0.7.18

- [x] [`04ff3cb44`](https://github.com/meta/astryx/commit/04ff3cb44) test(interaction-harness): a late page freeze fails by name (#13130)
  - 不适用：上游内部工具包（自动初筛）
- [x] [`2bfebe7bc`](https://github.com/meta/astryx/commit/2bfebe7bc) perf(Tooltip): the layer mounts at the tooltip's first show (#11916)
  - 不适用：上游内部工具包（自动初筛）
- [x] [`d63c24970`](https://github.com/meta/astryx/commit/d63c24970) test(BottomSheet): the drag-restyle proof names each oversized restyle's invalidations (#13721)
  - 不适用：上游内部工具包（自动初筛）
- [x] [`cc1e69214`](https://github.com/meta/astryx/commit/cc1e69214) test(interaction-harness): waitForRest waits out its layer's input hold (#13731)
  - 不适用：上游内部工具包（自动初筛）
- [x] [`157be7986`](https://github.com/meta/astryx/commit/157be7986) test(interaction-harness): page tasks in touch proofs clear their windows (#13802)
  - 不适用：上游内部工具包（自动初筛）
- [x] [`6e25f5122`](https://github.com/meta/astryx/commit/6e25f5122) test(interaction-harness): the freeze case reads its box with a check (#13849)
  - 不适用：上游内部工具包（自动初筛）
- [x] [`56fba22e0`](https://github.com/meta/astryx/commit/56fba22e0) test(a11y-spec): a known failure can be scoped to an engine build, and ProgressBar's value text is checked in its markup on every engine (#13864)
  - 不适用：上游内部规范和架构文档、上游内部工具包（自动初筛）
- [x] [`66899e72e`](https://github.com/meta/astryx/commit/66899e72e) test: a failed request in a spec reports its first line and status (#13905)
  - 不适用：上游内部工具包（自动初筛）

## 基础输入框（area:core）

### v0.7.18

- [x] [`22b21da58`](https://github.com/meta/astryx/commit/22b21da58) fix(NumberInput, DateInput, TimeInput, DateTimeInput, DateRangeInput, FileInput, InputGroup): fields grow with larger text instead of cutting their line (#12550)
  - 已移植：[#721](https://github.com/astryx-vue/astryx-vue/pull/721)。NumberInput、InputGroup 行高取尺寸与一行正文加边框的较大者（iOS 触屏按 16px 下限），带步进按钮时不低于按钮列（粗指针不算）；FileInput 输入模式改 min-height 加剩余内边距；日期时间输入框归 datelist
- [x] [`9e40cf11f`](https://github.com/meta/astryx/commit/9e40cf11f) [Component Audit] NumberInput: docs say when the clear button shows and what a focused field shows (#12074)
  - 已移植：[#721](https://github.com/astryx-vue/astryx-vue/pull/721)。NumberInput 中英文档写明聚焦显示带语言小数分隔符的普通数字、清除按钮只在有值且可编辑时显示（行为 Vue 版已有）
- [x] [`4b718430e`](https://github.com/meta/astryx/commit/4b718430e) test(NumberInput): split the rest and themed audits by story (#13100)
  - 不适用：只改上游测试（自动初筛）
- [x] [`53393f4bb`](https://github.com/meta/astryx/commit/53393f4bb) fix(FileInput): the input-mode prompt wraps inside the border, breaking a word that does not fit (#13079)
  - 已移植：[#721](https://github.com/astryx-vue/astryx-vue/pull/721)。FileInput 输入模式的提示在边框内换行、长词词内断开，文件名仍截短一行，补 CSS 测试
- [x] [`35bda7f8f`](https://github.com/meta/astryx/commit/35bda7f8f) fix(core): five components' assembled built-in text follows the locale (#13132)
  - 已移植：[#718](https://github.com/astryx-vue/astryx-vue/pull/718)。Slider 范围文字值走新文案 slider.rangeValue（en.json 加键、upstreamMap 映射、内置中英），补测试；numberParser 的 formatPercent 只服务 ProgressBar，归 i18n 任务
- [x] [`0385dd4d2`](https://github.com/meta/astryx/commit/0385dd4d2) fix(InputClearButton): a 24 px target under a fine pointer, grown away from the text (#12125)
  - 已移植：[#721](https://github.com/astryx-vue/astryx-vue/pull/721)。细指针下清除按钮用 ::after 把目标长到 24px，只往上下和字段末端长并挖空按钮本身，RTL 镜像，补 CSS 测试
- [x] [`dbc4d8d1c`](https://github.com/meta/astryx/commit/dbc4d8d1c) fix(Field): label, description and status text, the status tooltip included, keep their written order on right-to-left pages (#11220)
  - 已移植：[#704](https://github.com/astryx-vue/astryx-vue/pull/704)。Field 标签、描述、状态文字和 InputGroupText 纯文字的方向隔离已由 #704、#691 完成
- [x] [`ec22ee55c`](https://github.com/meta/astryx/commit/ec22ee55c) chore: land batch 148 (1 pull requests) (#13407)
  - 已移植：[#721](https://github.com/astryx-vue/astryx-vue/pull/721)。Switch、NumberInput、TextArea、TextInput 中英文档的“语义图标名”改为“内置含义”；CheckboxInput、Field、FieldLabel 的 Vue 文档没有这句
- [x] [`68c2907fa`](https://github.com/meta/astryx/commit/68c2907fa) fix(Tooltip): a trigger that appears under a still pointer opens no tooltip (#11831)
  - 不适用：只改上游测试（自动初筛）
- [x] [`2bfebe7bc`](https://github.com/meta/astryx/commit/2bfebe7bc) perf(Tooltip): the layer mounts at the tooltip's first show (#11916)
  - Vue 版已有：Slider、Switch、CheckboxInput、InputGroup 的禁用原因是 VisuallyHidden 加传送到 body 的 ButtonTooltip，描述总能解析、不占组内兄弟位；Tooltip 首次显示才挂浮层已由 #696 完成
- [x] [`12a513c41`](https://github.com/meta/astryx/commit/12a513c41) fix(Button): a tooltip that a built-in name already contains is not read again (#11967)
  - 已移植：[#690](https://github.com/astryx-vue/astryx-vue/pull/690)。输入框清除按钮的提示不再挂成描述已由 #690 完成
- [x] [`286b4a1a1`](https://github.com/meta/astryx/commit/286b4a1a1) test(StatusMessage): wait for the mark tooltip without a duplicate description (#13828)
  - 不适用：只改上游测试（自动初筛）
- [x] [`295b67c59`](https://github.com/meta/astryx/commit/295b67c59) test(StatusMessage): the mount wait reads the mark label from its state (#13834)
  - 不适用：只改上游测试（自动初筛）
- [x] [`a228dddd1`](https://github.com/meta/astryx/commit/a228dddd1) docs(families): input-fields no longer lists FR10 prop targets as an open gap (#14056)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`e7c234991`](https://github.com/meta/astryx/commit/e7c234991) chore(lint): a11y specs attach their reports, and no-console errors (#13888)
  - 不适用：只改上游测试（自动初筛）
- [x] [`b05e2e33a`](https://github.com/meta/astryx/commit/b05e2e33a) fix(MultiSelector): the trigger grows with a larger text size instead of holding a fixed height (#13937)
  - 已移植：[#709](https://github.com/astryx-vue/astryx-vue/pull/709)。MultiSelector 触发器随大字号长高（共用输入行盒）已由 #709 完成
- [x] [`7aa6e8a03`](https://github.com/meta/astryx/commit/7aa6e8a03) spec(AST-143): runtime checks need a named reason; diagnostics stay out of production (#14102)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`3b877dbb2`](https://github.com/meta/astryx/commit/3b877dbb2) fix(theme): text fields and checkbox and radio boxes get an edge at 3:1 (#11658)
  - 已移植：[#714](https://github.com/astryx-vue/astryx-vue/pull/714)。字段外壳、InputGroup 前后缀、复选框和单选框改用 --color-border-control 由 #714 完成

## 交互逻辑常用函数（area:core）

### v0.7.18

- [x] [`5ebe00f5b`](https://github.com/meta/astryx/commit/5ebe00f5b) fix(ClickableCard, SelectableCard): a control inside rings itself, not the card too (#8872)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`1ad6b688a`](https://github.com/meta/astryx/commit/1ad6b688a) fix(useHotkeys): alt combos fire on macOS, where Option rewrites the typed character (#12213)
  - 已移植：[#691](https://github.com/astryx-vue/astryx-vue/pull/691)。useHotkeys 带 alt 的组合在 macOS 上按物理键位匹配被 Option 改写的字符，Option 死键不当输入法事件，附测试和 zh/en 文档
- [x] [`0b72d7605`](https://github.com/meta/astryx/commit/0b72d7605) feat(usePopover): tabBehavior lets Tab pass through a popover (#11156)
  - Vue 版已有：Vue 的键盘提示不走 showPopover source，tabBehavior 只服务 usePopover，属 Popover 一族；useFocusTrap 与焦点回归部分在本族其他条目里已对齐
- [x] [`5305e9b25`](https://github.com/meta/astryx/commit/5305e9b25) spec(AST-094, AST-099): real Pixel runs count as Android evidence (DEC-27 amended) (#13104)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`dbc4d8d1c`](https://github.com/meta/astryx/commit/dbc4d8d1c) fix(Field): label, description and status text, the status tooltip included, keep their written order on right-to-left pages (#11220)
  - 已移植：[#691](https://github.com/astryx-vue/astryx-vue/pull/691)。字段状态提示文字用 LRI/PDI 隔离方向（utils/textDirection.ts 加 FieldInfoTip），label 与描述部分不在本族文件里
- [x] [`3d7065c1b`](https://github.com/meta/astryx/commit/3d7065c1b) fix(animatedLayout): a glide from rest starts at the next frame (#13212)
  - 已移植：[#695](https://github.com/astryx-vue/astryx-vue/pull/695)。motion/layout/play.ts 加 holdForFirstFrame 与 startWaiting，从静止开始的滑动从下一帧起步，附上游 firstFrame 测试；edgeHold、AppShell 轨道、Resizable 读起点处跟着改
- [x] [`ba042615d`](https://github.com/meta/astryx/commit/ba042615d) fix(Toast): a body that mixes text and a component is announced with the words it shows (#11966)
  - 不适用：isOncePerOccasion 只服务上游 ToastViewport，Vue 的 Toast 用自己的 aria-live 播报，归 Popover 一族
- [x] [`07cd7cbad`](https://github.com/meta/astryx/commit/07cd7cbad) docs(AST-099): Safari takes touches just above the address bar while the keyboard is up (#11846)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`2cfb4d422`](https://github.com/meta/astryx/commit/2cfb4d422) fix(cli): the official package list is derived when the CLI is packed, so a Lab component needs no CLI edit (#13122)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`318e519a8`](https://github.com/meta/astryx/commit/318e519a8) docs(specs): format AST-094 and AST-099 with the repository's Prettier (#13386)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [ ] [`b8d210461`](https://github.com/meta/astryx/commit/b8d210461) refactor(core): a theme's reducedMotion 'always' reaches the hooks that hold no element; the chat scroll and streaming text read it (#9763)
  - 暂缓：让不持有元素的组合函数读主题 reducedMotion 'always'；Vue 版这个主题选项还不公开（resolveKnobs 恒为 system），标记永远不会被设置，等它公开时一起接
- [ ] [`2d2b019b1`](https://github.com/meta/astryx/commit/2d2b019b1) feat(DropdownMenu): a finger's open grows the menu out of its trigger (#8080)
  - 暂缓：手指打开菜单从触发器长出来需要 rect morph（createRectMorph 与 morphPath），Vue 版没有，归动效与手势引擎任务
- [x] [`183848ebb`](https://github.com/meta/astryx/commit/183848ebb) fix(Token): the remove button paints its own hover and press (#13569)
  - 不适用：只改上游测试（自动初筛）
- [x] [`898c93b7b`](https://github.com/meta/astryx/commit/898c93b7b) fix(menu press): cancel a pick's touchend on the node the touch began on (#11859)
  - 已移植：[#695](https://github.com/astryx-vue/astryx-vue/pull/695)。clickGuard 加 touchTarget，菜单按压记下 touchstart 的目标，挑选后行离开文档也能取消它的 touchend
- [ ] [`3ad8639cc`](https://github.com/meta/astryx/commit/3ad8639cc) refactor(core): the remaining Reduce Motion script readers read a theme's reducedMotion 'always' (#13138)
  - 暂缓：其余脚本读者读主题 reducedMotion 'always'；同 b8d210461，Vue 版这个主题选项还不公开，等它公开时一起接
- [x] [`b29bc4d47`](https://github.com/meta/astryx/commit/b29bc4d47) fix(focus return): a layer that closes while focus moves from inside it to another control leaves focus there (#13555)
  - 已移植：[#691](https://github.com/astryx-vue/astryx-vue/pull/691)。图层关闭时焦点正移向图层外的控件就留在那里（layer/layerFocusReturn.ts 记下 blur 的去向）
- [x] [`c1edfa4d7`](https://github.com/meta/astryx/commit/c1edfa4d7) fix(Popover): a children-mode trigger attaches only when what it reads changes (#13155)
  - 不适用：只关于 React effect 依赖何时重新挂载触发器，Vue 的响应式没有这个时机问题
- [x] [`dd706d072`](https://github.com/meta/astryx/commit/dd706d072) fix(menu press): swallow a Home Screen app's late click after a pick (#12179)
  - 已移植：[#695](https://github.com/astryx-vue/astryx-vue/pull/695)。clickGuard 加 staysArmedAfterTouchEnd，取消 touchend 后只接浏览器自己发的鼠标事件和点击并重新计时，菜单按压启用
- [x] [`b795facd7`](https://github.com/meta/astryx/commit/b795facd7) fix(NavHeadingMenuItem): keep disabled rows focused and inert (#11416)
  - 已移植：[#691](https://github.com/astryx-vue/astryx-vue/pull/691)。NavHeadingMenuItem 禁用行保持可聚焦且不响应，链接与按钮切换时焦点跟到新行
- [x] [`823baf305`](https://github.com/meta/astryx/commit/823baf305) fix(DropdownMenu, ContextMenu): a tap on a sheet row's icon, end content or padding runs the row (#11827)
  - Vue 版已有：Vue 的底部面板菜单不跑按压模型（DropdownMenu 的 useMenuPress 在 sheet 下停用，ContextMenu 的 sheet 内容没有 menuProps），行用原生点击
- [x] [`2bfebe7bc`](https://github.com/meta/astryx/commit/2bfebe7bc) perf(Tooltip): the layer mounts at the tooltip's first show (#11916)
  - Vue 版已有：FieldInfoTip 的 ButtonTooltip 挂载即渲染，aria-describedby 始终能解析；Tooltip 性能部分归按钮与 Popover 一族
- [x] [`e10edef00`](https://github.com/meta/astryx/commit/e10edef00) perf(EmptyState): look for a live-region ancestor before the visibility read (#13747)
  - 已移植：[#691](https://github.com/astryx-vue/astryx-vue/pull/691)。EmptyState 先查实时区域祖先，再读可见性
- [ ] [`db19fddef`](https://github.com/meta/astryx/commit/db19fddef) feat(List): createReorderable's handle option places the reorder handle and sets how it reveals (#11575)
  - 暂缓：createReorderable 的 handle 选项要和 List、ListInput、TransferList 的把手位置与悬停显现样式一起做，是组件侧的大功能，超出组合函数范围，归 List 组件同步
- [x] [`749abef57`](https://github.com/meta/astryx/commit/749abef57) fix(DropdownMenu): a checkbox or switch in a sheet row's end content keeps its own press (#13692)
  - Vue 版已有：同 823baf305，Vue 底部面板菜单的行不经过按压模型，行尾的复选框和开关本来就保留自己的按压
- [x] [`6b4ecb50a`](https://github.com/meta/astryx/commit/6b4ecb50a) perf(core): the scroll hooks, TabList and SegmentedControl read no layout as they mount (#13387)
  - 已移植：[#695](https://github.com/astryx-vue/astryx-vue/pull/695)。useScrollOverflow 与 useScrollableArea 挂载时不读布局，等尺寸观察器的第一次通知再量；TabList 与 SegmentedControl 部分不在本族文件里
- [x] [`0dda0820f`](https://github.com/meta/astryx/commit/0dda0820f) perf(ToggleButton): a standalone toggle reads its group without loading the group's press tracking (#12150)
  - 已移植：[#695](https://github.com/astryx-vue/astryx-vue/pull/695)。组跟踪标记搬到无依赖的 composables/internal/pressGroupItem.ts，Button 与 ToggleButton 改从这里导入
- [x] [`f9f5f59af`](https://github.com/meta/astryx/commit/f9f5f59af) feat(lab): Tour takes its steps as data and the app names the active step (#13775)
  - 已移植：[#691](https://github.com/astryx-vue/astryx-vue/pull/691)。部分移植：useFocusTrap 的 wrapFocus 把 activeElement 变化算作成功；按 popover source 排序的部分不适用，Vue 图层不走 showPopover source
- [x] [`9642f4f03`](https://github.com/meta/astryx/commit/9642f4f03) perf(core): a scrollable area measures once as it mounts (#13779)
  - 已移植：[#695](https://github.com/astryx-vue/astryx-vue/pull/695)。随 6b4ecb50a 一起，同一轮尺寸通知只排一次测量，滚动区域挂载时只量一次
- [x] [`ad09f0e61`](https://github.com/meta/astryx/commit/ad09f0e61) fix(List): under Reduce Motion a drop's cross-fade is timed from the release (#13789)
  - 已移植：[#695](https://github.com/astryx-vue/astryx-vue/pull/695)。减少动态效果时 List 拖放的淡变从松手时刻算起，提交晚过淡变一半直接落到位；motion/reducedMotion.ts 加内部的 reducesMotion
- [ ] [`5f89e0fbf`](https://github.com/meta/astryx/commit/5f89e0fbf) fix(core): transform transitions land at once under reduced motion, from the setting or a theme (#13512)
  - 暂缓：设置一侧的 0s 过渡 Vue 已有；主题 'always' 一侧要等 reducedMotion 'always' 成为公开主题选项，再改约 30 个组件样式
- [x] [`afa53dafa`](https://github.com/meta/astryx/commit/afa53dafa) fix(TableSelectionToolbar): the selected count is announced as it changes (#13811)
  - 不适用：只改上游测试（自动初筛）
- [x] [`312a4199c`](https://github.com/meta/astryx/commit/312a4199c) fix(focusReturn): a returning focus shows a Tab-stop opener the page scrolled out of view (FR9) (#13826)
  - 已移植：[#691](https://github.com/astryx-vue/astryx-vue/pull/691)。焦点回到被滚出视野的 Tab 停靠点触发器时把它滚进视野（composables/internal/focusReveal.ts）
- [x] [`8345a0a4f`](https://github.com/meta/astryx/commit/8345a0a4f) fix(useFocusTrap): a modal focus region's Tab cycle skips elements with a negative tabindex (#12265)
  - 已移植：[#691](https://github.com/astryx-vue/astryx-vue/pull/691)。useFocusTrap 的 Tab 循环跳过负 tabindex 的元素
- [x] [`3ce6c7079`](https://github.com/meta/astryx/commit/3ce6c7079) fix(focusReturn): a returning focus shows a contenteditable or media Tab stop too, through the shared isTabStop (#13838)
  - 已移植：[#691](https://github.com/astryx-vue/astryx-vue/pull/691)。layer/focus.ts 新增共享的 isTabStop，可聚焦选择器加上带 controls 的 audio 与 video，焦点回归同样显示它们
- [x] [`48ebdde89`](https://github.com/meta/astryx/commit/48ebdde89) docs(records): describe the system instead of temporary project status (#13846)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`378ca30ff`](https://github.com/meta/astryx/commit/378ca30ff) fix(core): a scroll area that scrolls from its first frame is a tab stop from that frame (#13856)
  - 已移植：[#695](https://github.com/astryx-vue/astryx-vue/pull/695)。stickyContainment 为 always 的滚动区域仍在挂载时量，第一帧就是 Tab 停靠点
- [x] [`45274c7e9`](https://github.com/meta/astryx/commit/45274c7e9) docs(Selector, MultiSelector): the empty group is named as its listbox is, and the announcement hook's example is the empty popup (#13874)
  - 不适用：只改上游内部注释与规格文字
- [x] [`7467725bb`](https://github.com/meta/astryx/commit/7467725bb) fix(useKeyboardHint): keep the visual hint out of the accessibility tree (#13962)
  - Vue 版已有：Vue 键盘提示的根元素已是 aria-hidden，不是 popover，不进无障碍树
- [x] [`a42e5850d`](https://github.com/meta/astryx/commit/a42e5850d) fix(useKeyboardHint): dismiss the open hint when disabled (#13960)
  - 已移植：[#691](https://github.com/astryx-vue/astryx-vue/pull/691)。useKeyboardHint 的 isEnabled 支持 ref 与 getter，显示中变成禁用就收起提示
- [x] [`33c00b81f`](https://github.com/meta/astryx/commit/33c00b81f) docs(core): split the first sentence of the defaultPrefersReducedMotion comment in two (#14024)
  - 不适用：只拆分上游一条注释的句子
- [x] [`054356a03`](https://github.com/meta/astryx/commit/054356a03) fix(storybook): follow the toolbar direction in the keyboard hint example (#13957)
  - 不适用：只改上游测试（自动初筛）
- [x] [`3656d7973`](https://github.com/meta/astryx/commit/3656d7973) fix(useKeyboardHint): keep the closing hint beside its anchor (#13959)
  - 已移植：[#691](https://github.com/astryx-vue/astryx-vue/pull/691)。键盘提示收起时留在锚点旁淡出，150ms，减少动态效果时 0s
- [x] [`7b13906ed`](https://github.com/meta/astryx/commit/7b13906ed) fix(core): a fired touch long press cancels its lift and arms the click guard, so in Chromium a link under the finger does not open (#14092)
  - 已移植：[#695](https://github.com/astryx-vue/astryx-vue/pull/695)。useLongPress 触发后取消那根手指的 touchend 并布下点击守卫，clickGuard 导出 endsTouch
- [x] [`8d0a87e07`](https://github.com/meta/astryx/commit/8d0a87e07) test(usePager, EmojiPicker, DropdownMenu): cases hold when an earlier case leaves state behind (#14129)
  - 不适用：只改上游测试（自动初筛）
- [x] [`8d89502a3`](https://github.com/meta/astryx/commit/8d89502a3) test(gestures): restore every GestureHost spy after its case (#14134)
  - 不适用：只改上游测试（自动初筛）
- [x] [`716a6c59d`](https://github.com/meta/astryx/commit/716a6c59d) docs(useAnimatedLayout): say which content around a size change glides (#14110)
  - 已移植：[#695](https://github.com/astryx-vue/astryx-vue/pull/695)。useAnimatedLayout 的 zh 与 en 文档和注释说明变化组件前后的内容都会滑动，绝对定位等祖先里只动后面的内容
- [x] [`b2914afe1`](https://github.com/meta/astryx/commit/b2914afe1) fix(core): a click on a form control's label in a card or a list row without a parent role belongs to that control (#14137)
  - 已移植：[#691](https://github.com/astryx-vue/astryx-vue/pull/691)。可点击容器与列表行里点控件的 label 归控件，不触发行或卡片的动作；Token 部分归按钮一族
- [x] [`4d07b8af3`](https://github.com/meta/astryx/commit/4d07b8af3) spec(BottomSheet): an owner holds a sheet at its peek with isClosePending (#14171)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`4b33c7d87`](https://github.com/meta/astryx/commit/4b33c7d87) fix(SideNavHeading, TopNavHeading): SideNavHeading's first hover-open waits the delay, and both open panels' headings confirm or close (#14133)
  - 已移植：[#691](https://github.com/astryx-vue/astryx-vue/pull/691)。SideNavHeading 首次悬停打开等延时，打开的面板里点标题是确认或关闭
- [x] [`b3411f865`](https://github.com/meta/astryx/commit/b3411f865) fix(Comments): Mark as resolved and Reopen hand focus to the replacing control in the comment header (#14155)
  - 已移植：[#691](https://github.com/astryx-vue/astryx-vue/pull/691)。Comments 的标记已解决与重新打开切换时把焦点交给替换上来的按钮
- [x] [`2246f59a0`](https://github.com/meta/astryx/commit/2246f59a0) fix(MultiSelector): after keyboard input, the active option draws the focus ring (#12258)
  - Vue 版已有：MultiSelector 已用 notePointerMove 与 data-keyboard-highlight 区分指针和键盘，Vue 的 Selector 悬停不移动高亮
- [x] [`704a41bc6`](https://github.com/meta/astryx/commit/704a41bc6) spec: another merge never voids an owner pass (#14230)
  - 不适用：上游内部规范和架构文档（自动初筛）

## 实验包：图表与编辑器（area:lab）

### v0.7.18

- [x] [`e2f429b5a`](https://github.com/meta/astryx/commit/e2f429b5a) fix(DiffViewer): line-number buttons take presses across 24px of width (#10190)
  - 已移植：[#726](https://github.com/astryx-vue/astryx-vue/pull/726)。行号按钮用 ::before 把点按范围撑到 24px 宽
- [x] [`920f895ae`](https://github.com/meta/astryx/commit/920f895ae) fix(DiffViewer): changed lines keep their marker under forced colors (#12668)
  - 已移植：[#726](https://github.com/astryx-vue/astryx-vue/pull/726)。强制颜色下改动行用 CanvasText 的行首边框做标记，删除行用虚线
- [x] [`8140ba274`](https://github.com/meta/astryx/commit/8140ba274) fix(DiffViewer): the header chevron rotates on its Icon, inside one mirroring box (#12669)
  - 已移植：[#726](https://github.com/astryx-vue/astryx-vue/pull/726)。头部折叠箭头的镜像放在外层盒子上，旋转放在 Icon 上
- [x] [`0c9df81ed`](https://github.com/meta/astryx/commit/0c9df81ed) feat(DiffViewer): one collapsible prop configures the file disclosure, as on Banner (#13699)
  - 已移植：[#726](https://github.com/astryx-vue/astryx-vue/pull/726)。DiffViewer 的文件折叠改为 collapsible、defaultIsOpen、v-model:isOpen 与 openChange，和 Banner 一致
- [x] [`c42653093`](https://github.com/meta/astryx/commit/c42653093) feat(charts): add a trendLine utility mark (#14196)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`36545df89`](https://github.com/meta/astryx/commit/36545df89) feat(charts): shade an x range with referenceLine x and x2 (#14227)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`8c76540fd`](https://github.com/meta/astryx/commit/8c76540fd) feat(charts): a band can take the color of the line it belongs to (#14151)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`1b5e64fed`](https://github.com/meta/astryx/commit/1b5e64fed) feat(charts): an error bar can draw on the bar it belongs to (#14152)
  - 不适用：上游内部规范和架构文档（自动初筛）

## 实验包：对话类组件（area:lab）

### v0.7.18

- [x] [`68c2907fa`](https://github.com/meta/astryx/commit/68c2907fa) fix(Tooltip): a trigger that appears under a still pointer opens no tooltip (#11831)
  - 不适用：只改上游测试（自动初筛）
- [x] [`f65e36259`](https://github.com/meta/astryx/commit/f65e36259) fix(OverflowList): each child is one item, whatever DOM it renders, so rows with tooltips collapse (#14106)
  - Vue 版已有：Vue 的 CommentActions 不用 OverflowList，OverflowList 的测量副本本来就一个子项算一项
- [x] [`e7c234991`](https://github.com/meta/astryx/commit/e7c234991) chore(lint): a11y specs attach their reports, and no-console errors (#13888)
  - 不适用：只改上游测试（自动初筛）
- [x] [`8d0a87e07`](https://github.com/meta/astryx/commit/8d0a87e07) test(usePager, EmojiPicker, DropdownMenu): cases hold when an earlier case leaves state behind (#14129)
  - 不适用：只改上游测试（自动初筛）
- [x] [`4732d0bfb`](https://github.com/meta/astryx/commit/4732d0bfb) fix(CommentComposer): the caller's onClick runs, and a click bubbles outside a thread (#14157)
  - 已移植：[#726](https://github.com/astryx-vue/astryx-vue/pull/726)。CommentComposer 只在评论上下文里拦截点击冒泡，线程外的点击照常冒泡
- [x] [`95db19f0d`](https://github.com/meta/astryx/commit/95db19f0d) fix(Comments): a selected or highlighted thread shows its focus ring (#14156)
  - 已移植：[#726](https://github.com/astryx-vue/astryx-vue/pull/726)。选中或高亮的线程显示焦点环：焦点环规则排在强制颜色描边之后，控件卸载时清掉聚焦状态
- [x] [`b3411f865`](https://github.com/meta/astryx/commit/b3411f865) fix(Comments): Mark as resolved and Reopen hand focus to the replacing control in the comment header (#14155)
  - 已移植：[#691](https://github.com/astryx-vue/astryx-vue/pull/691)。沿用交互逻辑族结论：标记已解决与重新打开把焦点交给替换上来的控件
- [x] [`267688b84`](https://github.com/meta/astryx/commit/267688b84) fix(CommentComposer): the agent command menu words its rows through the catalog (#14158)
  - 已移植：[#716](https://github.com/astryx-vue/astryx-vue/pull/716)。沿用界面文案与图标族结论：斜杠菜单两行走目录文案
- [x] [`e543a0f60`](https://github.com/meta/astryx/commit/e543a0f60) refactor(CommentPin): uncontrolled selection, Comments' person type, and ElementSize; the host hides resolved pins, and isDimmed is removed (#13702)
  - 已移植：[#726](https://github.com/astryx-vue/astryx-vue/pull/726)。CommentPin 非受控选中（defaultIsSelected、v-model:isSelected、selectedChange），参与者用 CommentUser（src），size 用 ElementSize，去掉 isDimmed 和 isResolved

## 实验包：展示类组件（area:lab）

### v0.7.18

- [x] [`aa31a9eaa`](https://github.com/meta/astryx/commit/aa31a9eaa) perf(MediaPlayer): a marker's popover loads on demand (#12989)
  - 已移植：[#705](https://github.com/astryx-vue/astryx-vue/pull/705)。沿用常用工具函数族结论：标记弹层用 defineAsyncComponent 按需加载
- [x] [`6f1e780e3`](https://github.com/meta/astryx/commit/6f1e780e3) fix(MediaPlayer): before playback, a marker popover the bar opened keeps the bar drawn (#13160)
  - 已移植：[#726](https://github.com/astryx-vue/astryx-vue/pull/726)。播放前由控制条打开的标记弹层或倍速菜单让控制条保持显示（holdLayer 与 isLayerOpen）
- [x] [`47d48fd68`](https://github.com/meta/astryx/commit/47d48fd68) fix(NavigationStack): a platform-animated history back or forward plays no second animation (#12004)
  - 已移植：[#726](https://github.com/astryx-vue/astryx-vue/pull/726)。浏览器自己做了过渡动画的前进后退（popstate 加 hasUAVisualTransition）直接落定，不再播第二遍动画
- [x] [`66b3b4fa7`](https://github.com/meta/astryx/commit/66b3b4fa7) test(VideoPlayer): three cases no longer race the control bar's auto-hide (#13250)
  - 不适用：只改上游测试（自动初筛）
- [x] [`68c2907fa`](https://github.com/meta/astryx/commit/68c2907fa) fix(Tooltip): a trigger that appears under a still pointer opens no tooltip (#11831)
  - 已移植：[#726](https://github.com/astryx-vue/astryx-vue/pull/726)。LineClamp 的截断提示等第一次 pointermove 才开始计时，按下鼠标结束这次悬停；Text、Heading 与 Tooltip 部分见 #693 与 #696
- [x] [`6b4ecb50a`](https://github.com/meta/astryx/commit/6b4ecb50a) perf(core): the scroll hooks, TabList and SegmentedControl read no layout as they mount (#13387)
  - Vue 版已有：Vue 的 TimeGridView 在 onMounted 里直接读 scrollHeight 定位，不等滚动状态，挂载时没有多余的布局读取；core 部分见 #693、#695、#700、#718
- [x] [`378ca30ff`](https://github.com/meta/astryx/commit/378ca30ff) fix(core): a scroll area that scrolls from its first frame is a tab stop from that frame (#13856)
  - 不适用：上游内部规范和架构文档、只改上游测试（自动初筛）
- [x] [`56fba22e0`](https://github.com/meta/astryx/commit/56fba22e0) test(a11y-spec): a known failure can be scoped to an engine build, and ProgressBar's value text is checked in its markup on every engine (#13864)
  - 不适用：只改上游测试（自动初筛）
- [x] [`e7c234991`](https://github.com/meta/astryx/commit/e7c234991) chore(lint): a11y specs attach their reports, and no-console errors (#13888)
  - 不适用：只改上游测试（自动初筛）

## 实验包：使用文档（area:lab）

### v0.7.18

- [x] [`0744c42c5`](https://github.com/meta/astryx/commit/0744c42c5) docs(SelectableCardGroup): a plan-picker showcase, a shipping-speed example, and the item's example (#12673)
  - 已移植：[#731](https://github.com/astryx-vue/astryx-vue/pull/731)。首个示例换成套餐选择，新增配送速度示例，文档补带说明的卡片一节
- [x] [`f9f5f59af`](https://github.com/meta/astryx/commit/f9f5f59af) feat(lab): Tour takes its steps as data and the app names the active step (#13775)
  - 已移植：[#732](https://github.com/astryx-vue/astryx-vue/pull/732)。Tour 以 steps 数组接收步骤，当前步骤用 v-model:activeId，end 带原因，missingAnchorBehavior 与 missingAnchor，去掉 TourStep 和 useTour；目录文案部分见 #716，焦点循环见 #691
- [ ] [`5edeaa854`](https://github.com/meta/astryx/commit/5edeaa854) feat(lab): virtualize both axes in Table Infinity (#13822)
  - 暂缓：与数据表格族结论一致：两轴虚拟化要 Vue Table 接受外部给的两轴窗口并自绘滚动条，还没有入口，单独做
- [ ] [`3832cdc5e`](https://github.com/meta/astryx/commit/3832cdc5e) test(lab): showcase two-axis Table Infinity scrolling (#13823)
  - 暂缓：两轴 Table Infinity 的展示示例，依赖 5edeaa854，一起暂缓
- [x] [`892a2d734`](https://github.com/meta/astryx/commit/892a2d734) feat(lab): load the children of a tree row when it expands (#14003)
  - 已移植：[#692](https://github.com/astryx-vue/astryx-vue/pull/692)。沿用数据表格族结论：useTableTreeDataSource 展开时加载子行
- [x] [`bdabdd7c8`](https://github.com/meta/astryx/commit/bdabdd7c8) feat(lab): load a Table row's detail content when it opens (#14002)
  - 已移植：[#692](https://github.com/astryx-vue/astryx-vue/pull/692)。沿用数据表格族结论：useTableRowExpansionDataSource 面板打开时加载内容
- [x] [`2999b1585`](https://github.com/meta/astryx/commit/2999b1585) feat(lab): page a Table through numbered server pages (#14000)
  - 已移植：[#692](https://github.com/astryx-vue/astryx-vue/pull/692)。沿用数据表格族结论：useTableServerPagination 编号分页
- [x] [`e543a0f60`](https://github.com/meta/astryx/commit/e543a0f60) refactor(CommentPin): uncontrolled selection, Comments' person type, and ElementSize; the host hides resolved pins, and isDimmed is removed (#13702)
  - 已移植：[#726](https://github.com/astryx-vue/astryx-vue/pull/726)。CommentPin 非受控选中（defaultIsSelected、v-model:isSelected、selectedChange），参与者用 CommentUser（src），size 用 ElementSize，去掉 isDimmed 和 isResolved

## 实验包：输入类组件（area:lab）

### v0.7.18

- [x] [`f3d7d9716`](https://github.com/meta/astryx/commit/f3d7d9716) spec(AST-103): opt-in shift feedback for reordering (FR9) (#8817)
  - 不适用：只改上游 docs/design 与 docs/specs 里重排的设计稿和规格（可选的位移反馈 FR9），Vue 仓库没有这些规格文档，无代码改动
- [x] [`31186b607`](https://github.com/meta/astryx/commit/31186b607) refactor(SelectableCardGroup): type picks one choice or several, as in Core's groups (#12672)
  - 已移植：[#731](https://github.com/astryx-vue/astryx-vue/pull/731)。SelectableCardGroup 的 selectionMode 改名 type，类型改名 SelectableCardGroupType，data-selection-mode 改为 data-type
- [x] [`0744c42c5`](https://github.com/meta/astryx/commit/0744c42c5) docs(SelectableCardGroup): a plan-picker showcase, a shipping-speed example, and the item's example (#12673)
  - 已移植：[#731](https://github.com/astryx-vue/astryx-vue/pull/731)。首个示例换成套餐选择，新增配送速度示例，文档补带说明的卡片一节
- [x] [`2bfebe7bc`](https://github.com/meta/astryx/commit/2bfebe7bc) perf(Tooltip): the layer mounts at the tooltip's first show (#11916)
  - 不适用：只改上游测试（自动初筛）
- [x] [`c46deaa0f`](https://github.com/meta/astryx/commit/c46deaa0f) feat(Icon, List): a drag icon; the reorder handle is its grip alone, with a 24px target (#11445)
  - 已移植：[#723](https://github.com/astryx-vue/astryx-vue/pull/723)。lab 一侧的 ListInput 与 TransferList 手柄按新握把算宽和留位，随 #723 一起移植（core 手柄与 drag 图标见 #723 和 #722）
- [x] [`db19fddef`](https://github.com/meta/astryx/commit/db19fddef) feat(List): createReorderable's handle option places the reorder handle and sets how it reveals (#11575)
  - 已移植：[#723](https://github.com/astryx-vue/astryx-vue/pull/723)。lab 一侧的 ListInput 行首手柄与默认 adaptive、TransferList 行首和悬停显示手柄，随 #723 一起移植
- [ ] [`9fc6ce7bf`](https://github.com/meta/astryx/commit/9fc6ce7bf) fix(ListInput): a start reorder handle's finger target is at least an end handle's (#13757)
  - 暂缓：粗指针下行首手柄在轨道里居中，建在 #723 的手柄热区和行首轨道样式上，#723 还没合入 main，合入后在 list-input.css 上补
- [x] [`b9c247fd4`](https://github.com/meta/astryx/commit/b9c247fd4) spec(AST-103): DEC-8 names the owner decision behind the reorder grip (#13750)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`ac3e9a57b`](https://github.com/meta/astryx/commit/ac3e9a57b) test(ListInput): the first-record mouse-drop case holds the animation clock across the release (#13778)
  - 不适用：只改上游测试（自动初筛）
- [x] [`69d8ad2f7`](https://github.com/meta/astryx/commit/69d8ad2f7) test(ListInput): the finger-target cases run for both reveal behaviours (#13841)
  - 不适用：只改上游 Chromium 浏览器用例（两种显示方式都跑手指热区）和一段注释措辞，没有行为改动
- [x] [`a01fd681f`](https://github.com/meta/astryx/commit/a01fd681f) test(ListInput): the clipping-host case stops when the field root has no box to clip; the start-handle comment is active (#13878)
  - 不适用：只改上游 Chromium 浏览器用例（裁剪宿主没有盒子时停下）和一段注释措辞，没有行为改动
- [x] [`8794d226c`](https://github.com/meta/astryx/commit/8794d226c) fix(ListInput): a change announces and moves focus only once the owner applies it (#13758)
  - 已移植：[#731](https://github.com/astryx-vue/astryx-vue/pull/731)。ListInput 增删挂起到 modelValue 真的出现或消失对应 key 才播报和移焦，用户挪走焦点时不抢，移除后落到邻居再退到 Add
- [x] [`a2d5ef424`](https://github.com/meta/astryx/commit/a2d5ef424) fix(TransferListSelector): a pending change keeps the list from announcing transfers it drops (#13766)
  - 已移植：[#731](https://github.com/astryx-vue/astryx-vue/pull/731)。TransferListSelector 提交中用不导出的 InjectionKey 告诉 TransferList，增删、全部添加、清空可聚焦但带 aria-disabled 和 aria-busy，不改值不播报
- [x] [`cc800fde2`](https://github.com/meta/astryx/commit/cc800fde2) docs(spec): AST-103 says what is absent, not what is not built (#14089)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`61fed4525`](https://github.com/meta/astryx/commit/61fed4525) fix(ListInput): records without an itemName take a translated noun (#13759)
  - 已移植：[#716](https://github.com/astryx-vue/astryx-vue/pull/716)。沿用界面文案与图标族结论：ListInput 不传 itemName 时用目录里的名词
- [x] [`c0629a97d`](https://github.com/meta/astryx/commit/c0629a97d) fix(TransferList): the panels' layout wrapper is no theme target (#13767)
  - 已移植：[#731](https://github.com/astryx-vue/astryx-vue/pull/731)。两栏布局层 astryx-transfer-list-collection 改为根块元素类 astryx-transfer-list__panels，不再是主题目标
- [x] [`f0e3016ee`](https://github.com/meta/astryx/commit/f0e3016ee) fix(ListInput): the English empty state adds no plural ending or article to the noun (#13760)
  - 已移植：[#716](https://github.com/astryx-vue/astryx-vue/pull/716)。沿用界面文案与图标族结论：ListInput 英文空状态不给名词加复数和冠词
- [x] [`0d0c1734c`](https://github.com/meta/astryx/commit/0d0c1734c) feat(TransferList): emptySearchText replaces noResultsText and takes an element (#13768)
  - 已移植：[#731](https://github.com/astryx-vue/astryx-vue/pull/731)。noResultsText 改名 emptySearchText，要放元素用 #emptySearch 插槽，TransferListSelector 一并转发
- [x] [`1dc2dd062`](https://github.com/meta/astryx/commit/1dc2dd062) fix(ListInput): base props reach the group, and styling only named parts (#13761)
  - 已移植：[#731](https://github.com/astryx-vue/astryx-vue/pull/731)。ListInput 的 class 和 style 落到字段外框，其余 attrs（含 id 和 aria 引用）落到分组元素并与组件自己的引用合并

## 实验包：浮层与引导（area:lab）

### v0.7.18

- [x] [`f9f5f59af`](https://github.com/meta/astryx/commit/f9f5f59af) feat(lab): Tour takes its steps as data and the app names the active step (#13775)
  - 已移植：[#732](https://github.com/astryx-vue/astryx-vue/pull/732)。Tour 以 steps 数组接收步骤，当前步骤用 v-model:activeId，end 带原因，missingAnchorBehavior 与 missingAnchor，去掉 TourStep 和 useTour；目录文案部分见 #716，焦点循环见 #691

## 浮层图层运行时（area:core）

### v0.7.18

- [x] [`d7e2f1e5a`](https://github.com/meta/astryx/commit/d7e2f1e5a) docs(layer-runtime): a closed dialog that renders, for presses and focus (#11894)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`0b72d7605`](https://github.com/meta/astryx/commit/0b72d7605) feat(usePopover): tabBehavior lets Tab pass through a popover (#11156)
  - Vue 版已有：tabBehavior 用到的图层部分（页面顺序浮层的外部按压关闭等）已随 #694 做完；剩下依赖 popover invoker 的小块见 Popover 族结论
- [x] [`084319f8d`](https://github.com/meta/astryx/commit/084319f8d) [Component Audit] Overlay: keyboard users reach actions in hover and focus overlays (#12628)
  - 已移植：[#719](https://github.com/astryx-vue/astryx-vue/pull/719)。悬停和焦点遮罩改用透明度加 clip-path 隐藏，内容留在 Tab 顺序、藏着不接点击，收起时裁剪等淡出、悬停出现晚一帧抬起；中英文档补键盘路径和触屏说明，补 CSS 测试
- [x] [`6dfc0b6b9`](https://github.com/meta/astryx/commit/6dfc0b6b9) docs(layer-runtime): record that a StyleX build reading Core's built layer viewport inset gets undefined variables (#12314)
  - 不适用：上游内部规范和架构文档、只改上游测试（自动初筛）
- [x] [`3560b58cb`](https://github.com/meta/astryx/commit/3560b58cb) fix(Layer): hold a press that landed during an input hold but arrives late (#13436)
  - 已移植：[#719](https://github.com/astryx-vue/astryx-vue/pull/719)。按压暂挡按事件时间戳判断，暂挡期间记帧，长任务里放开后 500ms 内到达、落在暂挡期间的按压照样挡到结束，补测试
- [x] [`def4e62e9`](https://github.com/meta/astryx/commit/def4e62e9) test(rtl): LayerProvider gets a verified-N/A RTL coverage reason (#9287)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`3b1719aa1`](https://github.com/meta/astryx/commit/3b1719aa1) fix(Layer): hold a press that reaches the page just after an input hold ends (#13526)
  - 已移植：[#719](https://github.com/astryx-vue/astryx-vue/pull/719)。按时的放开之后也等两个帧间隔；pointerdown 和 touchstart 只判一次，后到的起点跟随第一个的判决，补测试
- [x] [`7111951a4`](https://github.com/meta/astryx/commit/7111951a4) fix(BottomSheet): a scrim press dismisses only when it starts and ends on the scrim (#11589) (#11611)
  - 不适用：只改上游测试（自动初筛）
- [ ] [`2d2b019b1`](https://github.com/meta/astryx/commit/2d2b019b1) feat(DropdownMenu): a finger's open grows the menu out of its trigger (#8080)
  - 暂缓：图层一侧只改 settledBox 注释；菜单手指打开时从触发器长出缺 rect morph，归动效与手势引擎任务
- [x] [`44ac32b64`](https://github.com/meta/astryx/commit/44ac32b64) docs(Layer, Popover): no top layer without the Popover API (#13714)
  - 不适用：Vue 的浮层不用 Popover API，没有那段退化说明
- [x] [`2bfebe7bc`](https://github.com/meta/astryx/commit/2bfebe7bc) perf(Tooltip): the layer mounts at the tooltip's first show (#11916)
  - Vue 版已有：#696 已移植：Tooltip、InfoTip 气泡首次显示才挂浮层
- [x] [`932072f28`](https://github.com/meta/astryx/commit/932072f28) fix(Popover): a press does not shrink a control that an open popover points at (#13712)
  - 不适用：只改上游测试（自动初筛）
- [x] [`c5176c1c4`](https://github.com/meta/astryx/commit/c5176c1c4) perf(core): load the Selector bottom-sheet frame on demand (#12018) (#12075)
  - Vue 版已有：noteOutsideDismissal 只在真的关掉一层时记，未加载的按需浮层不在关闭栈里；底部弹层按需加载见 #705
- [x] [`ed385c901`](https://github.com/meta/astryx/commit/ed385c901) fix(Layer, DropdownMenu): a portalled layer carries its copied direction on dir, so sub-menu chevrons follow it (#13720)
  - Vue 版已有：#710 已移植：挂到 body 的菜单和子菜单把触发处方向写到自己的 dir 上
- [x] [`f9f5f59af`](https://github.com/meta/astryx/commit/f9f5f59af) feat(lab): Tour takes its steps as data and the app names the active step (#13775)
  - 不适用：core 里只是给 lab Tour 的 React 组合加的内部选项，Vue 的锚点和触发器在显示时现读 ref
- [x] [`5f89e0fbf`](https://github.com/meta/astryx/commit/5f89e0fbf) fix(core): transform transitions land at once under reduced motion, from the setting or a theme (#13512)
  - 已移植  #719：[#715](https://github.com/astryx-vue/astryx-vue/pull/715)。bottom-sheet.css 给面板、叠放位移和遮罩补主题标记下的 0.01s 规则（#715）；overlay.css 在系统和主题减少动效下过渡与裁剪延迟为 0（#719），补 CSS 测试
- [x] [`e14830529`](https://github.com/meta/astryx/commit/e14830529) test(Layer): the shared-stack family test covers menus opened inside a Dialog (#13813)
  - 不适用：只改上游测试（自动初筛）
- [x] [`518fb7172`](https://github.com/meta/astryx/commit/518fb7172) fix(Layer): a press that closes a layer while down or as it lifts and brings no click (a cancel, or a touch lifting more than 45 px) no longer blocks the trigger (#13973)
  - Vue 版已有：Vue 关闭栈把按在触发器上的按压算作里面、交给触发器开关，没有记住关闭吞掉 click 的记忆，没有 click 的关闭按压挡不住之后的触发器点击

## 布局与排版容器（area:core）

### v0.7.18

- [x] [`5ebe00f5b`](https://github.com/meta/astryx/commit/5ebe00f5b) fix(ClickableCard, SelectableCard): a control inside rings itself, not the card too (#8872)
  - 已移植：[#702](https://github.com/astryx-vue/astryx-vue/pull/702)。ClickableCard、SelectableCard 只在自己的隐藏链接、按钮或复选框 focus-visible 时画焦点环，子内容里的控件只画自己的环，补测试和文档
- [x] [`ab1c5f532`](https://github.com/meta/astryx/commit/ab1c5f532) perf(core): a scroll region reads no layout while it attaches (#13013)
  - 已移植：[#699](https://github.com/astryx-vue/astryx-vue/pull/699)。主区域溢出观察等第一次尺寸通知再量，挂载时不读布局（sharedResizeObserver 加 observeResizeAfterLayout）；useScrollOverflow 部分在 #695
- [x] [`5360d6e35`](https://github.com/meta/astryx/commit/5360d6e35) perf(Card): skip the empty sizing style so an unsized Card hits StyleX's cache (#12188)
  - 不适用：跳过空尺寸样式是为命中 StyleX 缓存的性能优化
- [x] [`2fddf3057`](https://github.com/meta/astryx/commit/2fddf3057) chore: land batch 133 (1 pull requests) (#13198)
  - 不适用：只改上游测试（自动初筛）
- [x] [`70bc14918`](https://github.com/meta/astryx/commit/70bc14918) chore: land batch 138 (4 pull requests) (#13249)
  - 已移植：[#702](https://github.com/astryx-vue/astryx-vue/pull/702)。Card 文档（中英）补一张卡片放一个独立项目，页面上的人员、联系方式用 Divider 或 List 而不是每项一张卡片
- [x] [`3d7065c1b`](https://github.com/meta/astryx/commit/3d7065c1b) fix(animatedLayout): a glide from rest starts at the next frame (#13212)
  - 已移植：[#695](https://github.com/astryx-vue/astryx-vue/pull/695)。composables 族在 motion/layout/play.ts 做了 holdForFirstFrame，AppShell 轨道和 Resizable 读起点处一并跟改
- [x] [`4d1170ed9`](https://github.com/meta/astryx/commit/4d1170ed9) fix(core): useResizable saves a size after the region is resized (#13156)
  - 已移植：[#699](https://github.com/astryx-vue/astryx-vue/pull/699)。useResizable 只在真正调整后保存尺寸，没挪动的按压和调到已有尺寸不写存储，补测试和文档
- [x] [`552e46ec4`](https://github.com/meta/astryx/commit/552e46ec4) fix(Toolbar): a Toolbar with a bottom divider reads its lanes after layout, not while it mounts (#13501)
  - 已移植：[#699](https://github.com/astryx-vue/astryx-vue/pull/699)。Toolbar 底部分隔线的分道判断等排版后的尺寸通知再读，补测试
- [ ] [`f9d21f7f4`](https://github.com/meta/astryx/commit/f9d21f7f4) perf(AppShell, SideNav, TopNav, MobileNav): load the mobile drawer on first intent or open (#11932)
  - 暂缓：抽屉按需加载是首屏体积优化，需要 Vue 版的按需模块加载设施和 MobileNav 拆出占位 dialog（导航族），AppShell 这侧只是加载后重渲染插槽，无可见行为变化
- [x] [`3ad8639cc`](https://github.com/meta/astryx/commit/3ad8639cc) refactor(core): the remaining Reduce Motion script readers read a theme's reducedMotion 'always' (#13138)
  - 已移植：[#699](https://github.com/astryx-vue/astryx-vue/pull/699)。Resizable 回弹和 MobileNav 关闭保持读主题 reducedMotion always 标记，mobile-nav.css 同样压动画
- [x] [`5ad8d3c44`](https://github.com/meta/astryx/commit/5ad8d3c44) [Component Audit] ResizeHandle: caller focus and double-click handlers no longer switch off the grip and collapse (#13662)
  - Vue 版已有：Vue 的监听器合并让调用方的 focus、dblclick 和握把逻辑两边都跑，补测试锁住；isAlwaysVisible 文档中英跟进（#699）
- [x] [`2bfebe7bc`](https://github.com/meta/astryx/commit/2bfebe7bc) perf(Tooltip): the layer mounts at the tooltip's first show (#11916)
  - 不适用：只改上游测试（自动初筛）
- [x] [`d3da5da25`](https://github.com/meta/astryx/commit/d3da5da25) perf(core): the breakpoint vocabulary has its own module (#13507)
  - 不适用：React 打包的断点模块拆分
- [x] [`6b4ecb50a`](https://github.com/meta/astryx/commit/6b4ecb50a) perf(core): the scroll hooks, TabList and SegmentedControl read no layout as they mount (#13387)
  - 不适用：只改上游测试（自动初筛）
- [x] [`c5176c1c4`](https://github.com/meta/astryx/commit/c5176c1c4) perf(core): load the Selector bottom-sheet frame on demand (#12018) (#12075)
  - 不适用：Section 只是从 utils 桶文件改成直接引入 mergeProps，属上游打包优化
- [x] [`9642f4f03`](https://github.com/meta/astryx/commit/9642f4f03) perf(core): a scrollable area measures once as it mounts (#13779)
  - 已移植：[#699](https://github.com/astryx-vue/astryx-vue/pull/699)。主区域和子元素同一轮第一次通知只量一遍；Carousel 部分在 #693，useScrollableArea 部分在 #695
- [x] [`5f89e0fbf`](https://github.com/meta/astryx/commit/5f89e0fbf) fix(core): transform transitions land at once under reduced motion, from the setting or a theme (#13512)
  - 已移植：[#699](https://github.com/astryx-vue/astryx-vue/pull/699)。ResizeHandle 握把在系统减少动效和主题标记下过渡为 0s，Collapsible 箭头补主题标记一侧，补 CSS 测试
- [x] [`3d0a78665`](https://github.com/meta/astryx/commit/3d0a78665) fix(AppShell): the skip link moves focus to main and leaves the URL alone (#13835)
  - 已移植：[#699](https://github.com/astryx-vue/astryx-vue/pull/699)。跳过链接普通点击只把焦点移到主区域不改地址，带修饰键的点击照常，补测试和文档
- [x] [`7a1339528`](https://github.com/meta/astryx/commit/7a1339528) [Component Audit] ScrollableArea: keyboard scrolling and focus are checked in a real browser (#13830)
  - 不适用：只改上游测试（自动初筛）
- [x] [`f22f71168`](https://github.com/meta/astryx/commit/f22f71168) test(AppShell): the skip-link cases check the URL after the link's task (#13840)
  - 不适用：只改上游测试（自动初筛）
- [x] [`48ebdde89`](https://github.com/meta/astryx/commit/48ebdde89) docs(records): describe the system instead of temporary project status (#13846)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`378ca30ff`](https://github.com/meta/astryx/commit/378ca30ff) fix(core): a scroll area that scrolls from its first frame is a tab stop from that frame (#13856)
  - 不适用：上游内部规范和架构文档、只改上游测试（自动初筛）
- [x] [`33a90f80d`](https://github.com/meta/astryx/commit/33a90f80d) fix(VisuallyHidden): declare the ignored xstyle where the lint rule reads it; require-baseprops-passthrough errors in strict (#13881)
  - 不适用：VisuallyHidden 的 xstyle 声明位置只关系上游 lint 规则
- [x] [`dbfe87cbe`](https://github.com/meta/astryx/commit/dbfe87cbe) fix(ClickableCard): aria-current and aria-describedby apply to the card's hidden control (#13880)
  - 已移植：[#702](https://github.com/astryx-vue/astryx-vue/pull/702)。ClickableCard 的 aria-current、aria-describedby 交给隐藏控件，补测试和文档
- [x] [`1765472dc`](https://github.com/meta/astryx/commit/1765472dc) [Component Audit] Section: docs give the full padding order, and tests check paint, dividers and RTL edges (#13892)
  - 已移植：[#699](https://github.com/astryx-vue/astryx-vue/pull/699)。Section 文档中英给出完整 padding 顺序，顺带修掉 AppShell 和浮层根重置时写错的 padding 变量名
- [x] [`550427c97`](https://github.com/meta/astryx/commit/550427c97) fix(ClickableCard): aria-expanded and aria-pressed apply to the card's hidden control (#13911)
  - 已移植：[#702](https://github.com/astryx-vue/astryx-vue/pull/702)。ClickableCard 的 aria-expanded、aria-pressed 交给隐藏控件，补测试
- [x] [`fbf08ef10`](https://github.com/meta/astryx/commit/fbf08ef10) fix(Section): the painted container fills a minHeight the wrapper reaches (#13914)
  - 已移植：[#699](https://github.com/astryx-vue/astryx-vue/pull/699)。有 minHeight 的 Section 外层纵向 flex，上色层撑满，补测试
- [x] [`82c3f5eee`](https://github.com/meta/astryx/commit/82c3f5eee) chore(Section): the minHeight fill's minHeight: 0 comment names the capped-wrapper case it decides (#13938)
  - 已移植：[#699](https://github.com/astryx-vue/astryx-vue/pull/699)。minHeight: 0 的说明写进 section.css 注释
- [x] [`674a78262`](https://github.com/meta/astryx/commit/674a78262) docs(ClickableCard): aria-pressed applies only to button cards (no href) (#13950)
  - 已移植：[#702](https://github.com/astryx-vue/astryx-vue/pull/702)。类型注释和文档写明 aria-pressed 只适用于按钮卡片（没有 href）
- [x] [`c8f02732a`](https://github.com/meta/astryx/commit/c8f02732a) [Component Audit] SelectableCard: the Storybook page stops teaching single-select, and the label docs name the option (#13970)
  - 已移植：[#702](https://github.com/astryx-vue/astryx-vue/pull/702)。SelectableCard 示例不再教单选，label 说明要写选项名（中英）
- [x] [`8927295ab`](https://github.com/meta/astryx/commit/8927295ab) [Component Audit] SelectableCard: themes can style a disabled card (#14017)
  - 已移植：[#702](https://github.com/astryx-vue/astryx-vue/pull/702)。SelectableCard 禁用时主题目标带 data-disabled，主题能给禁用卡片设样式，补测试
- [x] [`170306240`](https://github.com/meta/astryx/commit/170306240) fix(SelectableCard): a selected card shows a Highlight ring under forced colors (#14029)
  - 已移植：[#702](https://github.com/astryx-vue/astryx-vue/pull/702)。强制颜色模式下选中的 SelectableCard 在不占空间的 ::after 上画 Highlight 环，补测试
- [x] [`87ef5e368`](https://github.com/meta/astryx/commit/87ef5e368) docs(SelectableCard): the forced-colors ring can scroll out of view, and disabled dims it (#14047)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`3656d7973`](https://github.com/meta/astryx/commit/3656d7973) fix(useKeyboardHint): keep the closing hint beside its anchor (#13959)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`e7c234991`](https://github.com/meta/astryx/commit/e7c234991) chore(lint): a11y specs attach their reports, and no-console errors (#13888)
  - 不适用：只改上游测试（自动初筛）
- [x] [`dae681c0e`](https://github.com/meta/astryx/commit/dae681c0e) test(SideNav, AppShell): three tests no longer depend on the tests that run before them (#14094)
  - 不适用：只改上游测试（自动初筛）
- [x] [`b2914afe1`](https://github.com/meta/astryx/commit/b2914afe1) fix(core): a click on a form control's label in a card or a list row without a parent role belongs to that control (#14137)
  - 不适用：上游内部规范和架构文档、只改上游测试（自动初筛）
- [x] [`7aa6e8a03`](https://github.com/meta/astryx/commit/7aa6e8a03) spec(AST-143): runtime checks need a named reason; diagnostics stay out of production (#14102)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`a86efe626`](https://github.com/meta/astryx/commit/a86efe626) [Component Audit] Stack: each axis, padding edge and styling input is tested, and the docs point two-dimensional layout to Grid (#14256)
  - 已移植：[#702](https://github.com/astryx-vue/astryx-vue/pull/702)。Stack 文档中英补二维布局用 Grid

## 列表与树形结构（area:core）

### v0.7.18

- [x] [`95e6dea44`](https://github.com/meta/astryx/commit/95e6dea44) fix(Table): when only its columns window, a scroll that keeps its columns commits nothing (#11844)
  - 已移植：[#717](https://github.com/astryx-vue/astryx-vue/pull/717)。行内窗口的 bounds 在起止不变时沿用上一个对象，只有列做窗口的 Table 在列范围不变的滚动里不再重新渲染，补测试
- [x] [`5a3a9f3e3`](https://github.com/meta/astryx/commit/5a3a9f3e3) fix(Item): the row's onClick ignores clicks from portals and role-based controls (#9393)
  - 已移植：[#717](https://github.com/astryx-vue/astryx-vue/pull/717)。Item 行的 onClick 忽略来自行外（传送出去的内容）和行里带交互角色的控件的点击，补测试和中英文档
- [x] [`4c7e896af`](https://github.com/meta/astryx/commit/4c7e896af) fix(MetadataList): pass ARIA naming props to the dl (#13089) (#13106)
  - 已移植：[#717](https://github.com/astryx-vue/astryx-vue/pull/717)。MetadataList 的 aria-label、aria-labelledby、aria-describedby 落到 dl 上，其余属性留在根元素，补测试和中英文档
- [x] [`e4721c0cb`](https://github.com/meta/astryx/commit/e4721c0cb) fix(Outline, Chat, TopNav): a cut Latin label keeps its start on a right-to-left page (#13584)
  - Vue 版已有：Outline、Chat 由 #704 完成，TopNav 由 #700 完成
- [x] [`79c2de4af`](https://github.com/meta/astryx/commit/79c2de4af) fix(Button, SegmentedControl, Table, Outline, Chat, TopNav): a cut label in one script takes its direction, so a Hebrew or Arabic label keeps its start on a left-to-right page (#13624)
  - 不适用：只改上游测试（自动初筛）
- [x] [`823baf305`](https://github.com/meta/astryx/commit/823baf305) fix(DropdownMenu, ContextMenu): a tap on a sheet row's icon, end content or padding runs the row (#11827)
  - Vue 版已有：Vue 的底部面板菜单行不走按压模型，用原生点击，点图标、行尾内容或内边距本来就运行这一行
- [x] [`5bf1e0adc`](https://github.com/meta/astryx/commit/5bf1e0adc) fix(core): names built from a node's text keep inline markup's words whole (#13710)
  - 不适用：只改上游测试（自动初筛）
- [x] [`40ccf520d`](https://github.com/meta/astryx/commit/40ccf520d) test(List): measure the label instead of a hidden tooltip description (#13726)
  - 不适用：只改上游测试（自动初筛）
- [x] [`c46deaa0f`](https://github.com/meta/astryx/commit/c46deaa0f) feat(Icon, List): a drag icon; the reorder handle is its grip alone, with a 24px target (#11445)
  - 已移植：[#723](https://github.com/astryx-vue/astryx-vue/pull/723)。重排手柄只剩握把（新槽位 list-reorder-handle），框 1rem，至少 24px 点按范围，焦点环在范围外缘，粗指针热区不伸出列表上下边；drag 图标还没进 main，回退图标暂用 menu；ListInput、TransferList 按新尺寸留位
- [x] [`db19fddef`](https://github.com/meta/astryx/commit/db19fddef) feat(List): createReorderable's handle option places the reorder handle and sets how it reveals (#11575)
  - 已移植：[#723](https://github.com/astryx-vue/astryx-vue/pull/723)。createReorderable 新增 handle 的 placement 与 revealBehavior，REORDER_ENGINE 升到 2，会话给出行和列表布局，Item 边缘控件可在行首，adaptive 手柄挂在内容外并从容器内边距借位，不动的行留邻居手柄位置，鼠标放下也滑行；ListInput 默认 adaptive、TransferList 跟着摆放
- [x] [`97070ced4`](https://github.com/meta/astryx/commit/97070ced4) test(List): the re-grab-during-glide case holds the motion clock still (#13755)
  - 不适用：只改上游测试（自动初筛）
- [x] [`2a419f39b`](https://github.com/meta/astryx/commit/2a419f39b) docs(List): consolidate iOS measured fact beside touchAction in ListReorderHandle (#13746) (#13749)
  - 不适用：只是把 iOS 实测说明挪到手柄 touchAction 旁边的注释
- [x] [`9d8b4bbac`](https://github.com/meta/astryx/commit/9d8b4bbac) fix(List): a dropped row rides above the rows it passes until its glide rests (#13782)
  - 已移植：[#723](https://github.com/astryx-vue/astryx-vue/pull/723)。放下的行在滑行中打滑过标记浮在经过的行上面，垫预览副本的背景，停下或再次拿起时摘掉，减少动态效果时不浮起，补测试
- [x] [`ad09f0e61`](https://github.com/meta/astryx/commit/ad09f0e61) fix(List): under Reduce Motion a drop's cross-fade is timed from the release (#13789)
  - Vue 版已有：减少动态效果时拖放淡变从松手时刻算起已由 #695 完成
- [x] [`5f89e0fbf`](https://github.com/meta/astryx/commit/5f89e0fbf) fix(core): transform transitions land at once under reduced motion, from the setting or a theme (#13512)
  - 已移植：[#717](https://github.com/astryx-vue/astryx-vue/pull/717)。日期一侧：Vue 的 DateInput 触屏字段没有会旋转的箭头，无需改；TreeList 箭头在系统或主题减少动效时直接转到位放在 #717
- [x] [`48ebdde89`](https://github.com/meta/astryx/commit/48ebdde89) docs(records): describe the system instead of temporary project status (#13846)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`09f5c9bab`](https://github.com/meta/astryx/commit/09f5c9bab) docs(List, StatusDot): readiness cells state gaps instead of build status (#13871)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`dc30bfe03`](https://github.com/meta/astryx/commit/dc30bfe03) chore(lint): fix curly's warnings and make it a strict-mode error (#13887)
  - 不适用：只改上游测试（自动初筛）
- [x] [`f65e36259`](https://github.com/meta/astryx/commit/f65e36259) fix(OverflowList): each child is one item, whatever DOM it renders, so rows with tooltips collapse (#14106)
  - Vue 版已有：OverflowList 的测量副本本来就把每个子项包在自己的 div 里，一个子项算一项，带提示的行照样折叠
- [x] [`3e9743a3d`](https://github.com/meta/astryx/commit/3e9743a3d) fix(knowledge): status phrases are matched across wrapped lines (#14101)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`716a6c59d`](https://github.com/meta/astryx/commit/716a6c59d) docs(useAnimatedLayout): say which content around a size change glides (#14110)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`b2914afe1`](https://github.com/meta/astryx/commit/b2914afe1) fix(core): a click on a form control's label in a card or a list row without a parent role belongs to that control (#14137)
  - 不适用：上游内部规范和架构文档、只改上游测试（自动初筛）
- [x] [`b3411f865`](https://github.com/meta/astryx/commit/b3411f865) fix(Comments): Mark as resolved and Reopen hand focus to the replacing control in the comment header (#14155)
  - Vue 版已有：OverflowList 一侧测量副本本来就是惰性的，条目渲染为普通元素；Comments 焦点交接由 #691 完成

## 文档排版与代码高亮（area:core）

### v0.7.18

- [x] [`6ed92b30c`](https://github.com/meta/astryx/commit/6ed92b30c) test(Markdown): the swizzled fence test loads only the plugin modules again (#12704)
  - 不适用：只改上游测试（自动初筛）
- [x] [`2bfebe7bc`](https://github.com/meta/astryx/commit/2bfebe7bc) perf(Tooltip): the layer mounts at the tooltip's first show (#11916)
  - 不适用：只改上游测试（自动初筛）
- [x] [`5f89e0fbf`](https://github.com/meta/astryx/commit/5f89e0fbf) fix(core): transform transitions land at once under reduced motion, from the setting or a theme (#13512)
  - 已移植：[#724](https://github.com/astryx-vue/astryx-vue/pull/724)。CodeBlock 折叠箭头在主题 reducedMotion 标记下直接转到位，补 CSS 测试
- [x] [`dc30bfe03`](https://github.com/meta/astryx/commit/dc30bfe03) chore(lint): fix curly's warnings and make it a strict-mode error (#13887)
  - 不适用：上游 curly lint 规则整理，不改行为
- [x] [`2b2e4c686`](https://github.com/meta/astryx/commit/2b2e4c686) fix(CodeBlock): code in a nested Theme whose theme sets Core color tokens takes that theme's syntax colors (#13972)
  - Vue 版已有：已由 #712 移植（嵌套主题写了颜色时代码高亮回到 Core 配色）
- [x] [`023dd1c18`](https://github.com/meta/astryx/commit/023dd1c18) test(Popover, CodeBlock): the file's popover and clipboard stubs hold in any test order (#14122)
  - 不适用：只改上游测试（自动初筛）
- [x] [`1874dc6eb`](https://github.com/meta/astryx/commit/1874dc6eb) feat(RichTextView): ref reaches the view root; close richtext's require-ref-prop lint backlog (#13882)
  - 不适用：上游内部规范和架构文档（自动初筛）

## 菜单家族（area:core）

### v0.7.18

- [x] [`ec22ee55c`](https://github.com/meta/astryx/commit/ec22ee55c) chore: land batch 148 (1 pull requests) (#13407)
  - 已移植：[#707](https://github.com/astryx-vue/astryx-vue/pull/707)。菜单各行 icon 的中英文档和类型注释改为内置含义、CSS 图标类或图标库任意 SVG 组件，MoreMenu 默认三点图案注明主题图标优先，重新生成 catalog
- [ ] [`2d2b019b1`](https://github.com/meta/astryx/commit/2d2b019b1) feat(DropdownMenu): a finger's open grows the menu out of its trigger (#8080)
  - 暂缓：手指打开时菜单从触发器长出需要 rect morph 动效设施，Vue 还没有，归动效与手势引擎任务
- [x] [`898c93b7b`](https://github.com/meta/astryx/commit/898c93b7b) fix(menu press): cancel a pick's touchend on the node the touch began on (#11859)
  - 不适用：只改上游测试（自动初筛）
- [x] [`1e550d45c`](https://github.com/meta/astryx/commit/1e550d45c) docs(DropdownMenu): AR4 states where focus lands after a pointer open (#13628)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`dd706d072`](https://github.com/meta/astryx/commit/dd706d072) fix(menu press): swallow a Home Screen app's late click after a pick (#12179)
  - 不适用：只改上游测试（自动初筛）
- [x] [`823baf305`](https://github.com/meta/astryx/commit/823baf305) fix(DropdownMenu, ContextMenu): a tap on a sheet row's icon, end content or padding runs the row (#11827)
  - Vue 版已有：Vue 底部面板菜单的行不经过按压模型，用原生点击，点行的图标、行尾内容或内边距本来就运行这一行
- [x] [`453b401fb`](https://github.com/meta/astryx/commit/453b401fb) docs(DropdownMenu): isMenuOpen's focus note covers the bottom-sheet presentation (#13660) (#13680)
  - 已移植：[#707](https://github.com/astryx-vue/astryx-vue/pull/707)。isMenuOpen 中英说明补上底部面板是模态的、挂载即打开也会把焦点移进去，已本地验证 Vue 行为一致
- [x] [`fc47a7898`](https://github.com/meta/astryx/commit/fc47a7898) fix(DropdownMenu): emit onOpenChange only once when closing via trigger click (#13653) (#13663)
  - Vue 版已有：DropdownMenu.vue 的 closeMenu 以 isOpen 为守卫且只有 emitOpenChange 一个出口，键盘打开后点触发器关闭只发一次 openChange（受控与非受控都已验证）
- [x] [`6951b66fe`](https://github.com/meta/astryx/commit/6951b66fe) fix(DropdownMenu): a header or footer added to an open menu keeps the rows scrollable (#13684)
  - Vue 版已有：useOverflow 对元素 ref 做 watch，带头尾时表面重挂载会重新观察并重量，滚动判断跟着新元素
- [x] [`f05ccc52f`](https://github.com/meta/astryx/commit/f05ccc52f) fix(DropdownMenu): a menu that mounts open drills into sub-menus on a phone (#13682)
  - Vue 版已有：useMenuDrillIn 的 watch(isOpen) 带 immediate，挂载即打开的菜单也在打开时取样粗指针，已验证手机上原地展开
- [x] [`54d91b809`](https://github.com/meta/astryx/commit/54d91b809) fix(DropdownMenu): a drilled-in sub-menu with a header or footer keeps the menu's themed surface (#13688)
  - Vue 版已有：Vue 的抽屉视图（含头尾的也一样）挂在根菜单 .astryx-dropdown-menu 表面里，根表面不让位，主题挂点始终在可见表面上
- [x] [`aee3fa9d0`](https://github.com/meta/astryx/commit/aee3fa9d0) fix(dropdown-menu): measure overflow once for a paired window and visual-viewport resize (#13693)
  - Vue 版已有：Vue 的 useOverflow 只用 ResizeObserver，不监听 window 和 visualViewport 的 resize，不存在一对事件量两次的问题
- [x] [`61362fc1a`](https://github.com/meta/astryx/commit/61362fc1a) fix(DropdownMenu, ContextMenu): a drilled-in sub-menu is the one menu in the accessibility tree (#13678)
  - 已移植：[#710](https://github.com/astryx-vue/astryx-vue/pull/710)。DropdownMenu 三种根盒子和 ContextMenu 面板、底部面板在抽屉视图展开时改为 role=none 并去掉名字，返回后恢复，补测试
- [x] [`9d60dc5df`](https://github.com/meta/astryx/commit/9d60dc5df) fix(DropdownMenu, Popover): the forced-colors edge sits inside the surface, so a capped menu keeps its gutter (#13690)
  - 已移植：[#710](https://github.com/astryx-vue/astryx-vue/pull/710)。Popover 一侧已在 #694；菜单一侧把 DropdownMenu 和 ContextMenu 强制配色下的边框改成盒子内 1px 轮廓，键盘聚焦菜单本身时换成焦点环，更新测试
- [x] [`9d8c5cd3e`](https://github.com/meta/astryx/commit/9d8c5cd3e) fix(DropdownMenu): the Back row keeps a right-to-left parent title in its own direction (#13687)
  - 已移植：[#710](https://github.com/astryx-vue/astryx-vue/pull/710)。新增 MenuBackLabel，返回行整句按自身文字定方向，上一级名字放进隔离 span 保持自己的方向并单行截断，DropdownMenu 和 ContextMenu 共用，补测试
- [x] [`29aa0f476`](https://github.com/meta/astryx/commit/29aa0f476) fix(dropdown-menu): flip submenu chevrons by the nearest dir, not any RTL ancestor (#13685)
  - 已移植：[#710](https://github.com/astryx-vue/astryx-vue/pull/710)。子菜单箭头和返回箭头改为按 :dir(rtl) 翻转，并补齐 DropdownMenu 子菜单从右往左的打开键、退回键和飞出侧，ContextMenu 同步，补测试
- [x] [`749abef57`](https://github.com/meta/astryx/commit/749abef57) fix(DropdownMenu): a checkbox or switch in a sheet row's end content keeps its own press (#13692)
  - Vue 版已有：同 823baf305，Vue 底部面板菜单的行不经过按压模型，行尾复选框和开关保留自己的按压
- [x] [`947e7b709`](https://github.com/meta/astryx/commit/947e7b709) fix(DropdownMenu, ContextMenu): sheet chevrons follow the menu's own direction (#13774)
  - 已移植：[#710](https://github.com/astryx-vue/astryx-vue/pull/710)。底部面板里的子菜单箭头和返回箭头与浮层共用同一组件和 :dir(rtl) 规则，ContextMenu 箭头从任意 RTL 祖先改为最近 dir
- [x] [`0526bd846`](https://github.com/meta/astryx/commit/0526bd846) fix(DropdownMenu): a custom trigger named by aria-labelledby names its menu (#13730)
  - 已移植：[#698](https://github.com/astryx-vue/astryx-vue/pull/698)。照常用工具函数结论，自定义触发器带 aria-labelledby 时菜单指向同一组 id 已在 #698 合入
- [x] [`ed385c901`](https://github.com/meta/astryx/commit/ed385c901) fix(Layer, DropdownMenu): a portalled layer carries its copied direction on dir, so sub-menu chevrons follow it (#13720)
  - 已移植：[#710](https://github.com/astryx-vue/astryx-vue/pull/710)。挂到 body 的 DropdownMenu、ContextMenu 和子菜单飞出层打开时把触发处的方向写到自己的 dir 上，:dir(rtl) 跟得上，补测试
- [x] [`f51e61da6`](https://github.com/meta/astryx/commit/f51e61da6) fix(DropdownMenu): an open sheet sub-menu shows the current items after a re-render (#12582)
  - 已移植：[#710](https://github.com/astryx-vue/astryx-vue/pull/710)。子菜单行本就随 items 响应式重渲染；补上展开着的子菜单行消失或清空时从视图栈移除，菜单回到还在的那一层，补测试
- [x] [`0967bb5ff`](https://github.com/meta/astryx/commit/0967bb5ff) docs(DropdownMenu): FR25 records how the touch sheet names and keeps its open sub-menus (#13790)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`b45555586`](https://github.com/meta/astryx/commit/b45555586) docs(DropdownMenu): shorten the observeMenu comment in useMenuOverflow (#13696) (#13781)
  - 不适用：只改上游 useMenuOverflow 里 observeMenu 的注释，Vue 没有这个函数
- [x] [`bd51b29f2`](https://github.com/meta/astryx/commit/bd51b29f2) test(DropdownMenu): the forced-colors ring check accepts the system color each browser forces (#13798)
  - 不适用：只改上游测试（自动初筛）
- [x] [`8345a0a4f`](https://github.com/meta/astryx/commit/8345a0a4f) fix(useFocusTrap): a modal focus region's Tab cycle skips elements with a negative tabindex (#12265)
  - 已移植：[#691](https://github.com/astryx-vue/astryx-vue/pull/691)。照交互逻辑常用函数结论，useFocusTrap 的 Tab 循环跳过负 tabindex 元素已在 #691 合入
- [x] [`80f663002`](https://github.com/meta/astryx/commit/80f663002) test(ContextMenu): after a touch open, the first arrow key moves focus without focusVisible: false (#13965)
  - 不适用：只改上游测试（自动初筛）
- [x] [`7b13906ed`](https://github.com/meta/astryx/commit/7b13906ed) fix(core): a fired touch long press cancels its lift and arms the click guard, so in Chromium a link under the finger does not open (#14092)
  - 不适用：只改上游测试（自动初筛）
- [x] [`8d0a87e07`](https://github.com/meta/astryx/commit/8d0a87e07) test(usePager, EmojiPicker, DropdownMenu): cases hold when an earlier case leaves state behind (#14129)
  - 不适用：只改上游测试（自动初筛）

## 页面导航（area:core）

### v0.7.18

- [x] [`a7531d113`](https://github.com/meta/astryx/commit/a7531d113) chore: land batch 102 (1 pull requests) (#13066)
  - Vue 版已有：TopNavMenu、TopNavMegaMenu 的中英文档示例本来就画在 TopNav 里，触发按钮是栏上的项
- [x] [`f58e64459`](https://github.com/meta/astryx/commit/f58e64459) [Component Audit] NavIcon: docs name the headings it belongs in and who decides what its icon announces (#12067)
  - 已移植：[#700](https://github.com/astryx-vue/astryx-vue/pull/700)。NavIcon 文档改指 TopNavHeading、SideNavHeading，补读屏读什么的建议，圆形用 border-radius 50%
- [x] [`2773b025d`](https://github.com/meta/astryx/commit/2773b025d) fix(NavHeadingMenu): after keyboard input, the focused item draws the focus ring (#12261)
  - 已移植：[#700](https://github.com/astryx-vue/astryx-vue/pull/700)。标题菜单项键盘聚焦时画共用焦点环，往里收一个环宽
- [x] [`5f530a7aa`](https://github.com/meta/astryx/commit/5f530a7aa) [Component Audit] Pagination: page dots are easier to tap on touch screens and stop fading under reduced motion (#12632)
  - 已移植：[#700](https://github.com/astryx-vue/astryx-vue/pull/700)。Pagination 的 totalPages 优先、圆点粗指针热区、圆点底色渐变且减少动效时 0s，文档补 totalPages 和多分页 label
- [x] [`fa4eefefd`](https://github.com/meta/astryx/commit/fa4eefefd) test(NavMenu): the With icons story opens its menu from a SideNavHeading, and a story test walks the keyboard path (#12328)
  - 不适用：只改上游测试（自动初筛）
- [x] [`5c2b94a02`](https://github.com/meta/astryx/commit/5c2b94a02) fix(Tab): paint the hover and press layer under the label (#12662)
  - Vue 版已有：Vue 的 Tab 和 TabMenu 触发按钮把悬停、按压层画成元素自己的 background，本来就在文字和箭头底下
- [x] [`3d7065c1b`](https://github.com/meta/astryx/commit/3d7065c1b) fix(animatedLayout): a glide from rest starts at the next frame (#13212)
  - 不适用：只改上游测试（自动初筛）
- [x] [`ec22ee55c`](https://github.com/meta/astryx/commit/ec22ee55c) chore: land batch 148 (1 pull requests) (#13407)
  - Vue 版已有：Vue 的 SideNavItem 用 iconClass 和插槽传图标，文档没有语义图标名的措辞，Icon 的措辞已在 #693 改过
- [x] [`eda9078b9`](https://github.com/meta/astryx/commit/eda9078b9) fix(SideNav): an open nested group keeps the nav's width when a label is long (#13192)
  - 已移植：[#701](https://github.com/astryx-vue/astryx-vue/pull/701)。展开的下级分组里长标签截短，不再把侧栏撑宽
- [x] [`a0a2030ad`](https://github.com/meta/astryx/commit/a0a2030ad) fix(SideNav): a collapsed rail parent shows its label on keyboard focus (#11985)
  - 已移植：[#701](https://github.com/astryx-vue/astryx-vue/pull/701)。收起轨道上带下级的项键盘聚焦时显示名字提示，补测试
- [x] [`f9d21f7f4`](https://github.com/meta/astryx/commit/f9d21f7f4) perf(AppShell, SideNav, TopNav, MobileNav): load the mobile drawer on first intent or open (#11932)
  - 已移植：[#703](https://github.com/astryx-vue/astryx-vue/pull/703)。AppShell 和 TopNav 的窄屏抽屉在第一次打开意图或打开时才加载，加载前是带 id 的空 dialog，失败撤回打开，补测试
- [x] [`2cb5eb785`](https://github.com/meta/astryx/commit/2cb5eb785) [Component Audit] NavHeadingMenuItem: the accessibility audit reaches menu rows, and long labels are proven to stay on one line (#13549)
  - 不适用：只改上游测试（自动初筛）
- [x] [`e4721c0cb`](https://github.com/meta/astryx/commit/e4721c0cb) fix(Outline, Chat, TopNav): a cut Latin label keeps its start on a right-to-left page (#13584)
  - 已移植：[#700](https://github.com/astryx-vue/astryx-vue/pull/700)。手机条纯文字标题用 cutTextDirection 加页面对齐类，截短的拉丁文字在 RTL 页保留开头
- [x] [`3ad8639cc`](https://github.com/meta/astryx/commit/3ad8639cc) refactor(core): the remaining Reduce Motion script readers read a theme's reducedMotion 'always' (#13138)
  - 已移植：[#700](https://github.com/astryx-vue/astryx-vue/pull/700)。MobileNav 关闭时主题的 reducedMotion always 也算，不等滑出
- [x] [`79c2de4af`](https://github.com/meta/astryx/commit/79c2de4af) fix(Button, SegmentedControl, Table, Outline, Chat, TopNav): a cut label in one script takes its direction, so a Hebrew or Arabic label keeps its start on a left-to-right page (#13624)
  - 不适用：只改上游测试（自动初筛）
- [x] [`b795facd7`](https://github.com/meta/astryx/commit/b795facd7) fix(NavHeadingMenuItem): keep disabled rows focused and inert (#11416)
  - Vue 版已有：main 上 NavHeadingMenuItem 已用 withholdCallerHandlers 和 useFocusAcrossSwap（#691），禁用行不跑调用方回调且焦点跟到新行
- [x] [`68c2907fa`](https://github.com/meta/astryx/commit/68c2907fa) fix(Tooltip): a trigger that appears under a still pointer opens no tooltip (#11831)
  - 不适用：只改上游测试（自动初筛）
- [x] [`2bfebe7bc`](https://github.com/meta/astryx/commit/2bfebe7bc) perf(Tooltip): the layer mounts at the tooltip's first show (#11916)
  - 不适用：只改上游测试（自动初筛）
- [x] [`6b4ecb50a`](https://github.com/meta/astryx/commit/6b4ecb50a) perf(core): the scroll hooks, TabList and SegmentedControl read no layout as they mount (#13387)
  - 已移植：[#700](https://github.com/astryx-vue/astryx-vue/pull/700)。TabList 挂载不量布局，选中标签由 ResizeObserver 首次通知露出
- [x] [`5f89e0fbf`](https://github.com/meta/astryx/commit/5f89e0fbf) fix(core): transform transitions land at once under reduced motion, from the setting or a theme (#13512)
  - 已移植：[#700](https://github.com/astryx-vue/astryx-vue/pull/700)。SideNav 条目和收起按钮箭头、TabMenu 箭头、TopNav 菜单箭头、MobileNav 抽屉在主题或系统减少动效时直接落位
- [x] [`61da79ce6`](https://github.com/meta/astryx/commit/61da79ce6) [Component Audit] SideNavCollapseButton: docs say a label names the icon-only button, and each placement is tested (#14064)
  - 已移植：[#701](https://github.com/astryx-vue/astryx-vue/pull/701)。SideNavCollapseButton 传了 label 也只显示图标，label 只作名称，补文档和各摆放位置测试
- [x] [`a62211fd8`](https://github.com/meta/astryx/commit/a62211fd8) [Component Audit] SideNavHeading: docs place end content after the menu chevron and list `as`, and each form is tested (#14066)
  - 已移植：[#701](https://github.com/astryx-vue/astryx-vue/pull/701)。SideNavHeading 文档写明 end 在菜单箭头之后并列出 as，补各形态测试
- [x] [`5f9d5ee72`](https://github.com/meta/astryx/commit/5f9d5ee72) fix(SideNavHeading): DOM props reach the root in the menu and collapsed forms; the menu's own handlers run first (#14077)
  - 已移植：[#701](https://github.com/astryx-vue/astryx-vue/pull/701)。SideNavHeading 在菜单形态和收起形态下属性都落到标题自己的根上
- [x] [`0df1b7882`](https://github.com/meta/astryx/commit/0df1b7882) fix(SideNavCollapseButton): follow an uncontrolled SideNav through handleRef and report the rail state (#14079)
  - 已移植：[#701](https://github.com/astryx-vue/astryx-vue/pull/701)。收起按钮跟随非受控 SideNav，用自己的 collapsible 配置时不写 aria-controls，补测试
- [x] [`ba07e391d`](https://github.com/meta/astryx/commit/ba07e391d) fix(SideNavHeading): links and end content stay outside the menu's trigger area (#14078)
  - 已移植：[#701](https://github.com/astryx-vue/astryx-vue/pull/701)。NavDisclosure 加内部 isOutsideTrigger，标题链接和末端内容不再开关菜单
- [x] [`a9d911648`](https://github.com/meta/astryx/commit/a9d911648) docs(SideNav): heading menus in stories and the header-menu block hold menu items (#14081)
  - 不适用：只改上游测试（自动初筛）
- [x] [`a86403850`](https://github.com/meta/astryx/commit/a86403850) fix(SideNavHeading): the open menu's heading button repeats the lines as text, with no link inside it (#14076)
  - Vue 版已有：NavHeadingSurface 打开后的回显按钮不传 independent，NavHeadingText 各行只渲染成 span，按钮里没有链接
- [x] [`e7c234991`](https://github.com/meta/astryx/commit/e7c234991) chore(lint): a11y specs attach their reports, and no-console errors (#13888)
  - 不适用：只改上游测试（自动初筛）
- [x] [`dae681c0e`](https://github.com/meta/astryx/commit/dae681c0e) test(SideNav, AppShell): three tests no longer depend on the tests that run before them (#14094)
  - 不适用：只改上游测试（自动初筛）
- [x] [`8f969c09a`](https://github.com/meta/astryx/commit/8f969c09a) [Component Audit] SideNavItem: a collapsed parent keeps your mouse enter and leave handlers, and the docs name the split row toggle (#14141)
  - 已移植：[#701](https://github.com/astryx-vue/astryx-vue/pull/701)。收起时带下级的项保留调用方 mouseenter 和 mouseleave，对象形式 collapsible 支持 onCollapsedChange，文档点明拆分行切换按钮
- [x] [`e8cd0bfad`](https://github.com/meta/astryx/commit/e8cd0bfad) [Component Audit] SideNavSection: end content docs follow the reading direction, and the header parts are tested (#14144)
  - 已移植：[#701](https://github.com/astryx-vue/astryx-vue/pull/701)。SideNavSection 的 end 文档按阅读方向写，补标题各部分测试
- [x] [`878b83392`](https://github.com/meta/astryx/commit/878b83392) fix(SideNavSection): a hidden header's end content is inert (#14178)
  - 已移植：[#701](https://github.com/astryx-vue/astryx-vue/pull/701)。SideNavSection 标题藏起时 end 内容加 inert
- [x] [`4b33c7d87`](https://github.com/meta/astryx/commit/4b33c7d87) fix(SideNavHeading, TopNavHeading): SideNavHeading's first hover-open waits the delay, and both open panels' headings confirm or close (#14133)
  - Vue 版已有：已在 #691 合入 main：首次悬停打开等延迟，NavHeadingSurface 回显按钮 confirmHoverOpen 否则关闭，TopNav 和 SideNav 标题共用
- [x] [`a829ec029`](https://github.com/meta/astryx/commit/a829ec029) docs(SideNavItem): endContent follows the reading direction (#14198)
  - 已移植：[#701](https://github.com/astryx-vue/astryx-vue/pull/701)。SideNavItem 的 end 中英文档改为按阅读方向描述
- [x] [`88eb31b41`](https://github.com/meta/astryx/commit/88eb31b41) fix(SideNavHeading): the overlap menu's offsets come from the spacing tokens they compensate (#14131)
  - 已移植：[#701](https://github.com/astryx-vue/astryx-vue/pull/701)。盖在原位的标题菜单按量出的内边距和首行外边距外扩，不再固定 8px

## 弹出浮层家族（area:core）

### v0.7.18

- [x] [`e833d923d`](https://github.com/meta/astryx/commit/e833d923d) fix(Toast): the card's text takes its side's on-color, so the dark error toast reads at 4.5:1 (#13058)
  - Vue 版已有：MediaTheme 的 [data-astryx-media] 已同时写 color 和 --astryx-color-text-primary 为卡片所在侧的 on-color
- [x] [`7dfa42821`](https://github.com/meta/astryx/commit/7dfa42821) chore: land batch 116 (1 pull requests) (#13119)
  - 不适用：开发期缺 onOpenChange 的替身被 323ac4d7c 撤回，净变化为零
- [x] [`edcc9efc1`](https://github.com/meta/astryx/commit/edcc9efc1) fix(Toast): a toast inset edge of 0 replaces the provider's inset on that edge (#13112)
  - Vue 版已有：LayerProvider 的 mergeInset 用 ?? 合并，toast 的 0 也替换 provider 的值；偏移写成内边距，不会把堆叠挪到对边
- [ ] [`0b72d7605`](https://github.com/meta/astryx/commit/0b72d7605) feat(usePopover): tabBehavior lets Tab pass through a popover (#11156)
  - 暂缓：#694 已做大部分；剩：同一触发器打开的另一个图层关闭时，浮层退出 Tab 顺序（依赖浏览器 popover invoker）。usePopover 和 Popover 新增 tabBehavior（pageOrder 按页面顺序穿过、Escape 只在范围内、从不模态），代码打开且没拿到焦点的对话框浮层播报名称，补测试和中英文档；同一触发器打开的另一层关闭后移出 Tab 顺序这一小块未做
- [x] [`5305e9b25`](https://github.com/meta/astryx/commit/5305e9b25) spec(AST-094, AST-099): real Pixel runs count as Android evidence (DEC-27 amended) (#13104)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`7a58272c5`](https://github.com/meta/astryx/commit/7a58272c5) fix(Toast): useToast loads react-dom/client only for the first fallback toast (#12728)
  - 不适用：React 的 react-dom/client 按需加载
- [x] [`b1e0fe93b`](https://github.com/meta/astryx/commit/b1e0fe93b) docs(core): prop types name only types the package exports (#12337)
  - Vue 版已有：Vue 文档的 show 类型已经写导出的 ImperativeDialogOptions 和 ImperativeAlertDialogOptions
- [x] [`ec22ee55c`](https://github.com/meta/astryx/commit/ec22ee55c) chore: land batch 148 (1 pull requests) (#13407)
  - Vue 版已有：Vue 的 InfoTip 文档没有 icon registry 的措辞
- [x] [`ba042615d`](https://github.com/meta/astryx/commit/ba042615d) fix(Toast): a body that mixes text and a component is announced with the words it shows (#11966)
  - Vue 版已有：Vue 的提示卡片自己是 aria-atomic 的 live 区域，播报的就是渲染出来的文字
- [x] [`420408d5f`](https://github.com/meta/astryx/commit/420408d5f) docs(Toast): the card's doc marks isAutoHide and autoHideDuration required, and the show-only options leave its table (#13259)
  - 已移植：[#689](https://github.com/astryx-vue/astryx-vue/pull/689)。Toast 卡片属性表去掉只属于 useToast 的 uniqueID、collisionBehavior、onHide（中英）；Vue 卡片自己解析 isAutoHide 和 autoHideDuration 默认值，不改成必填
- [x] [`a25ee378b`](https://github.com/meta/astryx/commit/a25ee378b) test(Toast): a fallback toast keeps its Theme under a host-themed root, in Chromium (#12995)
  - 不适用：只改上游测试（自动初筛）
- [x] [`186d556e9`](https://github.com/meta/astryx/commit/186d556e9) fix(Dialog): a full-screen or reduced-motion Dialog does not read its opener's position (#13498)
  - 已移植：[#689](https://github.com/astryx-vue/astryx-vue/pull/689)。全屏或减少动效下打开的 Dialog 不读打开者的位置，设置关掉时重新对准，补测试
- [x] [`7bddc5a2c`](https://github.com/meta/astryx/commit/7bddc5a2c) test(AlertDialog): keep press timestamps on the event clock (#13522)
  - 不适用：只改上游测试（自动初筛）
- [x] [`891cff541`](https://github.com/meta/astryx/commit/891cff541) test(a11y): a Firefox project runs the hover specs (#13524)
  - 不适用：只改上游测试（自动初筛）
- [x] [`7111951a4`](https://github.com/meta/astryx/commit/7111951a4) fix(BottomSheet): a scrim press dismisses only when it starts and ends on the scrim (#11589) (#11611)
  - 不适用：上游内部规范和架构文档、只改上游测试（自动初筛）
- [ ] [`2d2b019b1`](https://github.com/meta/astryx/commit/2d2b019b1) feat(DropdownMenu): a finger's open grows the menu out of its trigger (#8080)
  - 暂缓：#694 已做 Popover 一侧；剩 DropdownMenu 手指打开时从触发器长出（缺 rect morph，归动效任务）。触屏长出接受 isTouch、新增 holdUntilFirstFrame、从触发器的 settledBox 长出、细指针下不挡输入、保持挂在外层 [popover]，补测试；DropdownMenu 接入不在本任务文件范围
- [x] [`d83410490`](https://github.com/meta/astryx/commit/d83410490) fix(Text, Heading): the truncation tooltip adds no description, so the cut text is read once (#12653)
  - 已移植：[#696](https://github.com/astryx-vue/astryx-vue/pull/696)。截断提示的内容就是元素自己的文字，不再给它加 aria-describedby（由 Tooltip 的重复名称判断实现），改测试
- [x] [`3ad8639cc`](https://github.com/meta/astryx/commit/3ad8639cc) refactor(core): the remaining Reduce Motion script readers read a theme's reducedMotion 'always' (#13138)
  - 已移植：[#689](https://github.com/astryx-vue/astryx-vue/pull/689)。Dialog 的打开者位置读取同样认主题的 data-astryx-reduced-motion 标记，补测试
- [x] [`b29bc4d47`](https://github.com/meta/astryx/commit/b29bc4d47) fix(focus return): a layer that closes while focus moves from inside it to another control leaves focus there (#13555)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`c1edfa4d7`](https://github.com/meta/astryx/commit/c1edfa4d7) fix(Popover): a children-mode trigger attaches only when what it reads changes (#13155)
  - Vue 版已有：usePopover 的 bind 只在触发器元素变化时重新绑定，onUpdated 的同步不会反复挂监听
- [x] [`91a773ed0`](https://github.com/meta/astryx/commit/91a773ed0) test(AlertDialog): stamp test touches on the page clock (#13643)
  - 不适用：只改上游测试（自动初筛）
- [x] [`f2d42e7d2`](https://github.com/meta/astryx/commit/f2d42e7d2) test(Popover): the pageOrder Escape test reads its own status, not the page's shared live region (#13679)
  - 不适用：只改上游测试（自动初筛）
- [x] [`68c2907fa`](https://github.com/meta/astryx/commit/68c2907fa) fix(Tooltip): a trigger that appears under a still pointer opens no tooltip (#11831)
  - 已移植：[#696](https://github.com/astryx-vue/astryx-vue/pull/696)。鼠标到达触发器后等第一次移动才开始悬停计时，inputStream 加 holdMouseMoves 和 isMouseMove，补测试和中英文档
- [x] [`9d60dc5df`](https://github.com/meta/astryx/commit/9d60dc5df) fix(DropdownMenu, Popover): the forced-colors edge sits inside the surface, so a capped menu keeps its gutter (#13690)
  - 已移植：[#694](https://github.com/astryx-vue/astryx-vue/pull/694)。强制配色下 Popover 的边改成盒子内 1px outline，键盘聚焦时换成焦点环，补测试
- [x] [`5bf1e0adc`](https://github.com/meta/astryx/commit/5bf1e0adc) fix(core): names built from a node's text keep inline markup's words whole (#13710)
  - 不适用：只改上游测试（自动初筛）
- [x] [`44ac32b64`](https://github.com/meta/astryx/commit/44ac32b64) docs(Layer, Popover): no top layer without the Popover API (#13714)
  - 不适用：Vue 的 Popover 不用 Popover API，内容挂进 body 或对话框并 fixed 定位，没有那段说明描述的退化
- [x] [`2bfebe7bc`](https://github.com/meta/astryx/commit/2bfebe7bc) perf(Tooltip): the layer mounts at the tooltip's first show (#11916)
  - 已移植：[#696](https://github.com/astryx-vue/astryx-vue/pull/696)。Tooltip 和 InfoTip 的气泡首次显示才挂浮层，之前用同 id 的隐藏副本描述触发器，改测试
- [x] [`6d1ed2ed5`](https://github.com/meta/astryx/commit/6d1ed2ed5) test(Tooltip): cover the Escape-dismissed hover cases as regression tests (#11895) (#13752)
  - 不适用：只改上游测试（自动初筛）
- [x] [`cc1e69214`](https://github.com/meta/astryx/commit/cc1e69214) test(interaction-harness): waitForRest waits out its layer's input hold (#13731)
  - 不适用：只改上游测试（自动初筛）
- [x] [`932072f28`](https://github.com/meta/astryx/commit/932072f28) fix(Popover): a press does not shrink a control that an open popover points at (#13712)
  - 已移植：[#694](https://github.com/astryx-vue/astryx-vue/pull/694)。浮层打开期间锚点本身或包着它的可按控件按下不缩，浮层不再随按压挪动，补测试和中英文档
- [x] [`d3da5da25`](https://github.com/meta/astryx/commit/d3da5da25) perf(core): the breakpoint vocabulary has its own module (#13507)
  - 不适用：React 打包的断点模块拆分
- [x] [`f9f5f59af`](https://github.com/meta/astryx/commit/f9f5f59af) feat(lab): Tour takes its steps as data and the app names the active step (#13775)
  - 不适用：core 里只是给 lab Tour 的 React 组合加的内部选项（surfaceProps、surfaceRef、getInvoker），Vue 的锚点和触发器在显示时现读 ref
- [x] [`5f89e0fbf`](https://github.com/meta/astryx/commit/5f89e0fbf) fix(core): transform transitions land at once under reduced motion, from the setting or a theme (#13512)
  - 已移植：[#689](https://github.com/astryx-vue/astryx-vue/pull/689)。主题对所有人减少动效时 Dialog 直接出现、Drawer 和 Toast 的位移压到 0.01s，补 CSS 测试
- [x] [`988918d72`](https://github.com/meta/astryx/commit/988918d72) docs(Toast): a toast does not handle Escape; the topmost present layer receives it (#13812)
  - Vue 版已有：Vue 的 Toast 不处理 Escape，交给最上层
- [x] [`e23098c92`](https://github.com/meta/astryx/commit/e23098c92) fix(Tooltip): a wrapping Tooltip whose text repeats its trigger's name adds no description (#13817)
  - 已移植：[#696](https://github.com/astryx-vue/astryx-vue/pull/696)。纯文字提示和触发器名称相同时不加 aria-describedby，补测试和中英文档
- [x] [`8390901c4`](https://github.com/meta/astryx/commit/8390901c4) docs(overlay-dismissal): the FR9 gap line names Popover's and ContextMenu's plain-focus return (#13821)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`8dd2287f5`](https://github.com/meta/astryx/commit/8dd2287f5) spec(overlay-dismissal): a returning focus reveals a hidden Tab stop that fits the view, never another target (FR9, DEC-3) (#12360)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`312a4199c`](https://github.com/meta/astryx/commit/312a4199c) fix(focusReturn): a returning focus shows a Tab-stop opener the page scrolled out of view (FR9) (#13826)
  - 已移植：[#689](https://github.com/astryx-vue/astryx-vue/pull/689)。新增 revealReturnTarget，Dialog 归还焦点后把滚出视野的 Tab 停靠点打开者滚到最近的边，补测试
- [x] [`de0442286`](https://github.com/meta/astryx/commit/de0442286) docs(overlay-dismissal): a DropdownMenu's centred opener comes from its keyboard open, not the close; drop the false FR9 gap line (#13831)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`3ce6c7079`](https://github.com/meta/astryx/commit/3ce6c7079) fix(focusReturn): a returning focus shows a contenteditable or media Tab stop too, through the shared isTabStop (#13838)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`48ebdde89`](https://github.com/meta/astryx/commit/48ebdde89) docs(records): describe the system instead of temporary project status (#13846)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`f52bb8672`](https://github.com/meta/astryx/commit/f52bb8672) [Component Audit] Popover: keyboard, pointer, placement, and narrow-screen behavior is checked in a real browser (#12932)
  - 不适用：只改上游测试（自动初筛）
- [x] [`3c8f8ca5c`](https://github.com/meta/astryx/commit/3c8f8ca5c) fix(Popover, HoverCard): surfaces paint the theme's text color, not the browser's CanvasText (#11451)
  - Vue 版已有：popover.css 和 hover-card.css 已写主题前景色，不用浏览器的 CanvasText
- [x] [`af675d419`](https://github.com/meta/astryx/commit/af675d419) test(Popover): reset Popover audit evidence folder per run and per repeat (#13904) (#13916)
  - 不适用：只改上游测试（自动初筛）
- [x] [`e06191a4a`](https://github.com/meta/astryx/commit/e06191a4a) docs(Popover): shorten the default surface style comment in usePopover (#13921)
  - 不适用：只改注释
- [x] [`8f5ded1d7`](https://github.com/meta/astryx/commit/8f5ded1d7) fix(Lightbox): an open caption ending in a clipped inline-block keeps its lines as the window widens (#14059)
  - 不适用：Vue 的灯箱图注是纯文本，不会以 inline-block 结尾，也不按行网格摆放展开按钮
- [x] [`1544ba505`](https://github.com/meta/astryx/commit/1544ba505) fix(Lightbox): a zoom-out key pressed during a pan or pinch runs when the gesture ends (#14084)
  - 已移植：[#689](https://github.com/astryx-vue/astryx-vue/pull/689)。平移或捏合途中按下的缩小键等松手再缩回适应大小，补测试
- [x] [`e7c234991`](https://github.com/meta/astryx/commit/e7c234991) chore(lint): a11y specs attach their reports, and no-console errors (#13888)
  - 不适用：只改上游测试（自动初筛）
- [x] [`d2f371f8b`](https://github.com/meta/astryx/commit/d2f371f8b) test(Lightbox): WebKit's busy zoom proof judges every frame its cast can resolve (#14112)
  - 不适用：上游内部规范和架构文档、只改上游测试（自动初筛）
- [x] [`cf34d2ef5`](https://github.com/meta/astryx/commit/cf34d2ef5) fix(Toast): a toast dismissed while it opens leaves the stack (#14132)
  - 已移植：[#689](https://github.com/astryx-vue/astryx-vue/pull/689)。进场前被关掉的 Toast 行上没有收起过渡时立即出栈，补测试
- [x] [`d40cac5fb`](https://github.com/meta/astryx/commit/d40cac5fb) test(Tooltip): each case starts with the popover shims and the keyboard modality (#14099)
  - 不适用：只改上游测试（自动初筛）
- [x] [`023dd1c18`](https://github.com/meta/astryx/commit/023dd1c18) test(Popover, CodeBlock): the file's popover and clipboard stubs hold in any test order (#14122)
  - 不适用：只改上游测试（自动初筛）
- [x] [`a92c1cefc`](https://github.com/meta/astryx/commit/a92c1cefc) fix(Dialog): an autoFocus field in the open commit is not recorded as the opener, when an HTML opener had focus in the same document (#14058)
  - Vue 版已有：Dialog 在 showModal 之前读取打开者，关着的 dialog 里的控件拿不到焦点，不会被记成打开者
- [x] [`7aa6e8a03`](https://github.com/meta/astryx/commit/7aa6e8a03) spec(AST-143): runtime checks need a named reason; diagnostics stay out of production (#14102)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`e0fa0822d`](https://github.com/meta/astryx/commit/e0fa0822d) perf(Toast): the fallback viewport creates its React root with a static react-dom/client import (#14239)
  - 不适用：React 的 react-dom/client 导入方式
- [x] [`323ac4d7c`](https://github.com/meta/astryx/commit/323ac4d7c) revert(Dialog): drop the development stand-in for a missing onOpenChange; the props stay typed required (#14096)
  - 不适用：撤回 7dfa42821 的开发期替身，净变化为零

## 在线演练场同步更新（area:docs）

### v0.7.18

- [x] [`3d565b2a3`](https://github.com/meta/astryx/commit/3d565b2a3) perf(docsite): the home page loads only the fonts that it draws (#13770)
  - 不适用：上游文档站演练场首页字体加载优化，只服务上游文档站
- [x] [`3b877dbb2`](https://github.com/meta/astryx/commit/3b877dbb2) fix(theme): text fields and checkbox and radio boxes get an edge at 3:1 (#11658)
  - Vue 版已有：已由 #714 移植（--color-border-control 角色）
- [x] [`ce1d63d12`](https://github.com/meta/astryx/commit/ce1d63d12) chore(docsite): format eight files the docs-lane check flags (#14259)
  - 不适用：上游文档站格式化，只服务上游文档站检查

## 发布与包说明（area:release）

### v0.7.18

- [x] [`c701ba428`](https://github.com/meta/astryx/commit/c701ba428) spec(release): admit unpublished owner recuts (#13081)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`08a1c09ee`](https://github.com/meta/astryx/commit/08a1c09ee) chore: land batch 135 (1 pull requests) (#13221)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`8ce4a965c`](https://github.com/meta/astryx/commit/8ce4a965c) chore: land batch 172 (5 pull requests) (#13559)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`8646d92e6`](https://github.com/meta/astryx/commit/8646d92e6) docs: distinguish contributor Node from the CLI minimum (#12612)
  - Vue 版已有：Vue README 里贡献者与 CLI 的 Node 下限相同（22.18+），没有 .nvmrc，无需区分
- [x] [`cd18d28b9`](https://github.com/meta/astryx/commit/cd18d28b9) Update license badge link in README.md (#13732)
  - 不适用：上游 README 的 npm 许可证徽章链接，Vue README 用静态 MIT 徽章

## 富文本编辑器（area:richtext）

### v0.7.18

- [x] [`dbc4d8d1c`](https://github.com/meta/astryx/commit/dbc4d8d1c) fix(Field): label, description and status text, the status tooltip included, keep their written order on right-to-left pages (#11220)
  - 不适用：只改上游测试（自动初筛）
- [x] [`424064441`](https://github.com/meta/astryx/commit/424064441) chore: land batch 162 (7 pull requests) (#13503)
  - 已移植：[#727](https://github.com/astryx-vue/astryx-vue/pull/727)。富文本工具栏图标按 richtext 键先取主题 icons 再用内置图形的说明补进中英文档；Vue 没有 registerIcons 注册表这一层
- [x] [`2bfebe7bc`](https://github.com/meta/astryx/commit/2bfebe7bc) perf(Tooltip): the layer mounts at the tooltip's first show (#11916)
  - 不适用：只改上游测试（自动初筛）
- [x] [`82b601816`](https://github.com/meta/astryx/commit/82b601816) [Component Audit] RichTextEditorToolbar: the divider before extra toolbar controls shows again (#13786)
  - Vue 版已有：尾部插槽前的分隔线一直带 astryx-richtext-toolbar__divider 拉伸类，#727 在测试里加断言守住
- [x] [`331146027`](https://github.com/meta/astryx/commit/331146027) chore(richtext): close the base-props and ref-name lint backlog (#13885)
  - 不适用：只改 React useRef 变量命名以过 lint，Vue 无对应
- [x] [`8a99abbaf`](https://github.com/meta/astryx/commit/8a99abbaf) test(RichTextEditor): stub Range rects for the whole file, so a case that focuses the editor through a dialog does not throw in any order (#14118)
  - 不适用：只改上游测试（自动初筛）
- [x] [`4a12de940`](https://github.com/meta/astryx/commit/4a12de940) docs(RichTextEditor): the Markdown helpers create no DOM; apps parsing untrusted HTML with @lexical/headless/dom override happy-dom to 21.0.4+ (#14172)
  - 已移植：[#727](https://github.com/astryx-vue/astryx-vue/pull/727)。中英文档补 Markdown 工具不建 DOM、自行用 withDOM 解析不可信 HTML 时把 happy-dom 升到 21.0.4 以上
- [x] [`0244bc1bf`](https://github.com/meta/astryx/commit/0244bc1bf) [Component Audit] RichTextView: labelled read-only fields use the editor, and failed values are tested (split from #13829) (#14204)
  - 已移植：[#727](https://github.com/astryx-vue/astryx-vue/pull/727)。文档说明带标签的只读字段用 RichTextEditor is-read-only；补后换值用未注册节点的测试并修好 Vue 版未捕获的解析异常
- [x] [`1874dc6eb`](https://github.com/meta/astryx/commit/1874dc6eb) feat(RichTextView): ref reaches the view root; close richtext's require-ref-prop lint backlog (#13882)
  - 已移植：[#727](https://github.com/astryx-vue/astryx-vue/pull/727)。RichTextView 用 defineExpose({ element }) 暴露根元素，显示 errorFallback 时也一样，补测试和中英文档

## 快捷搜索与命令面板（area:core）

### v0.7.18

- [x] [`5521d250c`](https://github.com/meta/astryx/commit/5521d250c) chore: land batch 101 (1 pull requests) (#13064)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`938dbc46e`](https://github.com/meta/astryx/commit/938dbc46e) chore: land batch 112 (1 pull requests) (#13110)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`ffd00b388`](https://github.com/meta/astryx/commit/ffd00b388) fix(PowerSearch): the popover token reads its value in the provider locale (#13131)
  - Vue 版已有：已由 #720 移植（createListFormatter、标签值按语言列表连接、相对日期读选项文字）
- [x] [`3d313c666`](https://github.com/meta/astryx/commit/3d313c666) chore: land batch 139 (2 pull requests) (#13258)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`67b821f39`](https://github.com/meta/astryx/commit/67b821f39) [Component Audit] PowerSearch: docs describe each prop once and correctly, and name the field's parts (#13094)
  - 已移植：[#724](https://github.com/astryx-vue/astryx-vue/pull/724)。PowerSearch 中英文档补结构说明、改写 menuWidth 和 components 说明；menuWidth 菜单不再窄于输入框，补测试
- [x] [`ec22ee55c`](https://github.com/meta/astryx/commit/ec22ee55c) chore: land batch 148 (1 pull requests) (#13407)
  - Vue 版已有：Vue 的 PowerSearch 文档没有语义图标名措辞，Icon 等的改写已由别的 PR 完成
- [x] [`feba1948e`](https://github.com/meta/astryx/commit/feba1948e) fix(PowerSearch): a sheet step change moves focus and speaks from its handler (#13391)
  - 已移植：[#724](https://github.com/astryx-vue/astryx-vue/pull/724)。React Effect 改写不适用；其中关闭后不再回到关闭前点名的行一点已移植：取消创建后整体关闭弹层焦点回触发器，补测试
- [x] [`5d7ae4c1a`](https://github.com/meta/astryx/commit/5d7ae4c1a) chore: land batch 165 (2 pull requests) (#13541)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`7111951a4`](https://github.com/meta/astryx/commit/7111951a4) fix(BottomSheet): a scrim press dismisses only when it starts and ends on the scrim (#11589) (#11611)
  - 不适用：只改上游测试（自动初筛）
- [x] [`c552976d9`](https://github.com/meta/astryx/commit/c552976d9) chore: land batch 184 (1 pull requests) (#13596)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`68c2907fa`](https://github.com/meta/astryx/commit/68c2907fa) fix(Tooltip): a trigger that appears under a still pointer opens no tooltip (#11831)
  - 不适用：只改上游测试（自动初筛）
- [x] [`2bfebe7bc`](https://github.com/meta/astryx/commit/2bfebe7bc) perf(Tooltip): the layer mounts at the tooltip's first show (#11916)
  - 不适用：只改上游测试（自动初筛）
- [x] [`5b0948efa`](https://github.com/meta/astryx/commit/5b0948efa) perf(DateRangeInput): the popover's Calendar loads on the field's first intent, not with the page (#13808)
  - 不适用：只改上游测试（自动初筛）
- [x] [`4dd9b9b53`](https://github.com/meta/astryx/commit/4dd9b9b53) fix(PowerSearch): a date range token shows the days it covers (#13796)
  - 已移植：[#724](https://github.com/astryx-vue/astryx-vue/pull/724)。日期区间标签、无障碍名、弹层筛选行和删除播报读作覆盖的日子，服务端与水合前带现在或相对端的区间读日期范围，补测试
- [x] [`6df0cb18d`](https://github.com/meta/astryx/commit/6df0cb18d) fix(CommandPalette): a close by any route ends its pending search (#14140)
  - Vue 版已有：CommandPalette 关闭时 isOpen 监听调用 results.cancel 并清空查询，补回归测试
- [x] [`4d0a3d823`](https://github.com/meta/astryx/commit/4d0a3d823) test(CommandPalette): the tests settle inside act and print no warnings (#14184)
  - 不适用：只改上游测试（自动初筛）
- [x] [`4d07b8af3`](https://github.com/meta/astryx/commit/4d07b8af3) spec(BottomSheet): an owner holds a sheet at its peek with isClosePending (#14171)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`85ebe3125`](https://github.com/meta/astryx/commit/85ebe3125) feat(Typeahead, Tokenizer): open on a package-internal opening query (#14159)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [ ] [`9064cbb97`](https://github.com/meta/astryx/commit/9064cbb97) feat(PowerSearch): an operator opts into value-only matches in the typeahead (#14163)
  - 暂缓：PowerSearch 仅值匹配在 Vue 版完全没有（搜索源的值匹配加载、值匹配排序、编辑器接入约 1900 行），复判时单独做
- [x] [`35e92a8a1`](https://github.com/meta/astryx/commit/35e92a8a1) spec(PowerSearch): the sheet's value-only matches follow incremental search results (#14185)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [ ] [`b5e771e5e`](https://github.com/meta/astryx/commit/b5e771e5e) feat(PowerSearch): list value-only matches in the sheet's content search (#14170)
  - 暂缓：弹层内容搜索里列出仅值匹配，依赖 9064cbb97 的整套仅值匹配设施，复判时单独做

## 勾选与开关（area:core）

### v0.7.18

- [x] [`35bda7f8f`](https://github.com/meta/astryx/commit/35bda7f8f) fix(core): five components' assembled built-in text follows the locale (#13132)
  - 已移植：[#718](https://github.com/astryx-vue/astryx-vue/pull/718)。Slider 范围文字值走新文案 slider.rangeValue（en.json 加键、upstreamMap 映射、内置中英），补测试；numberParser 的 formatPercent 只服务 ProgressBar，归 i18n 任务
- [x] [`dbc4d8d1c`](https://github.com/meta/astryx/commit/dbc4d8d1c) fix(Field): label, description and status text, the status tooltip included, keep their written order on right-to-left pages (#11220)
  - 不适用：只改上游测试（自动初筛）
- [x] [`123c39fed`](https://github.com/meta/astryx/commit/123c39fed) fix(SegmentedControl): a segment grows with its label when the text grows past it (#12457)
  - 已移植：[#718](https://github.com/astryx-vue/astryx-vue/pull/718)。SegmentedControlItem 三档高度改为 max(尺寸, 1lh)，大字号下随文字长高，补 CSS 测试；Neutral 主题包一行在 #714
- [x] [`ec22ee55c`](https://github.com/meta/astryx/commit/ec22ee55c) chore: land batch 148 (1 pull requests) (#13407)
  - 已移植：[#721](https://github.com/astryx-vue/astryx-vue/pull/721)。Switch、NumberInput、TextArea、TextInput 中英文档的“语义图标名”改为“内置含义”；CheckboxInput、Field、FieldLabel 的 Vue 文档没有这句
- [x] [`b9a33333e`](https://github.com/meta/astryx/commit/b9a33333e) test(Switch): P14's jump check measures a catch-up after a frame stall across the stall (#13261)
  - 不适用：只改上游测试（自动初筛）
- [x] [`b6ba5ee38`](https://github.com/meta/astryx/commit/b6ba5ee38) fix(Slider): a text value reserves room for its longest value, so a numeric track keeps its length (#12496)
  - 已移植：[#718](https://github.com/astryx-vue/astryx-vue/pull/718)。文字值 Slider 按最长值（200 步内逐个格式化，超过取两端和各进一步，加上 max）留 min-inline-size 并贴末端，轨道长度不随值变，补测试和中英文档
- [x] [`425b81087`](https://github.com/meta/astryx/commit/425b81087) fix(core): on a right-to-left page, a cut Latin label keeps its start in Button, SegmentedControl and a plain-text Table heading (#13413)
  - 已移植：[#704](https://github.com/astryx-vue/astryx-vue/pull/704)。SegmentedControl 截短标签按文字方向保留开头已由 #704 完成
- [x] [`6366281e8`](https://github.com/meta/astryx/commit/6366281e8) test(Switch): P14 counts frame stalls and fails on more than two (#13514)
  - 不适用：只改上游测试（自动初筛）
- [x] [`dd1db77d8`](https://github.com/meta/astryx/commit/dd1db77d8) [Component Audit] RadioList: docs name the parts and props it really has, and tests guard its labels, entry focus and form values (#13564)
  - 已移植：[#718](https://github.com/astryx-vue/astryx-vue/pull/718)。RadioList 部位说明改为分组标签、说明、选项、状态消息（中英 anatomy）；controlClass 文档本来就指 radiogroup
- [x] [`38ea12773`](https://github.com/meta/astryx/commit/38ea12773) perf(Switch): read no computed style at mount (#13480)
  - 已移植：[#718](https://github.com/astryx-vue/astryx-vue/pull/718)。开关挂载时不读计算样式：书写方向、主题拇指尺寸、淡变层颜色推迟到第一次使用，补测试
- [x] [`79c2de4af`](https://github.com/meta/astryx/commit/79c2de4af) fix(Button, SegmentedControl, Table, Outline, Chat, TopNav): a cut label in one script takes its direction, so a Hebrew or Arabic label keeps its start on a left-to-right page (#13624)
  - 已移植：[#704](https://github.com/astryx-vue/astryx-vue/pull/704)。SegmentedControl 单一文字截短标签取自己方向已由 #704 完成
- [x] [`c00904601`](https://github.com/meta/astryx/commit/c00904601) test(Switch): every screencast proof reports its unscripted frame stalls beside its neighbours' (#13635)
  - 不适用：只改上游测试（自动初筛）
- [x] [`04f0e4b7b`](https://github.com/meta/astryx/commit/04f0e4b7b) [Component Audit] RadioListItem: docs place start content correctly, and tests guard its click routing and row props (#13661)
  - Vue 版已有：Vue 的 RadioListItem 没有 startContent 和 ref 属性，文档没有放错位置的说法
- [x] [`f2a31d295`](https://github.com/meta/astryx/commit/f2a31d295) fix(RadioList): a group disabled without a reason keeps its radios in the tab order with aria-disabled (#13670)
  - 已移植：[#718](https://github.com/astryx-vue/astryx-vue/pull/718)。整组禁用时单选项不论有无原因都带 aria-disabled 留在 Tab 顺序、选择被拦；单独禁用的项用原生 disabled 且不被组原因描述，RadioList 与 RadioGroup 一起改，补测试和中英文档
- [x] [`68c2907fa`](https://github.com/meta/astryx/commit/68c2907fa) fix(Tooltip): a trigger that appears under a still pointer opens no tooltip (#11831)
  - 不适用：只改上游测试（自动初筛）
- [x] [`2bfebe7bc`](https://github.com/meta/astryx/commit/2bfebe7bc) perf(Tooltip): the layer mounts at the tooltip's first show (#11916)
  - Vue 版已有：Slider、Switch、CheckboxInput、InputGroup 的禁用原因是 VisuallyHidden 加传送到 body 的 ButtonTooltip，描述总能解析、不占组内兄弟位；Tooltip 首次显示才挂浮层已由 #696 完成
- [x] [`6b4ecb50a`](https://github.com/meta/astryx/commit/6b4ecb50a) perf(core): the scroll hooks, TabList and SegmentedControl read no layout as they mount (#13387)
  - 已移植：[#718](https://github.com/astryx-vue/astryx-vue/pull/718)。SegmentedControl 挂载时不量布局不建动画器：跳过 observeResize 订阅时的同步回报，选中块在尺寸观察器第一次通知时落位，动画器首次动起来才建，补测试
- [x] [`0dda0820f`](https://github.com/meta/astryx/commit/0dda0820f) perf(ToggleButton): a standalone toggle reads its group without loading the group's press tracking (#12150)
  - 已移植：[#695](https://github.com/astryx-vue/astryx-vue/pull/695)。组跟踪标记已搬到 composables/internal/pressGroupItem.ts，ToggleButton 从这里导入
- [x] [`5f89e0fbf`](https://github.com/meta/astryx/commit/5f89e0fbf) fix(core): transform transitions land at once under reduced motion, from the setting or a theme (#13512)
  - 已移植：[#718](https://github.com/astryx-vue/astryx-vue/pull/718)。主题 data-astryx-reduced-motion 下开关拇指和轨道颜色直接到位、转圈停下（系统设置早已如此），分段控件颜色过渡补同样规则，补 CSS 测试
- [x] [`b0048ac16`](https://github.com/meta/astryx/commit/b0048ac16) [Component Audit] SegmentedControl: an app focus handler no longer turns off arrow selection or the keyboard hint (#13893)
  - 已移植：[#718](https://github.com/astryx-vue/astryx-vue/pull/718)。调用方 focusin 处理调用 preventDefault 不再关掉 Tab 落脚点同步、禁用原因提示和焦点即选中，补测试和中英文档
- [x] [`41ea1657c`](https://github.com/meta/astryx/commit/41ea1657c) docs(specs): Slider lists the input-fields family that binds it (#13896)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`72b110275`](https://github.com/meta/astryx/commit/72b110275) docs(specs): Slider's relationships name the input-fields clauses that bind it (#13903)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`66899e72e`](https://github.com/meta/astryx/commit/66899e72e) test: a failed request in a spec reports its first line and status (#13905)
  - 不适用：只改上游测试（自动初筛）
- [x] [`dc30bfe03`](https://github.com/meta/astryx/commit/dc30bfe03) chore(lint): fix curly's warnings and make it a strict-mode error (#13887)
  - 不适用：只改上游测试（自动初筛）
- [x] [`5b74d40a7`](https://github.com/meta/astryx/commit/5b74d40a7) docs(specs): Slider's record states where container* takes effect (#13913)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`9389d3451`](https://github.com/meta/astryx/commit/9389d3451) test(SegmentedControl): cover disabled input, disabled dimming and the listener budget (#13925)
  - 不适用：上游内部规范和架构文档、只改上游测试（自动初筛）
- [x] [`f17ff34f6`](https://github.com/meta/astryx/commit/f17ff34f6) [Component Audit] SegmentedControlItem: each segment's state, paint and size are checked in a real browser (#13961)
  - 已移植：[#718](https://github.com/astryx-vue/astryx-vue/pull/718)。SegmentedControlItem 的 isDisabled 中英文档补“已选中的禁用段保留控件的 Tab 停靠点”（行为 Vue 版已有）
- [x] [`a9c161f35`](https://github.com/meta/astryx/commit/a9c161f35) test(SegmentedControl): cover the disabled-reason tooltip in the resource budget (#13986)
  - 不适用：只改上游测试（自动初筛）
- [x] [`60e5e2149`](https://github.com/meta/astryx/commit/60e5e2149) fix(core): disabled SegmentedControl, DateInput and DateTimeInput run no caller handler but focus and blur (#13940)
  - 已移植：[#718](https://github.com/astryx-vue/astryx-vue/pull/718)。禁用的 SegmentedControl 和禁用分段除聚焦失焦外不运行调用方处理（含 keydown），用 withholdCallerHandlers，补测试和中英文档
- [x] [`e7c234991`](https://github.com/meta/astryx/commit/e7c234991) chore(lint): a11y specs attach their reports, and no-console errors (#13888)
  - 不适用：只改上游测试（自动初筛）
- [x] [`86d39a90b`](https://github.com/meta/astryx/commit/86d39a90b) fix(Button, IconButton, ToggleButton): a held Enter key is one press (#9997)
  - 不适用：只改上游测试（自动初筛）
- [x] [`4368cfe46`](https://github.com/meta/astryx/commit/4368cfe46) [Component Audit] Slider: docs say when onChange and onChangeEnd fire and that a disabled thumb stays focusable (#14207)
  - 已移植：[#718](https://github.com/astryx-vue/astryx-vue/pull/718)。禁用滑块拇指不论有无 disabledMessage 都保持可聚焦（aria-disabled，同上游 tabIndex 0）；change、changeEnd、disabledMessage 中英文档按上游重写

## 选择器家族（area:core）

### v0.7.18

- [x] [`35bda7f8f`](https://github.com/meta/astryx/commit/35bda7f8f) fix(core): five components' assembled built-in text follows the locale (#13132)
  - 已移植：[#709](https://github.com/astryx-vue/astryx-vue/pull/709)。MultiSelector 部分：labels 触发器按语言列表连接、+N 作最后一项由 #704 完成；本 PR 补 en.json 的 multiSelector.overflowCount 键、upstreamMap 映射到 multiSelector.more，并让 +N 按数字格式（+1,234），补测试
- [x] [`dbc4d8d1c`](https://github.com/meta/astryx/commit/dbc4d8d1c) fix(Field): label, description and status text, the status tooltip included, keep their written order on right-to-left pages (#11220)
  - 已移植：[#704](https://github.com/astryx-vue/astryx-vue/pull/704)。Selector、MultiSelector 状态提示文字隔离方向由 #704 完成（FieldInfoTip 由 #691），本族无其余改动；Tokenizer 只改了测试
- [x] [`b1e0fe93b`](https://github.com/meta/astryx/commit/b1e0fe93b) docs(core): prop types name only types the package exports (#12337)
  - 已移植：[#709](https://github.com/astryx-vue/astryx-vue/pull/709)。Selector 文档 options 类型从 SelectorOption[] 改为实际导出的 SelectorEntry[]，并写明对象、字符串、分组三种（中英）
- [x] [`ec22ee55c`](https://github.com/meta/astryx/commit/ec22ee55c) chore: land batch 148 (1 pull requests) (#13407)
  - 已移植：[#709](https://github.com/astryx-vue/astryx-vue/pull/709)。Typeahead 的 startIcon、SelectorOption 的 icon 文档改说“内置含义”（中英），SelectorOption icon 类型补上图标组件；Selector、MultiSelector、Tokenizer、ComplexSelector 的 Vue 文档没有“语义图标名”的措辞
- [x] [`17fd06b97`](https://github.com/meta/astryx/commit/17fd06b97) fix(MultiSelector): the labels trigger keeps labels in two directions in order (#13244)
  - 已移植：[#704](https://github.com/astryx-vue/astryx-vue/pull/704)。MultiSelector labels 触发器每个标签和 +N 各自隔离方向，按语言列表连接，见 #704
- [x] [`7111951a4`](https://github.com/meta/astryx/commit/7111951a4) fix(BottomSheet): a scrim press dismisses only when it starts and ends on the scrim (#11589) (#11611)
  - 不适用：只改上游测试（自动初筛）
- [x] [`2c3b7cab2`](https://github.com/meta/astryx/commit/2c3b7cab2) docs: repair links to the search prop specification (#13471)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`68c2907fa`](https://github.com/meta/astryx/commit/68c2907fa) fix(Tooltip): a trigger that appears under a still pointer opens no tooltip (#11831)
  - 不适用：只改上游测试（自动初筛）
- [x] [`72d06aa61`](https://github.com/meta/astryx/commit/72d06aa61) fix(Typeahead): Enter selects nothing before the typed text is searched (#13707)
  - 已移植：[#706](https://github.com/astryx-vue/astryx-vue/pull/706)。useAsyncSource 记下当前行回答的查询（itemsQuery），Typeahead/Tokenizer/PowerSearch 回车在行不是当前文字的结果时不选；太短不搜的文字照常创建，补测试和中英文档
- [x] [`2bfebe7bc`](https://github.com/meta/astryx/commit/2bfebe7bc) perf(Tooltip): the layer mounts at the tooltip's first show (#11916)
  - Vue 版已有：本族文件只改测试和 statusTooltip 的 aria-describedby 空串；Vue 的 FieldInfoTip 挂载即渲染、描述总能解析，Tooltip 首次显示才挂浮层已由 #696 完成
- [x] [`932072f28`](https://github.com/meta/astryx/commit/932072f28) fix(Popover): a press does not shrink a control that an open popover points at (#13712)
  - Vue 版已有：Vue 的 Selector、MultiSelector、ComplexSelector 触发器没有按压缩放，浮层打开时锚点不会缩；Popover 一侧由 #694 完成
- [x] [`c5176c1c4`](https://github.com/meta/astryx/commit/c5176c1c4) perf(core): load the Selector bottom-sheet frame on demand (#12018) (#12075)
  - 已移植：[#705](https://github.com/astryx-vue/astryx-vue/pull/705)。Selector、MultiSelector 改用 LazyBottomSheet，呈现为底部弹层时挂载后预加载，见 #705
- [x] [`5f89e0fbf`](https://github.com/meta/astryx/commit/5f89e0fbf) fix(core): transform transitions land at once under reduced motion, from the setting or a theme (#13512)
  - 已移植：[#709](https://github.com/astryx-vue/astryx-vue/pull/709)。系统减少动效时三种选择器箭头本来就不过渡；补上主题 reducedMotion 标记（data-astryx-reduced-motion）下 Selector、MultiSelector、ComplexSelector 箭头直接转到位，补 CSS 测试
- [ ] [`73ca17f5c`](https://github.com/meta/astryx/commit/73ca17f5c) fix(Selector, MultiSelector): the highlight keys are held back while a sheet open waits to load (#13843)
  - 暂缓：依赖 #705（底部弹层按需加载）带来的“打开等加载”窗口，main 上还没有；#705 合入后在 isListShown 为假时拦下方向键、Home/End、PageUp/PageDown（grid 里含左右键）
- [x] [`033e53f3d`](https://github.com/meta/astryx/commit/033e53f3d) fix(Selector, MultiSelector): an empty popup is a named group, not a listbox (#12087)
  - 已移植：[#709](https://github.com/astryx-vue/astryx-vue/pull/709)。Selector、MultiSelector 没有可显示的选项时弹出层是以标签命名的 group（MultiSelector 同时去掉 aria-multiselectable），空状态文字去掉 role=presentation 作为内容，加载中仍是 listbox，补测试和中英文档
- [x] [`45274c7e9`](https://github.com/meta/astryx/commit/45274c7e9) docs(Selector, MultiSelector): the empty group is named as its listbox is, and the announcement hook's example is the empty popup (#13874)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`e704e5853`](https://github.com/meta/astryx/commit/e704e5853) [Component Audit] MultiSelector: docs list every prop and the keys it follows (#11868)
  - 已移植：[#709](https://github.com/astryx-vue/astryx-vue/pull/709)。MultiSelector 补 labelTooltip 属性（Field 标签末尾信息提示，组内和 trigger 插槽不生效），文档写明 APG combobox 模式和按键、要给 label，中英 props 表补 labelTooltip
- [x] [`03560dc9d`](https://github.com/meta/astryx/commit/03560dc9d) docs(MultiSelector): ref says 'not read-only'; the 320 px audit case measures reflow (#13936)
  - 已移植：[#709](https://github.com/astryx-vue/astryx-vue/pull/709)。文档写明只读时搜索框不承担 combobox，Vue 的 hasSearchRole 本来就是 searchable 且非只读；320px 审计用例属上游测试设施
- [x] [`2f86febea`](https://github.com/meta/astryx/commit/2f86febea) test(MultiSelector): delegated theming owners (FR4) and one panel tree in the popover and the sheet (FR5) (#13939)
  - 不适用：上游内部规范和架构文档、只改上游测试（自动初筛）
- [x] [`a816d1aac`](https://github.com/meta/astryx/commit/a816d1aac) [Component Audit] Selector: docs name the combobox pattern and its keys, and the ref and clear focus are described as they work (#14033)
  - 已移植：[#709](https://github.com/astryx-vue/astryx-vue/pull/709)。Selector 文档写明 APG select-only combobox 角色、searchable 非只读时搜索框是 combobox；清除改为键盘按下焦点回触发器、指针按下不抢焦点（原来焦点会丢到 body），补测试和中英文档
- [x] [`d6154ba51`](https://github.com/meta/astryx/commit/d6154ba51) [Component Audit] SelectorOption: docs describe the inline layout, and tests and a story cover end content and layouts (#14036)
  - 不适用：Vue 的 SelectorOption 是选项数据类型不是组件，没有 layout（stacked/inline）和 renderValue 用法，文档与测试只关系到上游的 SelectorOption 组件
- [x] [`f07a6a2d6`](https://github.com/meta/astryx/commit/f07a6a2d6) feat(SelectorOption): the ref and DOM props reach the row; the option row and Item keep the props they own (#14051)
  - 不适用：上游 SelectorOption 组件把 ref 和 DOM 属性落到行上；Vue 的 SelectorOption 是数据对象，行由 option 插槽渲染，没有对应组件
- [x] [`750d41030`](https://github.com/meta/astryx/commit/750d41030) test(SelectorOption): the caller's xstyle applies after the row's base reset (ORD2) (#14052)
  - 不适用：上游内部规范和架构文档、只改上游测试（自动初筛）
- [x] [`373adc53f`](https://github.com/meta/astryx/commit/373adc53f) docs(SelectorOption): a caller id lands on the content row, not on the option the listbox announces (#14060)
  - 不适用：说明上游 SelectorOption 组件上调用方 id 落在内容行；Vue 没有这个组件，option 插槽内容由调用方自己渲染
- [x] [`128656e8b`](https://github.com/meta/astryx/commit/128656e8b) test(Selector, MultiSelector): each sheet-load case starts from a frame no case has loaded, so the cases pass in any order (#14061)
  - 不适用：只改上游测试（自动初筛）
- [x] [`147b858e3`](https://github.com/meta/astryx/commit/147b858e3) test(Selector): the reason-tooltip keyboard case states that Tab focus is focus-visible, so it passes in any order (#14063)
  - 不适用：只改上游测试（自动初筛）
- [ ] [`d832b842d`](https://github.com/meta/astryx/commit/d832b842d) fix(Selector, MultiSelector): a typed letter keeps a held sheet open at its opening option (#14057)
  - 暂缓：依赖 #705 的“打开等加载”窗口，main 上还没有；#705 合入后让窗口期内键入字母不改高亮、底部弹层停在打开时的选项
- [x] [`e7c234991`](https://github.com/meta/astryx/commit/e7c234991) chore(lint): a11y specs attach their reports, and no-console errors (#13888)
  - 不适用：只改上游测试（自动初筛）
- [x] [`b05e2e33a`](https://github.com/meta/astryx/commit/b05e2e33a) fix(MultiSelector): the trigger grows with a larger text size instead of holding a fixed height (#13937)
  - 已移植：[#709](https://github.com/astryx-vue/astryx-vue/pull/709)。MultiSelector 触发器改用 Selector 同款行盒：高度取 size token 与“一行加边框”的较大者，行高封顶、上下内边距补齐；ghost、secondary 与 InputGroup 内行高不封顶、组内无上下内边距；Selector 的 ghost、secondary 也改为不封顶行高，补 CSS 测试
- [x] [`4d07b8af3`](https://github.com/meta/astryx/commit/4d07b8af3) spec(BottomSheet): an owner holds a sheet at its peek with isClosePending (#14171)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [ ] [`85ebe3125`](https://github.com/meta/astryx/commit/85ebe3125) feat(Typeahead, Tokenizer): open on a package-internal opening query (#14159)
  - 暂缓：包内的 opening query（无公开 API），上游 v0.7.18 只有 PowerSearch 的 value-only 匹配（9064cbb97、b5e771e5e）用它，Vue 还没有那两项；单独移植没有用户可见变化，随它们一起做
- [x] [`2d599be7c`](https://github.com/meta/astryx/commit/2d599be7c) fix(MultiSelector): preserve read-only caller trigger semantics (#11484)
  - 已移植：[#709](https://github.com/astryx-vue/astryx-vue/pull/709)。MultiSelector trigger 插槽在只读时给 role=combobox、aria-readonly、aria-expanded=false、以 label（或调用方 aria-label/labelledby）命名、aria-describedby 指向隐藏的“只读”文字，不再带 aria-haspopup/aria-controls，补测试和中英文档
- [x] [`3b877dbb2`](https://github.com/meta/astryx/commit/3b877dbb2) fix(theme): text fields and checkbox and radio boxes get an edge at 3:1 (#11658)
  - Vue 版已有：Tokenizer、Selector、MultiSelector 的字段边框读共用的 --astryx-input-border，3:1 控件边框角色本身归主题任务（同一提交在 theme 清单里）统一处理，本族不需单独改
- [x] [`2246f59a0`](https://github.com/meta/astryx/commit/2246f59a0) fix(MultiSelector): after keyboard input, the active option draws the focus ring (#12258)
  - Vue 版已有：MultiSelector 已用 notePointerMove 与 data-keyboard-highlight 区分指针和键盘，键盘输入后高亮项画焦点环；Vue 的 Selector 悬停不移动高亮
- [x] [`9de1dd4e4`](https://github.com/meta/astryx/commit/9de1dd4e4) docs(MultiSelector): the verification map names the read-only test by its current title (#14258)
  - 不适用：上游内部规范和架构文档（自动初筛）

## 数据表格（area:core）

### v0.7.18

- [x] [`77a11ae0d`](https://github.com/meta/astryx/commit/77a11ae0d) docs(Table): on a phone, floors scroll sideways; a List below a breakpoint reads better (#13072)
  - 已移植：[#688](https://github.com/astryx-vue/astryx-vue/pull/688)。Table 文档补上列宽下限超过屏幕时手机上横向滚动、手机为主的页面在断点下改用 List，用 CSS display 切换（中英）
- [x] [`b9329f65a`](https://github.com/meta/astryx/commit/b9329f65a) chore: land batch 110 (1 pull requests) (#13101)
  - 已移植：[#688](https://github.com/astryx-vue/astryx-vue/pull/688)。文档改为状态列用 StatusDot 配 Text，新增「避免每格一个实心 Badge」，renderCell 注释同步
- [x] [`4a1bc36c4`](https://github.com/meta/astryx/commit/4a1bc36c4) chore: land batch 114 (1 pull requests) (#13113)
  - 已移植：[#688](https://github.com/astryx-vue/astryx-vue/pull/688)。断点取主题 md（默认 768px，@media (not (min-width: 768px))），列宽下限只是最小值，中文同步写
- [x] [`9a11c3ca1`](https://github.com/meta/astryx/commit/9a11c3ca1) perf(Table): pinned offsets are computed once per column list, not once per cell (#11893)
  - 已移植：[#688](https://github.com/astryx-vue/astryx-vue/pull/688)。useTableStickyColumns 按列数组缓存固定列偏移，一次渲染只算一次，补测试
- [x] [`95e6dea44`](https://github.com/meta/astryx/commit/95e6dea44) fix(Table): when only its columns window, a scroll that keeps its columns commits nothing (#11844)
  - 不适用：只改上游测试（自动初筛）
- [x] [`70bc14918`](https://github.com/meta/astryx/commit/70bc14918) chore: land batch 138 (4 pull requests) (#13249)
  - 已移植：[#688](https://github.com/astryx-vue/astryx-vue/pull/688)。Table 部分：手机上用一个带 hasDividers 的 List，不是每项一张 Card（中英文档）
- [x] [`95dd7cd7f`](https://github.com/meta/astryx/commit/95dd7cd7f) perf(core): a cut label's tooltip and its measurement load after the first paint (#12443)
  - Vue 版已有：useCutTextOnKeyboardFocus 只在键盘聚焦那一刻测量，平时不量；isSuppressed 只有 Button 传，表头不让位给调用方提示；分包延迟加载属 React 打包边界
- [x] [`b3cb0beea`](https://github.com/meta/astryx/commit/b3cb0beea) chore: land batch 145 (1 pull requests) (#13364)
  - 已移植：[#688](https://github.com/astryx-vue/astryx-vue/pull/688)。文档写明打开一行详情的两种受支持做法：主单元格里的 Link/Button，或 useTableRowExpansion 加 hasRowClickExpansion
- [x] [`1d99135a6`](https://github.com/meta/astryx/commit/1d99135a6) test(Table): the rows-and-columns focus test reports the scroll again before reading rows (#12529)
  - 不适用：只改上游测试（自动初筛）
- [x] [`82231bc0f`](https://github.com/meta/astryx/commit/82231bc0f) fix(Table): a sortable column whose header holds its own control warns in development (#12437)
  - 已移植：[#688](https://github.com/astryx-vue/astryx-vue/pull/688)。可排序列的表头里有控件时开发环境按列警告一次（sortHeaderControl.ts），文档加「避免」，补测试
- [x] [`01e916db7`](https://github.com/meta/astryx/commit/01e916db7) fix(Table): a truncating header carries no native title (#13109)
  - Vue 版已有：Vue 的表头从来不渲染原生 title（TableData.vue、TableHeaderCell.vue），截短标题只靠键盘焦点提示
- [x] [`4c3bcab99`](https://github.com/meta/astryx/commit/4c3bcab99) perf(Table): a default cell measures its truncation on first hover or focus (#11933)
  - Vue 版已有：Vue 默认单元格（TableDataRenderers.ts 的 CellContent）输出纯文字，挂载时不做截断测量和观察
- [x] [`fdf9bbcc4`](https://github.com/meta/astryx/commit/fdf9bbcc4) docs(Table): the windowing warning names a custom renderCell column and what stays windowed (#13175)
  - 已移植：[#688](https://github.com/astryx-vue/astryx-vue/pull/688)。行窗口化被自定义 renderCell 列挡住时警告点名该列并说明哪些列照样窗口化；行状态列登记自己的原因；行虚拟化文档补「哪些列照样窗口化」，补测试
- [x] [`31edb22a1`](https://github.com/meta/astryx/commit/31edb22a1) fix(core): a truncating Table loads its cut-heading module after the first paint (#13385)
  - 不适用：只改上游测试（自动初筛）
- [x] [`c01997d35`](https://github.com/meta/astryx/commit/c01997d35) docs(spec): row windowing's record states it is released in 0.7.12 (#13509)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`77f7f3597`](https://github.com/meta/astryx/commit/77f7f3597) fix(Table): a row expansion toggle re-renders no other row (#13359)
  - Vue 版已有：Vue 的单元格组件 props 不变就不重渲染，切换只重算行补丁；展开行的分隔线让给面板已由 tr[data-expanded] 的 CSS 处理（table.css），服务端渲染也带
- [x] [`4b910f2c7`](https://github.com/meta/astryx/commit/4b910f2c7) test(Table): the release proof times column windowing (#11962)
  - 不适用：上游内部规范和架构文档、只改上游测试（自动初筛）
- [x] [`b72692796`](https://github.com/meta/astryx/commit/b72692796) refactor(Table): row plugins publish row state, and Table alone writes the row fill (#13472)
  - Vue 版已有：Vue 的行底色只由 table.css 按 aria-selected/data-selected 写，选择插件不直接写底色，不存在多个写入方竞争
- [x] [`425b81087`](https://github.com/meta/astryx/commit/425b81087) fix(core): on a right-to-left page, a cut Latin label keeps its start in Button, SegmentedControl and a plain-text Table heading (#13413)
  - 已移植：[#688](https://github.com/astryx-vue/astryx-vue/pull/688)。Table 部分：截短的纯文字表头（含手写模式的 TableHeaderCell）在自己的盒子里截并带文字方向，Button/SegmentedControl 部分归 button 族
- [x] [`fca850888`](https://github.com/meta/astryx/commit/fca850888) perf(Table): a collapsed expansion chevron has no positioned box at rest (#13455)
  - 已移植：[#688](https://github.com/astryx-vue/astryx-vue/pull/688)。展开箭头的图标盒静止时不定位、不变换，图标由浮动的 flex 盒居中，补 CSS 测试
- [x] [`9c275fcb4`](https://github.com/meta/astryx/commit/9c275fcb4) test(Table): count only the fresh table's own Tooltip loads (#13563)
  - 不适用：只改上游测试（自动初筛）
- [x] [`0474f4c09`](https://github.com/meta/astryx/commit/0474f4c09) fix(Table): a cut Latin label in a sortable heading keeps its start on a right-to-left page (#13578)
  - 已移植：[#688](https://github.com/astryx-vue/astryx-vue/pull/688)。可排序表头的标题同样带 cutTextDirection 的方向，补测试
- [x] [`5fed5e922`](https://github.com/meta/astryx/commit/5fed5e922) fix(Table): a resizable plain-text heading cuts its label in its own column, and a cut Latin label keeps its start on a right-to-left page (#13611)
  - 已移植：[#688](https://github.com/astryx-vue/astryx-vue/pull/688)。Vue 可拖宽表头本来就在 .astryx-table__header-label 自己的盒子里截断，这里补上方向；CSS 加 match-parent 对齐
- [x] [`79c2de4af`](https://github.com/meta/astryx/commit/79c2de4af) fix(Button, SegmentedControl, Table, Outline, Chat, TopNav): a cut label in one script takes its direction, so a Hebrew or Arabic label keeps its start on a left-to-right page (#13624)
  - 已移植：[#688](https://github.com/astryx-vue/astryx-vue/pull/688)。Table 部分：新增 cutTextDirection，只有一种文字时取那种文字的方向，希伯来文、阿拉伯文标题在左到右页面也保留开头；其余组件归各自族
- [x] [`5bf1e0adc`](https://github.com/meta/astryx/commit/5bf1e0adc) fix(core): names built from a node's text keep inline markup's words whole (#13710)
  - 不适用：只改上游测试（自动初筛）
- [ ] [`c46deaa0f`](https://github.com/meta/astryx/commit/c46deaa0f) feat(Icon, List): a drag icon; the reorder handle is its grip alone, with a 24px target (#11445)
  - 暂缓：只是在 useTableRowStatus 文档的图标名清单里加 drag，Vue 版 Icon 还没有 drag 图标（归 Icon/List 族），等它加上再补清单
- [x] [`d7c7aa428`](https://github.com/meta/astryx/commit/d7c7aa428) perf(Table): a Table that does not window its rows loads no windowing code (#13791)
  - 不适用：上游把行窗口化代码挪到 rows 能力对象里按需加载，属 React 打包边界；Vue 的窗口化由插件开关在运行时启用，没有对应的首屏分包
- [x] [`5f89e0fbf`](https://github.com/meta/astryx/commit/5f89e0fbf) fix(core): transform transitions land at once under reduced motion, from the setting or a theme (#13512)
  - Vue 版已有：table.css 在 prefers-reduced-motion 下已去掉展开箭头的 transform 过渡；主题的 reducedMotion always 标记上游也还是内部、没有主题能设
- [x] [`afa53dafa`](https://github.com/meta/astryx/commit/afa53dafa) fix(TableSelectionToolbar): the selected count is announced as it changes (#13811)
  - 已移植：[#688](https://github.com/astryx-vue/astryx-vue/pull/688)。TableSelectionToolbar 的选中计数出现或变化时礼貌播报，一批改动只念最后的计数，页面加载时已有的不念；announceRenderedText 加 hasReplace 和 trigger，补测试
- [ ] [`5edeaa854`](https://github.com/meta/astryx/commit/5edeaa854) feat(lab): virtualize both axes in Table Infinity (#13822)
  - 暂缓：useTableInfinityVirtualization 要让 Table 接受外部给的两轴窗口（tableProps 注入行列切片和占位）并自绘可键盘操作的滚动条、超出浏览器布局上限的有界滚动，Vue Table 还没有接外部窗口的入口，体量大，单独做
- [x] [`7e39a8a2a`](https://github.com/meta/astryx/commit/7e39a8a2a) test(Table): the infinite-loading story finishes rendering after its automatic loads settle (#13985)
  - 不适用：只改上游测试（自动初筛）
- [x] [`3832cdc5e`](https://github.com/meta/astryx/commit/3832cdc5e) test(lab): showcase two-axis Table Infinity scrolling (#13823)
  - 不适用：只改上游测试（自动初筛）
- [x] [`8f71ddf3a`](https://github.com/meta/astryx/commit/8f71ddf3a) refactor(Table): the runtime context says whether the Table windows, not the seed height (#11005)
  - 不适用：上游内部重构：运行时 context 改为传是否窗口化而不是首帧高度；Vue 的 TableData 直接从 useTableWindowing 拿 hasBlockViewport，没有这个 context
- [x] [`892a2d734`](https://github.com/meta/astryx/commit/892a2d734) feat(lab): load the children of a tree row when it expands (#14003)
  - 已移植：[#692](https://github.com/astryx-vue/astryx-vue/pull/692)。新增 lab useTableTreeDataSource：展开时加载子行，加载行和错误行、重试焦点回到展开按钮、空结果焦点留在格子里，配测试和中英文档
- [x] [`bdabdd7c8`](https://github.com/meta/astryx/commit/bdabdd7c8) feat(lab): load a Table row's detail content when it opens (#14002)
  - 已移植：[#692](https://github.com/astryx-vue/astryx-vue/pull/692)。新增 lab useTableRowExpansionDataSource：面板打开时加载内容，加载、失败重试、resetKey 重新加载、收起中止，配测试和中英文档
- [x] [`2999b1585`](https://github.com/meta/astryx/commit/2999b1585) feat(lab): page a Table through numbered server pages (#14000)
  - 已移植：[#692](https://github.com/astryx-vue/astryx-vue/pull/692)。新增 lab useTableServerPagination：编号分页、加载期间 busy、行变淡 inert、控件停用加小圈、播报、占位行、失败重试、总数缩小回到最后一页，配测试和中英文档
- [x] [`a56b4f69c`](https://github.com/meta/astryx/commit/a56b4f69c) fix(lab): align useTableServerPagination's loading plugin with the cursor and Relay copies (#14127)
  - 已移植：[#692](https://github.com/astryx-vue/astryx-vue/pull/692)。小圈放在控件两侧常驻的位置里，控件不挪动；选每页条数只按新条数加载一次第 1 页，已含在 useTableServerPagination 里并补测试

## 主题系统与设计变量（area:core）

### v0.7.18

- [x] [`22b21da58`](https://github.com/meta/astryx/commit/22b21da58) fix(NumberInput, DateInput, TimeInput, DateTimeInput, DateRangeInput, FileInput, InputGroup): fields grow with larger text instead of cutting their line (#12550)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`7c777550b`](https://github.com/meta/astryx/commit/7c777550b) chore: land batch 107 (5 pull requests) (#13083)
  - 不适用：上游实验性主题编辑器的取色派生（derive-look、editor-look 及给它用的 color.ts 工具导出、mapping 调整），Vue 版调色板没有这套编辑器外观派生
- [x] [`d24135bde`](https://github.com/meta/astryx/commit/d24135bde) chore: land batch 120 (2 pull requests) (#13161)
  - 不适用：同上，只改主题编辑器的 derive-look 和 editor-look 状态结构，Vue 版没有
- [x] [`eafcbfe61`](https://github.com/meta/astryx/commit/eafcbfe61) chore: land batch 131 (2 pull requests) (#13189)
  - 不适用：只改主题编辑器的 derive-look，Vue 版没有
- [x] [`0385dd4d2`](https://github.com/meta/astryx/commit/0385dd4d2) fix(InputClearButton): a 24 px target under a fine pointer, grown away from the text (#12125)
  - 不适用：只改上游测试（自动初筛）
- [x] [`4fa97f5cb`](https://github.com/meta/astryx/commit/4fa97f5cb) perf(theme): theme/tokens no longer loads the theme builder (#12949)
  - 不适用：React 打包优化：theme/tokens 子入口不再拉入 defineTheme，Vue 版没有这个子入口和模块图约束
- [x] [`b1e0fe93b`](https://github.com/meta/astryx/commit/b1e0fe93b) docs(core): prop types name only types the package exports (#12337)
  - Vue 版已有：Vue 文档 SyntaxTheme 的 theme 属性类型已经写导出的 SyntaxThemeDefinition
- [x] [`ec22ee55c`](https://github.com/meta/astryx/commit/ec22ee55c) chore: land batch 148 (1 pull requests) (#13407)
  - 不适用：只改 useThemeName 文档的措辞，Vue 版没有 useThemeName，useTheme 文档里也没有这句
- [x] [`a23240c45`](https://github.com/meta/astryx/commit/a23240c45) perf(core): skip the kebab-case regex for lowercase theme prop names (#12088)
  - 不适用：React 每次渲染把视觉 prop 名转 kebab-case 的性能优化（utils/themeProps），Vue 模板直接写 data-* 属性，没有这一步
- [x] [`77f7f3597`](https://github.com/meta/astryx/commit/77f7f3597) fix(Table): a row expansion toggle re-renders no other row (#13359)
  - 不适用：只改上游测试（自动初筛）
- [x] [`b8d210461`](https://github.com/meta/astryx/commit/b8d210461) refactor(core): a theme's reducedMotion 'always' reaches the hooks that hold no element; the chat scroll and streaming text read it (#9763)
  - 已移植：[#708](https://github.com/astryx-vue/astryx-vue/pull/708)。主题 motion.reducedMotion 做成公开选项（'system' 或 'always'），Theme 把 'always' 经注入往下传且嵌套保持，新增 useReducesMotion，流式文字和聊天滚动读它，共享动效类也响应标记，补测试和中英文档
- [x] [`df0209b08`](https://github.com/meta/astryx/commit/df0209b08) perf(theme): an adaptation's token block selects the scope root by its theme attribute (#12679)
  - Vue 版已有：Vue 的自适应 token 块写在 @scope 里的 :scope.astryx-theme 上（themeCss.ts TOKEN_SCOPE），已经按根元素的类选中，不是裸 :scope
- [x] [`7c1c76e6e`](https://github.com/meta/astryx/commit/7c1c76e6e) chore: land batch 169 (2 pull requests) (#13548)
  - 不适用：上游仓库脚本（自动初筛）
- [x] [`3ad8639cc`](https://github.com/meta/astryx/commit/3ad8639cc) refactor(core): the remaining Reduce Motion script readers read a theme's reducedMotion 'always' (#13138)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`db19fddef`](https://github.com/meta/astryx/commit/db19fddef) feat(List): createReorderable's handle option places the reorder handle and sets how it reveals (#11575)
  - 不适用：只改上游测试（自动初筛）
- [x] [`932072f28`](https://github.com/meta/astryx/commit/932072f28) fix(Popover): a press does not shrink a control that an open popover points at (#13712)
  - 不适用：只改上游测试（自动初筛）
- [x] [`d3da5da25`](https://github.com/meta/astryx/commit/d3da5da25) perf(core): the breakpoint vocabulary has its own module (#13507)
  - 不适用：React 打包的断点词表拆模块，Vue 无对应约束
- [x] [`5f89e0fbf`](https://github.com/meta/astryx/commit/5f89e0fbf) fix(core): transform transitions land at once under reduced motion, from the setting or a theme (#13512)
  - 不适用：本族范围只有上游 themeIndicatorSeams 测试快照，组件减少动效行为已由 #689、#699、#700 移植
- [x] [`48ebdde89`](https://github.com/meta/astryx/commit/48ebdde89) docs(records): describe the system instead of temporary project status (#13846)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`dc30bfe03`](https://github.com/meta/astryx/commit/dc30bfe03) chore(lint): fix curly's warnings and make it a strict-mode error (#13887)
  - 不适用：上游 curly lint 规则整理（调色板派生、测试、defineSyntaxTheme），不改行为
- [x] [`3997a5cac`](https://github.com/meta/astryx/commit/3997a5cac) fix(palette): the palette's single-mode token reads (#13927)
  - 不适用：主题编辑器 derive-look 的单模式 token 读取，Vue 版没有这套编辑器
- [x] [`653ffa09f`](https://github.com/meta/astryx/commit/653ffa09f) fix(Theme): a nested Theme's focus ring takes its own accent where a build lowers light-dark() (#13923)
  - Vue 版已有：Vue 的 theme.css 在每个 .astryx-theme 包裹层上重新声明 --astryx-focus-outline-color: var(--astryx-color-accent)，嵌套主题的焦点环取自己的强调色；Vue 也没有降级 light-dark() 的构建
- [x] [`3035765ad`](https://github.com/meta/astryx/commit/3035765ad) fix(Theme): a nested Theme whose theme sets Core color tokens takes Core's own color values in its own theme and color mode (#13943)
  - 已移植：[#712](https://github.com/astryx-vue/astryx-vue/pull/712)。写了 Core 颜色 token 的主题（含 extends 和自适应规则）在最低的 astryx.reset 层把 Core 颜色默认值重新声明在自己的包裹层上，没写的颜色按自己的明暗取 Core 值，补测试和中英文档
- [x] [`2b2e4c686`](https://github.com/meta/astryx/commit/2b2e4c686) fix(CodeBlock): code in a nested Theme whose theme sets Core color tokens takes that theme's syntax colors (#13972)
  - 已移植：[#712](https://github.com/astryx-vue/astryx-vue/pull/712)。外层主题的代码高亮配色在写了颜色的嵌套主题处停下：CSS 侧 syntax token 置 initial 回到 Core 兜底，useSyntaxTheme 也不再拿到外层 syntax
- [x] [`40eacae02`](https://github.com/meta/astryx/commit/40eacae02) fix(theme): the Text size override carries a theme's own size fontSize (#13955)
  - 已移植：[#712](https://github.com/astryx-vue/astryx-vue/pull/712)。Text size 等 prop 守卫先写 Core 值，再重写主题对该键写的值（含 @light、@dark，不含 font 简写，拒绝的值算没写），自适应规则只在 @dark 写时浅色不再写入 Core 字号
- [x] [`761e8d686`](https://github.com/meta/astryx/commit/761e8d686) fix(theme): an adaptation's Text size font size holds in later blocks and in media surfaces (#13998)
  - 已移植：[#712](https://github.com/astryx-vue/astryx-vue/pull/712)。媒体表面改了类型样式时，所有表面之后按规则顺序在表面上重写各自适应规则自己的字号，表面自己写了底值或本模式值的键除外
- [x] [`1019a8d91`](https://github.com/meta/astryx/commit/1019a8d91) test(theme): keep the hit-border comment beside its entry in derivedVarRegistry.test.ts (#14025)
  - 不适用：只改上游测试（自动初筛）
- [x] [`7aa6e8a03`](https://github.com/meta/astryx/commit/7aa6e8a03) spec(AST-143): runtime checks need a named reason; diagnostics stay out of production (#14102)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`3b877dbb2`](https://github.com/meta/astryx/commit/3b877dbb2) fix(theme): text fields and checkbox and radio boxes get an edge at 3:1 (#11658)
  - 已移植：[#714](https://github.com/astryx-vue/astryx-vue/pull/714)。新增 --color-border-control 角色（Core 默认、expandColorScale 推导、调色板映射），字段外壳、InputGroup 前后缀、复选框和单选框改用它；7 个主题包各设 3:1 的值并让 input、checkbox 读它，补对比度测试和中英文档；CLI 主题模板归 cli-tpl

## 主题包

### v0.7.18

- [x] [`123c39fed`](https://github.com/meta/astryx/commit/123c39fed) fix(SegmentedControl): a segment grows with its label when the text grows past it (#12457)
  - 已移植：[#714](https://github.com/astryx-vue/astryx-vue/pull/714)。Neutral 主题包的 SegmentedControl 选项高度加 1lh 下限，大字号下随文字长高；Core 里 SegmentedControlItem 那一行和 CLI 模板不在本族范围
- [x] [`c46deaa0f`](https://github.com/meta/astryx/commit/c46deaa0f) feat(Icon, List): a drag icon; the reorder handle is its grip alone, with a 24px target (#11445)
  - 不适用：Vue 主题包是纯 CSS，没有按主题的语义图标集（icons.tsx），拖动图标和 List 手柄归图标与列表族，CLI 模板部分归 cli-tpl
- [x] [`48ebdde89`](https://github.com/meta/astryx/commit/48ebdde89) docs(records): describe the system instead of temporary project status (#13846)
  - 不适用：上游内部规范和架构文档（自动初筛）
- [x] [`dc30bfe03`](https://github.com/meta/astryx/commit/dc30bfe03) chore(lint): fix curly's warnings and make it a strict-mode error (#13887)
  - 不适用：只改上游测试（自动初筛）
- [x] [`8927295ab`](https://github.com/meta/astryx/commit/8927295ab) [Component Audit] SelectableCard: themes can style a disabled card (#14017)
  - 不适用：probe 是上游内部测试主题，Vue 没有；SelectableCard 禁用态主题挂点已由 #702 移植
- [x] [`3b877dbb2`](https://github.com/meta/astryx/commit/3b877dbb2) fix(theme): text fields and checkbox and radio boxes get an edge at 3:1 (#11658)
  - 已移植：[#714](https://github.com/astryx-vue/astryx-vue/pull/714)。新增 --color-border-control 角色（Core 默认、expandColorScale 推导、调色板映射），字段外壳、InputGroup 前后缀、复选框和单选框改用它；7 个主题包各设 3:1 的值并让 input、checkbox 读它，补对比度测试和中英文档；CLI 主题模板归 cli-tpl

## 常用工具函数（area:core）

### v0.7.18

- [x] [`7dfa42821`](https://github.com/meta/astryx/commit/7dfa42821) chore: land batch 116 (1 pull requests) (#13119)
  - 不适用：开发期缺 onOpenChange 的替身被 323ac4d7c 撤回，净变化为零
- [x] [`ea5e76b12`](https://github.com/meta/astryx/commit/ea5e76b12) fix(core): a tap is not swallowed beside a disabled, inert or hidden neighbour (#13009)
  - 已移植：[#698](https://github.com/astryx-vue/astryx-vue/pull/698)。热区按下复查只认能接点击的邻居，禁用、inert、pointer-events none、隐藏的邻居不再让轻点作废，补测试
- [x] [`aa31a9eaa`](https://github.com/meta/astryx/commit/aa31a9eaa) perf(MediaPlayer): a marker's popover loads on demand (#12989)
  - 已移植：[#705](https://github.com/astryx-vue/astryx-vue/pull/705)。module-loader 入口 Vue 用不到，lab 用 defineAsyncComponent；时间轴标记先画按钮，Popover 按需加载后以 anchor 挂上，补测试
- [x] [`0ed091c8b`](https://github.com/meta/astryx/commit/0ed091c8b) perf(core): read a list's animations once per hit-area pass (#13124)
  - Vue 版已有：composables/internal/hitAreaWatch.ts 每轮用 hitAreaGate 的 movingScopes 整页只读一次动画，写热区时不再逐行读
- [x] [`dbc4d8d1c`](https://github.com/meta/astryx/commit/dbc4d8d1c) fix(Field): label, description and status text, the status tooltip included, keep their written order on right-to-left pages (#11220)
  - 已移植：[#704](https://github.com/astryx-vue/astryx-vue/pull/704)。Field 标签、描述、状态文字用 DirectionText 套 dir=ltr 内层 span，隐藏标签原样；Selector、MultiSelector 状态提示文字隔离方向，补测试和中英文档
- [x] [`34706bdff`](https://github.com/meta/astryx/commit/34706bdff) fix(core): firstCharacter skips the segmenter for most Latin-script names (#11761)
  - 已移植：[#698](https://github.com/astryx-vue/astryx-vue/pull/698)。firstCharacter 首两个码元低于 U+0300 且首个不是 CR 时直接返回，补与 Intl.Segmenter 的对照测试
- [x] [`8b5d5e97f`](https://github.com/meta/astryx/commit/8b5d5e97f) fix(BottomSheet): a finger drag yields to content whose touch-action allows no one-finger pan (#12888)
  - 已移植：[#698](https://github.com/astryx-vue/astryx-vue/pull/698)。touchActionAllowsPan 加 boundary，BottomSheet 手指拖动让给 touch-action 不允许单指平移的内容，补测试
- [x] [`6215ede81`](https://github.com/meta/astryx/commit/6215ede81) perf(core): merge props in a single pass (#12173)
  - 不适用：React 的 mergeProps 单次遍历性能改动，Vue 用框架自带的 mergeProps 和属性透传，没有对应工具
- [x] [`17fd06b97`](https://github.com/meta/astryx/commit/17fd06b97) fix(MultiSelector): the labels trigger keeps labels in two directions in order (#13244)
  - 已移植：[#704](https://github.com/astryx-vue/astryx-vue/pull/704)。MultiSelector labels 触发器按语言列表连接，每个标签和 +N 各自隔离排，标签取自己方向、+N 取语言方向，补测试
- [x] [`425b81087`](https://github.com/meta/astryx/commit/425b81087) fix(core): on a right-to-left page, a cut Latin label keeps its start in Button, SegmentedControl and a plain-text Table heading (#13413)
  - 已移植：[#704](https://github.com/astryx-vue/astryx-vue/pull/704)。SegmentedControl 截短标签带 cutTextAttrs；Button 在 #686、Table 在 #688
- [x] [`cbb4c42a0`](https://github.com/meta/astryx/commit/cbb4c42a0) fix(TimeInput, DateTimeInput): time and date text read in the formatting locale's direction (#13151)
  - 已移植：[#704](https://github.com/astryx-vue/astryx-vue/pull/704)。TimeInput、DateTimeInput 的时间日期文字按格式化语言的方向排，调用方 dir 优先、对齐跟页面，补测试和中英文档
- [x] [`898c93b7b`](https://github.com/meta/astryx/commit/898c93b7b) fix(menu press): cancel a pick's touchend on the node the touch began on (#11859)
  - 已移植：[#695](https://github.com/astryx-vue/astryx-vue/pull/695)。由 composables 族移植：clickGuard 加 touchTarget，菜单挑选后行离开文档也能取消那次 touchend
- [x] [`e4721c0cb`](https://github.com/meta/astryx/commit/e4721c0cb) fix(Outline, Chat, TopNav): a cut Latin label keeps its start on a right-to-left page (#13584)
  - 已移植：[#704](https://github.com/astryx-vue/astryx-vue/pull/704)。Outline 条目、ChatToolCalls 工具名与目标、Chat 触发菜单默认标签按 cutTextAttrs 截短；TopNav 部分在 #700
- [x] [`b29bc4d47`](https://github.com/meta/astryx/commit/b29bc4d47) fix(focus return): a layer that closes while focus moves from inside it to another control leaves focus there (#13555)
  - 不适用：只改上游测试（自动初筛）
- [x] [`79c2de4af`](https://github.com/meta/astryx/commit/79c2de4af) fix(Button, SegmentedControl, Table, Outline, Chat, TopNav): a cut label in one script takes its direction, so a Hebrew or Arabic label keeps its start on a left-to-right page (#13624)
  - 已移植：[#704](https://github.com/astryx-vue/astryx-vue/pull/704)。单一文字截短标签取自己方向，接上 SegmentedControl、Outline、Chat；Button、Table 在 #686、#688，TopNav 在 #700
- [x] [`dd706d072`](https://github.com/meta/astryx/commit/dd706d072) fix(menu press): swallow a Home Screen app's late click after a pick (#12179)
  - 已移植：[#695](https://github.com/astryx-vue/astryx-vue/pull/695)。由 composables 族移植：clickGuard 加 staysArmedAfterTouchEnd，主屏应用里取消 touchend 后吞掉迟到的鼠标事件和点击
- [x] [`b795facd7`](https://github.com/meta/astryx/commit/b795facd7) fix(NavHeadingMenuItem): keep disabled rows focused and inert (#11416)
  - 已移植：[#691](https://github.com/astryx-vue/astryx-vue/pull/691)。由导航族移植：NavHeadingMenuItem 禁用行保持可聚焦且不响应，链接与按钮切换时焦点跟到新行
- [x] [`301999a11`](https://github.com/meta/astryx/commit/301999a11) fix(core): clamp touch hit areas to TextInput, NumberInput, and Selector frames (#12078)
  - 已移植：[#698](https://github.com/astryx-vue/astryx-vue/pull/698)。热区读候选时把 TextInput、NumberInput、Selector 外框算作邻居，热区停在外框边上，补测试
- [x] [`68c2907fa`](https://github.com/meta/astryx/commit/68c2907fa) fix(Tooltip): a trigger that appears under a still pointer opens no tooltip (#11831)
  - 已移植：[#696](https://github.com/astryx-vue/astryx-vue/pull/696)。inputStream 加 holdMouseMoves 和 isMouseMove，出现在静止指针下的触发器不开提示；Text、Heading 一侧在 #693
- [x] [`9d60dc5df`](https://github.com/meta/astryx/commit/9d60dc5df) fix(DropdownMenu, Popover): the forced-colors edge sits inside the surface, so a capped menu keeps its gutter (#13690)
  - 已移植：[#694](https://github.com/astryx-vue/astryx-vue/pull/694)。强制配色下 Popover 的边改成盒子内 1px outline，键盘聚焦时换成焦点环
- [x] [`5bf1e0adc`](https://github.com/meta/astryx/commit/5bf1e0adc) fix(core): names built from a node's text keep inline markup's words whole (#13710)
  - 已移植：[#698](https://github.com/astryx-vue/astryx-vue/pull/698)。Table 函数式列头 vnodeText 行内标记和旁边文字直接连，列宽拖柄名称随之；Toast 走 aria-live 读渲染文字本来不拆，补测试
- [x] [`2bfebe7bc`](https://github.com/meta/astryx/commit/2bfebe7bc) perf(Tooltip): the layer mounts at the tooltip's first show (#11916)
  - 已移植：[#696](https://github.com/astryx-vue/astryx-vue/pull/696)。Tooltip、InfoTip 气泡首次显示才挂浮层；Button 的提示本来就是轻量 div
- [x] [`f6e2fe35e`](https://github.com/meta/astryx/commit/f6e2fe35e) fix(utils): getNodeText keeps a block apart from the text beside it when an inline element holds it (#13728)
  - 已移植：[#698](https://github.com/astryx-vue/astryx-vue/pull/698)。Table 函数式列头 vnodeText 按块和行内拼文字，行内元素包着的块也和旁边隔开；List 重排把手读行标签改用 renderedText，补测试
- [ ] [`c46deaa0f`](https://github.com/meta/astryx/commit/c46deaa0f) feat(Icon, List): a drag icon; the reorder handle is its grip alone, with a 24px target (#11445)
  - 暂缓：utils 部分只是把 growth 改名导出成 centeredGrowth 给 List 重排把手用；Vue 版 Icon 还没有 drag 图标，归 Icon 与 List 族一起做
- [x] [`d3da5da25`](https://github.com/meta/astryx/commit/d3da5da25) perf(core): the breakpoint vocabulary has its own module (#13507)
  - 不适用：React 打包的断点模块拆分
- [x] [`c5176c1c4`](https://github.com/meta/astryx/commit/c5176c1c4) perf(core): load the Selector bottom-sheet frame on demand (#12018) (#12075)
  - 已移植：[#705](https://github.com/astryx-vue/astryx-vue/pull/705)。moduleLoader 的 tryLoad 在 Vue 即 lazyBottomSheet 预加载；Selector、MultiSelector 改用 LazyBottomSheet，呈现为底部弹层时挂载后预加载，插槽到位前列表不露出，补测试
- [x] [`0526bd846`](https://github.com/meta/astryx/commit/0526bd846) fix(DropdownMenu): a custom trigger named by aria-labelledby names its menu (#13730)
  - 已移植：[#698](https://github.com/astryx-vue/astryx-vue/pull/698)。accessibleName 拆出 labelledByText、readNameReference，DropdownMenu 自定义触发器带 aria-labelledby 时菜单指向同一组 id，补测试和中英文档
- [x] [`9642f4f03`](https://github.com/meta/astryx/commit/9642f4f03) perf(core): a scrollable area measures once as it mounts (#13779)
  - 已移植：[#693](https://github.com/astryx-vue/astryx-vue/pull/693)。Carousel 首次通知只量一遍（button 族）；滚动区域挂载时只量一次在 #695
- [x] [`e23098c92`](https://github.com/meta/astryx/commit/e23098c92) fix(Tooltip): a wrapping Tooltip whose text repeats its trigger's name adds no description (#13817)
  - 已移植：[#696](https://github.com/astryx-vue/astryx-vue/pull/696)。纯文字提示和触发器名称相同时不加 aria-describedby，补测试和中英文档
- [x] [`312a4199c`](https://github.com/meta/astryx/commit/312a4199c) fix(focusReturn): a returning focus shows a Tab-stop opener the page scrolled out of view (FR9) (#13826)
  - 不适用：只改上游测试（自动初筛）
- [x] [`de0442286`](https://github.com/meta/astryx/commit/de0442286) docs(overlay-dismissal): a DropdownMenu's centred opener comes from its keyboard open, not the close; drop the false FR9 gap line (#13831)
  - 不适用：只改上游测试（自动初筛）
- [x] [`3ce6c7079`](https://github.com/meta/astryx/commit/3ce6c7079) fix(focusReturn): a returning focus shows a contenteditable or media Tab stop too, through the shared isTabStop (#13838)
  - 不适用：只改上游测试（自动初筛）
- [x] [`c6ad171f2`](https://github.com/meta/astryx/commit/c6ad171f2) test(core): hold the clock still in the touch hit-area pass tests (#13978)
  - 不适用：只改上游测试（自动初筛）
- [x] [`7b13906ed`](https://github.com/meta/astryx/commit/7b13906ed) fix(core): a fired touch long press cancels its lift and arms the click guard, so in Chromium a link under the finger does not open (#14092)
  - 已移植：[#695](https://github.com/astryx-vue/astryx-vue/pull/695)。由 composables 族移植：useLongPress 触发后取消那根手指的 touchend 并布下点击守卫，clickGuard 导出 endsTouch
- [x] [`8204874b7`](https://github.com/meta/astryx/commit/8204874b7) fix(Link): preserve focus when becoming disabled (#11392)
  - 已移植：[#690](https://github.com/astryx-vue/astryx-vue/pull/690)。Link 禁用、恢复时根在路由链接与 a 之间切换，焦点交给新元素
- [x] [`b3411f865`](https://github.com/meta/astryx/commit/b3411f865) fix(Comments): Mark as resolved and Reopen hand focus to the replacing control in the comment header (#14155)
  - 已移植：[#691](https://github.com/astryx-vue/astryx-vue/pull/691)。Comments 标记已解决与重新打开切换时把焦点交给替换上来的按钮
- [x] [`323ac4d7c`](https://github.com/meta/astryx/commit/323ac4d7c) revert(Dialog): drop the development stand-in for a missing onOpenChange; the props stay typed required (#14096)
  - 不适用：撤回 7dfa42821 的开发期替身，净变化为零
