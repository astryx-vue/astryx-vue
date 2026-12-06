# astryx-vue

## 项目定调

`astryx-vue` 是 React 组件库 `meta/astryx` 的非官方 Vue 3 移植版，采用 `pnpm`（高性能包管理器）多包仓库管理。包都在 `packages/` 下（`core`、`themes`、`richtext`、`charts`、`lab`、`cli`），中英双语用户文档站在 `apps/docs`（基于 kawapress 构建）。

当前代码对齐到的上游版本查看根目录 `package.json` 的 `upstream.syncedTo` 字段。

## 验证与闭环

日常验证优先使用以下项目专用命令：

- 单个测试：`pnpm vitest run <具体目录或文件>`（基于 Vitest 单元测试框架）
- 全量检查：`pnpm check`（依次运行包检查、ESLint 代码检查、TypeScript 类型检查、Vitest 测试、构建与发布检查）
- 静态检查：`pnpm check:packages`（检查包边界、路径大小写、导出同步、行数上限、`!important` 与多语言目录等）
- 生成文件：`pnpm sync`（同步导出、样式与文档索引），`pnpm --filter @astryx-vue/cli generate`（重新生成 CLI 命令行工具目录）
- 本地文档站：`pnpm dev`（先构建各包再启动文档站）；Claude 的预览配置名为 `docs`，端口 `5180`
- 文档站构建：`pnpm --filter @astryx-vue/docs build`（构建文档站并检查死链）

## 上下文指引

以下文档按需查阅，不要提前全量加载。

### 规约（定义“怎样算对”）

- `.agents/specs/upstream-sync/README.md`：追上游的唯一流程准则（“待更新清单”的格式与用法）
- `.agents/specs/porting-principles/README.md`：移植基调、对齐依据与动效还原规范（含原 ADR 0002）
- `.agents/specs/packages/README.md`：各个包的范围、样式结构、版本与发布方式（含原 ADR 0001 的结论）

### 规则（必须持续遵守的边界约束）

- `.agents/rules/styling.md`：禁用 `!important`、样式分层、`lab` 覆盖 `core` 及文档示例盒模型约束
- `.agents/rules/toolchain.md`：依赖版本分组、构建测试工具链与公开包无 React 依赖约束
- `.agents/rules/generated-files.md`：自动生成文件清单与新增组件目录约定
- `.agents/rules/code-and-pr.md`：单文件行数上限、测试、提交规范、changeset 与 PR（代码合并请求）约束
- `.agents/rules/docs.md`：工作文档与双语用户文档写作要求及版面巡检规则

### 操作手册与工程实施

- `.agents/skills/upstream-sync/SKILL.md`：追上游的具体操作手册（同目录有 `scripts/verify-merged.sh`）
- `.agents/engineering/001-upstream-diff-generator/README.md`：待更新清单生成脚本的建设与旧同步工具退役

### 仓库保留文档

- `RELEASING.md`：发版手册
- `packages/cli/CONTRIBUTING.md`：CLI（命令行工具）维护说明
- `README.md`：仓库概览
- `packages/core/src/motion/MEASUREMENTS.md`：动效测量数据参考
- `apps/docs/`：用户文档站源码

工作约定：

- 追上游一律按 `.agents/specs/upstream-sync/README.md` 和 `.agents/skills/upstream-sync/SKILL.md` 进行。
- 工程实施记录进 `.agents/engineering/`，本仓库不建 Kanban（任务看板）。

## 绝对红线

- **公开组件包不得引入 React 依赖**：公开组件包及在空白 Vue 项目中安装后的依赖树里都不能出现 React。
- **禁止改写共享历史与误用暂存栈**：不 force push（强制推送）、不改写已推送的历史；不用 `git stash`（所有工作树共用，会误弹他人改动）。
- **生成文件不手改**：最常见如 `packages/core/src/index.ts`、`packages/cli/src/generated/catalog.json`，详见 `.agents/rules/generated-files.md`。
