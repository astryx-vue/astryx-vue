---
'@astryx-vue/themes': patch
---

修复：打包器把 `light-dark()` 降级后，媒体表面（`MediaTheme`）里的颜色不再跟着页面的深浅走。面向旧浏览器的打包器（例如开了 lightningcss 的 Vite）会把主题根上依赖配色的 token 按页面配色定死，浅色页面里深色表面上的强调文字、次要文字、边框和背景都还是浅色页面的颜色，比如 Neutral 的强调文字变成 #1b1b1b。每套主题新增生成的 `media-scheme.css`，让媒体表面把这些 token 重新声明一遍，按表面自己的配色取值；保留 `light-dark()` 的构建里颜色和以前一样。依赖配色、但引用了表面自己声明而主题没有声明的 token 不重新声明，目前已发布的主题里没有这种 token。
