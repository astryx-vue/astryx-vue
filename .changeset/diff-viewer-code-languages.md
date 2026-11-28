---
'@astryx-vue/lab': minor
---

DiffViewer 的 `language` 可以传语言值（单独引入的语言模块或 `createCodeLanguage` 做的自定义语言）；新增 `codeLanguages`，按文件名或扩展名推断这些语言。另外，c、cpp、sql、rust、kotlin、swift、go 文件也能自动推断出语言（上游 #8489）。
