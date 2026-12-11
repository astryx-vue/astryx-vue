---
'@astryx-vue/core': minor
'@astryx-vue/cli': patch
---

`FieldLabel` 和 `Field` 新增 `description` 插槽，说明里可以放链接、按钮等富内容；点说明里的链接或按钮不会让字段控件聚焦或被激活，点普通文字仍会交给控件，`aria-describedby` 关联照常生效。点说明时，下拉选择这类按钮型控件现在会被点开，而不只是拿到焦点。`useInputContainer` 的 `inputRef` 也接受取值函数。
