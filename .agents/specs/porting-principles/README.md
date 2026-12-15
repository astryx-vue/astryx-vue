# 移植基调与对齐规约

## 背景与目标

`astryx-vue` 是 React 组件库 `meta/astryx`（下称“上游”）的非官方 Vue 3 移植版。移植的目标是：**用户看到的界面样式、交互反馈和手感与上游一致，同时符合 Vue 3 的日常开发习惯**。内部实现不需要照抄上游代码，用 Vue 做出等价效果即可。

## 对外契约与取舍

- **视觉与交互一致**：组件的布局、状态变化、文案和动效体验向着上游对齐，避免使用者看出两个库的效果差异。
- **使用 Vue 习惯接口**：对外提供 Vue 开发者熟悉的 `props`、事件、插槽、`v-model` 和组合式函数，不照搬 React 写法（例如把 render prop、ref 转发改为作用域插槽、`v-model`）。这样能直接融入 Vue 项目生态，不强迫使用者写别扭的模板。
- **零 React 运行时**：公开组件包（`@astryx-vue/core` 等）以及在空白 Vue 项目里安装它们之后，都不能出现 React 依赖，避免引入无关运行时体积和冲突。
- **按意图同步**：追上游按版本区间看上游最终改成了什么样，在语义、功能和交互方式上对齐，不逐个移植提交。流程见 `.agents/specs/upstream-sync/README.md`。

## 对齐依据

移植或核对单个组件时，以上游的以下三份资料为准：

| 上游文件 | 用途 |
| --- | --- |
| `<X>.doc.mjs` | 机器可读契约：`name`、`category`、`props`、`playground`、`theming` |
| `<X>.spec.md`（位于上游 `docs/specs/components/` 下） | 人读的规范：功能需求（FR）与无障碍要求（AR）条款、验收检查、明确该拒绝的做法 |
| `<X>.tsx` 与 `__tests__` | React 实现与单元测试，用来核对边界行为和交互语义 |

补充对齐约定：

- **多语言词库**：`packages/core/locales/*.json` 跟随上游最新。需要重新拉取时运行 `node scripts/vendor-astryx-locales.mjs`（不带参数拉取上游 `main` 最新提交，传入提交号可复现对应版本），实际使用的上游提交号记录在 `SOURCE.json`。上游词库对应本仓库的 `packages/core/locales/*.json` 与 `packages/core/src/locale/`（内置文案与 `upstreamMap`），通过 `pnpm check:i18n-catalog` 核对两者是否一致。
- **文档分组**：组件在文档站中的分组以上游 `.doc.mjs` 的 `category` 为准，具体分组名单见 `.agents/rules/generated-files.md`。

## 与上游不同的已定方案

- **图标系统**：不照搬上游的 React 图标注册表。`Icon` 组件按 Iconify（通用图标命名与图标集规范）名字渲染图标，`astryxIcons()` Vite（前端构建工具）插件从 `@iconify-json/*` 按需打包。组件内部只使用语义名（默认匹配 Lucide 图标集，未注册时退回内置图形），主题可通过 `defineTheme({ icons })` 覆盖。用户侧用法说明见 `apps/docs/docs/zh/guide/icons.md`。
- **样式方案**：不引入 StyleX（上游使用的编译期原子化样式工具），改用普通 CSS 变量与 CSS 分层（`@layer`），具体写法约束见 `.agents/rules/styling.md`。这样使用者不需要接入专用的编译插件，就能直接引入组件样式并安全覆盖。

## 架构决策：动效按上游还原，不用 StyleX（原 ADR 0002）

### 结论

动效是组件体验本身，不是额外装饰：浮层从触发它的按钮处长出来；拖动时元素紧跟手指，松手后带惯性滑行、到边缘有橡皮筋回弹；列表增删时其余项平滑让位；动画时长和缓动曲线跟随主题变化。

移植目标是在能力范围内还原上游的视觉节奏与手感。实现上使用普通 CSS 加 TypeScript，不引入 StyleX。如果某个动效的取舍会让用户感受到明显差异，必须写进拉取请求（PR）说明。

### 实现方式

| 动效种类 | 实现方式 |
| --- | --- |
| 时长、缓动曲线、动效角色 | 主题包通过 CSS 变量提供，组件 CSS 只读取变量。共用的进场、退场关键帧放在 `packages/core/styles/motion.css`；组件专属关键帧写在各自组件的 CSS 里（lab 组件同理）。关键帧名统一带 `astryx-` 前缀，不重复定义，主题包和其他包不再重复定义 core 已有的关键帧 |
| 进场与退场 | 使用 Vue `<Transition>` 或 CSS 过渡。带退场动画的浮层，需等动画播完再卸载节点 |
| 脚本驱动的动效（弹簧、惯性、橡皮筋、布局滑动） | 放在 core 内部动效模块，用纯 TypeScript 通过 Web Animations API（浏览器内置脚本动画接口）或 `requestAnimationFrame`（按屏幕刷新帧调度的浏览器接口）驱动，不依赖 Vue |
| 手势（按压、拖动、轻扫、翻页吸附、手势仲裁） | 放在 core 内部手势模块，基于指针事件（Pointer Events）实现。对外只暴露组合式函数，名字和参数对齐上游 |
| 「减少动态效果」 | 与上游一致读取 `prefers-reduced-motion`，按上游对每种动效的规定做替换（如改为淡入淡出或直接跳到终点），不能一律直接关闭 |

配套设施与编码边界：

- 触屏呈现（presentation、presentation hold）已提供内部设施：`packages/core/src/composables/internal/presentation.ts` 与 `packages/core/src/layer/presentationHold.ts`。
- 参照 UIKit 的动效测量参考值见 `packages/core/src/motion/MEASUREMENTS.md`。
- 默认不引入第三方动画库；确有需要时，需单独补充架构决策说明理由。
- 单个源码文件不超过 500 行，动效模块按职责拆分为小文件。

### 移植判定准则

面对上游的动效变更时，Vue 版组件结构更简单或尚未实现该动画，**均不能**作为判「不适用」的理由：

- 缺少底层的动效或手势基础能力 → 判「暂缓」，归入动效与手势引擎任务。
- 不缺基础能力 → 直接移植实现。
- 仅当变更只涉及 React 渲染时机、StyleX 语法或上游内部工具链时 → 才判「不适用」。

### 验收标准

- **自动化测试覆盖三点**：
  1. 动画时长与曲线确实从主题 CSS 变量读取；
  2. 开启「减少动态效果」时走上游规定的替换路径；
  3. 动画结束后组件最终状态正确（例如焦点落点、节点是否按预期卸载）。
- **视觉对照**：与上游 Storybook（上游用于展示和调试组件的独立界面）逐项对比，确认动画节奏、运动方向与落点一致。
