---
'@astryx-vue/lab': patch
---

ListInput 和 TransferList 跟着 `createReorderable` 的 `handle` 选项摆放重排手柄：ListInput 的手柄可以放到第一个字段前面，默认只在记录悬停或聚焦时出现；TransferList 的手柄可以放在行首或只在悬停时出现，标签和删除按钮都不挪位置；两者都按新的 1rem 握把留出空间。
