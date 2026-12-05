// 原版 en.json 里暂时不接进 upstreamMap 的命名空间（`@astryx.<命名空间>.*`）。
// 这些组件在 Vue 版还没有，接入由对应节点负责，见 docs/adr/0001-new-packages.md。
// 节点接入时把命名空间从这里删掉，再把键写进 packages/core/src/locale/upstream/。
export const UNPORTED_NAMESPACES = {
  chart: 'F2b 图表组件（packages/charts）',
  chartLegend: 'F2b 图表组件（packages/charts）',
  diffViewer: 'F3h lab 代码类',
  mediaPlayer: 'lab 媒体播放器的文案内置在 lab 里，core 的 AstryxMessages 还没有这个命名空间',
  tabBar: 'lab TabBar 的文案内置在 lab 里，core 的 AstryxMessages 还没有这个命名空间',
  navigationStack: 'lab NavigationStack 的文案内置在 lab 里，core 的 AstryxMessages 还没有这个命名空间',
  searchField: 'lab SearchField 还没有 Vue 版',
  rating: 'Rating 还没有 Vue 版',
}

/** 同一个理由下的一组键。 */
function keys(prefix, names, reason) {
  return Object.fromEntries(names.map(name => [`${prefix}${name}`, reason]))
}

// 组件已经移植、但用到这些文案的那部分行为还没跟上的键，逐条写明缺什么。
// 对应行为移植时，把键从这里删掉，写进 upstreamMap 和内置文案。
export const UNPORTED_KEYS = {
  '@astryx.tokenizer.done': 'Tokenizer 底部弹层编辑草稿、按「保存」提交，没有立即生效、用「完成」收尾的流程',
  '@astryx.markdownHeadingLinks.copyFailed': 'Markdown 标题没有复制链接按钮，复制失败的提示还没有用处',
  '@astryx.comments.errorAnnouncement': 'lab Comments 错误横幅通过共用播报通道读出还没移植',
  '@astryx.textArea.counter': 'Vue 版 TextArea 计数直接按当前语言的数字格式写成「已输入/上限」，没有要翻译的文字',
  '@astryx.tour.skip': 'lab Tour 还没有提前结束导览的「跳过」按钮（上游随步骤数据化的 Tour 一起加的）',
  '@astryx.slider.rangeValue': 'Slider 范围值文字目录化归表单控件的同步任务（上游 35bda7f8f 的 Slider 部分），现在仍按「起 – 止」拼接',
  ...keys('@astryx.dateRangeInput.', [
    'triggerLabel',
    'rangeValue',
  ], 'DateRangeInput 触发器名称和所选区间的目录化归日期控件的同步任务（上游 35bda7f8f 的 DateRangeInput 部分）'),
  ...keys('@astryx.powersearch.valueOnlyMatch.', [
    'text',
    'value',
    'more',
  ], 'PowerSearch 的「只按值匹配」联想（上游 9064cbb97）还没移植'),
  ...keys('@astryx.dateInput.', [
    'nonexistentDate',
    'outOfRangeDate',
  ], 'DateInput、DateTimeInput 保留被拒绝的输入并说明原因还没移植'),
}
