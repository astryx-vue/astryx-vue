---
'@astryx-vue/core': patch
'@astryx-vue/themes': patch
'@astryx-vue/cli': patch
---

输入框、选择器、InputGroup 前后缀以及未选中的复选框和单选框改用新的 `--astryx-color-border-control` 描边，在页面表面、底色和卡片上都达到 3:1 对比度，每个主题包都设了自己的值，`defineTheme({ color })` 也会推出一个；Neutral 主题的 SegmentedControl 选项在大字号下会随文字行高长高。
