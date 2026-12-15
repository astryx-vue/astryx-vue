---
'@astryx-vue/richtext': minor
'@astryx-vue/cli': patch
---

`RichTextMarkdownExtension` 改成普通对象 `{ name, plugin }`：`createRichTextExtension` 照旧做出它，并当场拒绝声明了 `transform` 的插件；手写同样形状的对象也能用，编辑器、只读视图和 `markdownToEditorStateJSON` 第一次用到时会做同样的检查。原来能编译的扩展照样能编译。
