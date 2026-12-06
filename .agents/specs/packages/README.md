# 包范围、样式结构与发布规约

## 背景与目标

本仓库在 npm 的 `@astryx-vue` 组织下对外发布组件库与工具包。基于对上游各包的评估（原 ADR 0001），本规约明确哪些包和能力进入移植范围、对外导出与样式如何组织、以及各包的版本与发布策略，使开发者能够像查阅上游文档一样直接定位并引入对应包和样式表。

## 包的范围与发布策略

| 包名 | 职责与内容 | 实现要点 | 发布与版本策略 |
| --- | --- | --- | --- |
| `@astryx-vue/core` | 主组件、组合式函数、内部动效与手势模块 | — | `latest`；与 themes、richtext 同属 Changesets（多包版本与变更日志工具）的 `fixed` 组，三者版本号保持一致 |
| `@astryx-vue/themes` | 主题样式集（`neutral`、`butter`、`matcha`、`stone`、`chocolate`、`gothic`、`y2k`） | — | `latest`；同属 `fixed` 组，与 core、richtext 版本号一致 |
| `@astryx-vue/richtext` | 富文本编辑器 | Lexical（Meta 开源富文本内核）加自写的 Vue 绑定（不用 `lexical-vue`）；peer 依赖 Lexical 各包 | `latest`；同属 `fixed` 组，与 core、themes 版本号一致 |
| `@astryx-vue/charts` | 图表组件与计算工具 | d3（图表坐标和路径计算库）负责数学计算，Vue 模板画 SVG（浏览器矢量图形标签，不用 ECharts）；包含交互件（`ChartBrush`、`ChartZoom` 等）及 Radial、Sankey、ThreeD 的 SVG 部分；颜色工具（`parseHex` 等）由本包自行导出 | `latest`；独立版本号 |
| `@astryx-vue/lab` | 实验组件 | 逐个用 Vue 重写；不依赖 charts；组件清单以 `packages/lab/src/index.ts` 为准 | `latest`；独立版本号；“实验性质”通过 README 和文档说明 |
| `@astryx-vue/cli` | 面向代理（agent）的查询工具 | 独立编写，与上游命令行工具（CLI）结构不同；维护说明见 `packages/cli/CONTRIBUTING.md` | `latest`；独立版本号 |

`@astryx-vue/lab` 直接发布到 `latest` 而不是只发 `canary`：发布走 npm 的 OIDC（基于身份令牌的可信发布机制）流程，只能执行 publish，不能执行 `dist-tag add`；若只发 `canary` 会导致 `latest` 停留在旧版本，用户执行 `npm install @astryx-vue/lab` 无法拿到最新版。

### 不做或推迟的上游内容

| 上游包或能力 | 决定 | 理由 |
| --- | --- | --- |
| `@astryxdesign/build` | 不做 | 只服务 StyleX（编译期原子化样式工具）源码编译；本仓库不用 StyleX，组件样式本身就是预构建的普通 CSS，且上游 AST-080 规范也推荐直接加载预构建样式表 |
| `@astryxdesign/vega` | 暂不做 | 留待以后有实际需求时再评估 |
| 所有 WebGL（调用显卡画图的技术）渲染（charts 的 `*GL` 标记、lab 的 GL 系列、`ThreeDScatterGL`） | 暂不做 | 实现成本高，SVG 版本已覆盖常用场景 |
| `@astryx-vue/nuxt` 模块 | 推迟 | 维护者确认推迟，不取消 |

## 包结构与样式契约

所有带样式的包遵循统一的目录、分层与导出契约：

- **单组件样式与汇总样式表**：每个组件单独一份 CSS，放在 `packages/<包>/styles/<组件>.css`，由组件 `.vue` 文件自行 `import`，保证按需引入组件时样式自动生效；同时由 `pnpm sync` 自动汇总生成 `packages/core/styles.css`、`@astryx-vue/richtext/richtext.css`、`@astryx-vue/charts/charts.css`、`@astryx-vue/lab/lab.css`（文件名与上游保持一致，便于用户对照上游文档引用）。
- **CSS 分层顺序**：每份 CSS 文件开头均声明统一层顺序 `@layer astryx.reset, astryx.tokens, astryx.base, astryx.components, astryx.overrides;`，所有组件规则写在 `@layer astryx.components` 内，非 core 包不另开新层。这样无论样式文件按什么顺序加载，主题和用户覆盖层的优先级始终固定。
- **主题变量归属**：所有主题变量放在 `@astryx-vue/themes` 包中，每套主题单独维护，规则写在 `@layer astryx.tokens`；新包所需的主题变量（如 `--astryx-rich-text-editor-*`、图表的 `--astryx-color-data-*`）同样放进 themes 包。
- **不重复定义**：非 core 包的 CSS 不重复声明 core 已有的关键帧或通用变量；若需使用 core 的基础能力，依赖 core 样式表即可。
- **`package.json` 约定**：
  - `sideEffects` 设为 `["**/*.css"]`，防止打包工具做摇树优化（自动移除看似未使用的代码）时误删纯 CSS 引入。
  - `exports` 中声明 `./<name>.css` 和 `./styles/*.css` 导出路径。
  - `richtext`、`charts`、`lab` 对 `@astryx-vue/core` 的 peer 依赖写成 `workspace:^`，发版时由 pnpm 自动替换为具体版本号。

具体发版流程见根目录 `RELEASING.md`。

## 已知风险与应对

- **Lexical 版本演进**：Lexical 仍处于 `0.x` 阶段，跨版本升级可能需要调整绑定代码；应对方式是与上游锁定同一个次版本，跟随上游同步升级。
- **装饰节点（`DecoratorNode`）渲染**：在非 React 环境下，Lexical 的装饰节点最容易出现挂载与生命周期问题；自写 Vue 绑定时统一使用 Vue 的 `Teleport`（将模板渲染到指定 DOM 节点的内置组件）来渲染装饰节点。

## 验收标准

- 用户仅引入包导出的汇总样式表（或按需引入组件）、core 样式表以及一套主题后，组件与主题样式完整正确，不需要任何源码编译插件。
- 各包 `package.json` 的 `sideEffects`、`exports`、`workspace:^` peer 依赖以及 Changesets 分组与本规约一致。
- 汇总样式表和包导出清单通过 `pnpm sync` 生成并保持一致，不手动修改生成文件。
