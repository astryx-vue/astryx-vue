---
'@astryx-vue/core': patch
'@astryx-vue/cli': patch
---

日期、时间和日期范围字段在放大文字时跟着长高，DateInput 的日期按语言方向排，禁用时只运行调用方的聚焦和失焦处理；DateRangeInput 的按钮名字和范围文字走内置文案，月历在字段第一次有打开意图时才加载；Timestamp 的悬停卡片打开时才格式化各行；TreeList 箭头在减少动效时直接转到位；Item 行的点击不再响应行里带角色的控件；MetadataList 的无障碍名落在 dl 上；只有列做窗口的 Table 在列范围不变的滚动里不重新渲染。
