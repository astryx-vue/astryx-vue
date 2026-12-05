---
'@astryx-vue/core': patch
---

Spinner 的 `aria-label` 或字符串 `label` 为空串或只含空白时视为没给：名称依次取有文字的 `aria-label`、有文字的 `label`，最后是当前语言的「加载中」，不再出现没有名字的加载圈；空的 `label` 仍渲染带标签的布局。
