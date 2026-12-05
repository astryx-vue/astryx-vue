---
'@astryx-vue/core': minor
'@astryx-vue/cli': patch
---

PowerSearch 运算符新增 `isValueOnlyMatchAllowed`：只打值、不带字段名时也给出完整条件（如打“fiction”给出 `Genre is Fiction`），每个字段最多三行，再多时“更多”行打开带着这段文字的值编辑器；底部弹层的内容搜索同样列出这些行，人员字段的“更多”行直接打开 Tokenizer 弹层。
