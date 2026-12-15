---
'@astryx-vue/cli': patch
---

CLI 的报错和提示更好用：`--limit` 写错时报错带上你传的值；未知选项的报错列出该命令自己的选项，并说明全局选项看 `astryx-vue --help`；`theme` 多给一个名字会报 `ERR_INVALID_ARGUMENT`；`search` 没有结果时指向对应类型的列表命令；`template <名字> --type` 把模板筛掉时说明它是哪一类；带 `--zh` 读组件、组合式函数、模板、搜索结果时，打印出来的后续命令也带 `--zh`（搜索结果还保留 `--dense`），照着运行得到同一种语言。和上游一致。
