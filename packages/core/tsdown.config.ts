import { defineConfig } from 'tsdown'
import Vue from 'unplugin-vue/rolldown'
import { stripCssImportsFromDts } from '../../scripts/tsdown/strip-css-imports-from-dts.ts'

export default defineConfig({
  // `src/*/index.ts` 只匹配一层目录。Markdown 的三个子路径和 Code 的各个语言模块在第二层，
  // package.json 的 exports 已经指向它们的 dist；不写进 entry 就不会产出文件。
  entry: [
    'src/index.ts',
    'src/*/index.ts',
    'src/Icon/plugin.ts',
    'src/internal/touch.ts',
    'src/Code/languages/*/index.ts',
    'src/Markdown/parser/index.ts',
    'src/Markdown/plugin-protocol/index.ts',
    'src/Markdown/plugin-renderer/index.ts',
  ],
  format: ['esm'],
  platform: 'neutral',
  target: 'es2022',
  clean: true,
  plugins: [Vue({ isProduction: true }), stripCssImportsFromDts()],
  deps: {
    neverBundle: ['vue', /^node:/, /\.css$/],
  },
  dts: { vue: true },
  inputOptions: {
    // 按需加载的模块（`import()`）只用到的代码要单独成块。默认的优化会把这样的代码并进
    // 引入方入口的文件（比如提示卡片并进 `ToastViewport` 所在的文件），使用方的打包器
    // 拆不开同一个文件，页面首屏就又把它加载了。
    experimental: { chunkOptimization: { avoidRedundantChunkLoads: false } },
  },
})
