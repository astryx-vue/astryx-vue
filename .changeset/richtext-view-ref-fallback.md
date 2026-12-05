---
'@astryx-vue/richtext': minor
'@astryx-vue/cli': patch
---

RichTextView 的模板 ref 新增 `element`，指向视图根元素；之后换上的值用了未注册的节点时，显示 `errorFallback` 并触发 `parseError`，不再报错。
