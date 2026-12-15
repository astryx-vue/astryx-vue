---
'@astryx-vue/core': patch
'@astryx-vue/cli': patch
---

Text、Heading 截断成一行时，长串默认改为按词断开（`break-word`），不再在单词中间随意切开；仍想在词中间断开就传 `wordBreak="break-all"`。
