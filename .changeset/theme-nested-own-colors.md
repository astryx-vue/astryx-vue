---
'@astryx-vue/core': patch
'@astryx-vue/cli': patch
---

写了 Core 颜色 token 的嵌套 Theme 不再混用外层主题的颜色：没写的颜色取 Core 自己的值并跟随它自己的明暗模式，外层的代码高亮配色也在这里停下；主题给 Text 的 `size` 写的字号（含 `@light`/`@dark` 和自适应规则里写的）在主题改了类型样式、在后面的自适应块和媒体表面里都不再被 Core 的字号盖掉。
