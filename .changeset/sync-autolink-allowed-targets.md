---
'@astryx-vue/richtext': patch
---

RichTextEditorAutoLinkPlugin 只把匹配器给出的相对地址，或 http、https、mailto、tel 协议的网址变成链接，和手动输入链接允许的协议一致；其他协议（包括 `sms:`、`javascript:`）保持为文本。
