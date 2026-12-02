import process from 'node:process'
import { defineConfig, mergeConfig } from 'vitest/config'
import viteConfig from './vite.config.ts'

// 测试结果不能随外部 NODE_ENV 变，要和 CI（不设 NODE_ENV）完全一样。两件事都靠这一行：
// - 运行时：Vue 在 production 下会跳过 devtools 的 `component:emit` 通知，
//   @vue/test-utils 的 wrapper.emitted() 正是靠它记录事件。
// - 模板编译：vite.config.ts 在这之后才加载 @vitejs/plugin-vue，vue 因此选中开发版编译器。
//   开发版会保留模板注释，根节点前带注释的组件根是 Fragment，测试要用选择器找元素。
// tests/test-env.test.ts 检查这两点。
process.env.NODE_ENV = 'test'

export default defineConfig(async env => mergeConfig(await viteConfig(env), defineConfig({
  // 文档站通过 source 条件在构建前加载组件源码。
  // pnpm test 跑在 pnpm build 之前，这里同样打开，否则
  // `@astryx-vue/core/Avatar` 这类子路径会落到还不存在的 dist。
  resolve: {
    conditions: ['source', 'module', 'browser', 'development|production'],
  },
  // node 环境的测试（服务端渲染）走 ssr 这套解析，同样要先找源码。
  ssr: {
    resolve: {
      conditions: ['source', 'module', 'node', 'development|production'],
    },
  },
  test: {
    environment: 'happy-dom',
    // happy-dom 21 起默认不加载 iframe 页面，不带 src 的 iframe 也拿不到
    // contentDocument。测试要用同源 iframe 的空白文档，这里打开；测试里不加载外部地址。
    environmentOptions: {
      happyDOM: { settings: { enableIframePageLoading: true } },
    },
    include: ['packages/**/*.test.ts', 'apps/docs/**/*.test.ts', 'tests/**/*.test.ts'],
    setupFiles: ['tests/setup/clearLeftoverTimers.ts'],
    // Vitest stubs every CSS import, including `?raw`. The playground reads
    // Neutral tokens from that source, so keep those files intact.
    css: {
      include: [/\.css\?raw(?:&|$)/],
    },
    // 只在 `pnpm test:coverage`（--coverage）时收集。统计已发布包的源码，
    // 插桩后一台机器跑全量，CPU 重的用例（日历往返、万行 diff）会超过默认 5 秒，
    // 所以 test:coverage 把单测超时放宽到 30 秒；正常超时由 PR 上的分片测试把关。
    // 测试辅助、生成文件和文档站不算。
    coverage: {
      provider: 'v8',
      include: ['packages/*/src/**/*.{ts,vue}'],
      exclude: [
        '**/*.test.ts',
        '**/test-support/**',
        '**/testing/**',
        'packages/cli/src/generated/**',
        '**/*.d.ts',
      ],
      reporter: ['text-summary', 'json-summary', 'html'],
      reportsDirectory: 'coverage',
      // 有测试失败时也出报告，运行摘要里照样能看到覆盖率。
      reportOnFailure: true,
    },
  },
})))
