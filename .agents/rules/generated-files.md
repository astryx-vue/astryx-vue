# 生成文件与新增组件约定

核心原则：所有入口汇总与目录清单由脚本自动生成，新增组件只建自身文件再跑生成命令，严禁手工修改或手工合并生成物。

## 1. 禁止手改的生成文件

修改源头后在仓库根目录运行 `pnpm sync`，不要手改以下文件。`pnpm check` 里的 `sync --check`（由 `pnpm check:packages` 触发 `node ./scripts/sync-exports.mjs --check`）会核对一致性；不一致或发生合并冲突时一律重新生成，不手动合并：

- `packages/core/src/index.ts`
- `packages/core/package.json` 里的 `exports`
- `packages/core/styles.css`
- 每套主题的入口 `packages/themes/<name>.css`，以及媒体表面重新声明配色 token 的 `packages/themes/<name>/media-scheme.css`
- `packages/core/src/composables/index.ts`
- `packages/core/src/locale/messages.ts`
- `apps/docs/components/demo-infra/componentCatalog.ts`
- `apps/docs/components/demos/registry.ts`

另一个生成物是 `packages/cli/src/generated/catalog.json`。改了组件文档后运行 `pnpm --filter @astryx-vue/cli generate`；`pnpm check` 里的 `generate:check` 会核对。遇到合并冲突时同样重新生成，不手工合并。

**多代理并行约定**：并行分支在各自工作树里不要自行运行 `pnpm sync` 或 `pnpm --filter @astryx-vue/cli generate`（专门修改生成脚本或主题汇总逻辑的分支除外），统一等所有分支合入集成分支后再跑一次生成，避免 `catalog.json` 和 `packages/core/src/index.ts` 等生成物反复冲突。

- 为什么：手改生成物不仅会在下次同步时被覆盖，还容易漏掉导出或留下错误的合并残留。

- ❌ 解决冲突时手动编辑 `packages/core/src/index.ts` 或 `catalog.json`
- ✅ 删掉冲突部分或改好源头后，运行 `pnpm sync` 和 `pnpm --filter @astryx-vue/cli generate`

## 2. 新增组件的目录与文件约定

只新建组件自己的目录和文件，然后运行 `pnpm sync`：

1. **组件源码**：新建 `packages/core/src/<Component>/`，必须包含 `index.ts`，用具名导出组件、类型和组合式函数（composable），不要只写默认导出。注入键（名字以 `Key` 或 `_KEY` 结尾）留在子路径里，不进总入口；没有 `index.ts` 的目录不对外公开。
2. **样式文件**：新建 `packages/core/styles/<kebab>.css`；需要主题样式时加建 `packages/themes/neutral/<kebab>.css`。
3. **多语言文案**：有文案时新建 `packages/core/src/locale/messages/<kebab>.ts`，在同一文件写 `en` 和 `zh-CN`，并导出 `export const <camel>Messages` 和 `export interface <Pascal>Messages`；没有文案就不建该文件。
4. **可复用组合式函数**：放入 `packages/core/src/composables/useX.ts`，不手改该目录的 `index.ts`。
5. **文档与示例**：示例放 `apps/docs/components/demos/<slug>/` 并新增 `meta.ts`；文档页放 `apps/docs/docs/zh/components/<slug>/` 和 `apps/docs/docs/en/components/<slug>/`。侧边栏和组件总览都读取 `meta.ts`，不另写导航。
   - `group`：必须填上游该组件 `.doc.mjs` 的 `category` 原文之一（顺序即侧边栏和总览顺序，中文标题在 `apps/docs/components/demo-infra/groups.ts`）：`Action`、`Chat`、`Container`、`Content`、`Data Visualization`、`Feedback & Status`、`Form Controls`、`Indicator`、`Layout`、`Navigation`、`Overlay`、`Table & List`、`Utility`。上游没有的组件归到最接近的一组。
   - `order`：组内位置，从 `0` 起且同组不重复；组内按英文显示名字母序排列，与上游组件总览一致。

- 为什么：生成脚本按约定路径扫描源码、样式、文案与文档元数据，目录齐备才能自动收录进包导出和文档导航。

- ❌ 只在组件目录写默认导出，或另行维护一套侧边栏配置
- ✅ 在 `index.ts` 使用具名导出并配置好 `meta.ts`，交由 `pnpm sync` 自动汇总

## 3. 例外保留与服务端渲染登记

- **汇总例外**：部分由组件单文件自己引入的样式未汇总进 `styles.css`，未公开的 `useCalendar`、`usePagination` 也未汇总进 `composables/index.ts`。生成脚本会继续保留这份例外以防公开范围变动；新增文件不在此例外中，会自动收进汇总。
- **服务端渲染（SSR）冒烟登记**：新增的 `@astryx-vue/core` 内部导出如果在服务端渲染出空内容，`packages/core/src/ssr-smoke.test.ts` 会失败；此时需要在 `packages/core/src/ssr-smoke.fixtures.ts` 里登记一行测试数据。
- 为什么：既守住既有公开导出边界，又确保新增导出在服务端渲染环境下可用。
