# 依赖与工具链约束

核心原则：紧跟 Vue 3 生态最新稳定工具链，用命名分组统一管理依赖版本，并严格守住公开组件包零 React 依赖的边界。

## 1. 依赖版本与包管理

Vue、TypeScript（带类型检查的 JavaScript 超集）和所有工具依赖使用 npm 当前最新版。包管理使用 `pnpm`（高性能包管理器），依赖版本走带名称的版本分组（catalog，在工作区配置中统一声明版本号），例如 `catalog:vue`、`catalog:build`，不用空的 `catalog:`。

- 为什么：集中对齐多包依赖版本并享受最新生态修复，防止不同子包引入冲突版本。

- ❌ `"vue": "catalog:"`
- ✅ `"vue": "catalog:vue"`

## 2. 固定工具链分工

| 环节 | 指定工具 | 说明 |
| --- | --- | --- |
| 应用构建 | Vite | 前端应用与开发服务器构建工具 |
| 组件构建 | tsdown、unplugin-vue | 组件库打包工具与 Vue 组件编译插件 |
| 测试 | Vitest、`@vue/test-utils` | 单元测试框架与 Vue 组件测试工具库 |
| 代码检查 | ESLint、`@antfu/eslint-config` | 代码风格与静态错误检查工具 |
| 文档站 | kawapress | 基于 VitePress 的文档框架，组件示例直接用 Vue 编写 |

- 为什么：统一构建与测试工具链，确保本地开发、测试和最终打包产物行为一致。

## 3. 公开包严禁 React 依赖

`@astryx-vue/core` 等公开组件包，以及在空白 Vue 项目里安装它们之后，都不能出现 React 依赖。

- 为什么：本项目是纯 Vue 3 组件库，混入 React 会直接污染使用者依赖树并导致打包异常。
- 拦截脚本：`scripts/check-package-boundaries.mjs`（包含在 `pnpm check` 的 `pnpm check:packages` 中）。

- ❌ 公开组件包的依赖清单或源码出现 `react`、`react-dom`
- ✅ 公开包仅依赖 Vue 生态包与纯净的通用工具

## 4. 不引入第三方动画库

动效不引入第三方动画库；确实需要时，先在 `.agents/specs/porting-principles/README.md` 记录理由。

- 为什么：控制组件库体积，保证动效实现方式可控且一致。

## 5. 文档站公共部件的样式排查

文档站的搜索框、顶栏等公共部件由 kawapress 提供。遇到样式异常时，先查是不是 `apps/docs/styles/global.css` 的自定义覆盖造成的（例如写死宽度），确认是 kawapress 本身的问题再升级或向 kawapress 反馈。

- 为什么：避免把本地样式覆盖误判为框架缺陷，或叠加补丁掩盖真实原因。

- ❌ 发现顶栏或搜索框错位后直接叠加新样式覆盖
- ✅ 先排查 `apps/docs/styles/global.css`，确认属于框架问题后再升级或反馈
