# 001 追上游辅助脚本

- 关联规格：`.agents/specs/upstream-sync/README.md`
- 状态：取数脚本已完成（单元测试 `tests/upstream-component-brief.test.ts`）；待跑一轮真实同步后退役旧工具

## 目标与范围

1. 整理待更新清单时，每个组件都有一批纯机械、需要重复执行的取数步骤。把这些步骤写成小脚本 `.agents/skills/upstream-sync/scripts/component-brief.mjs`，减少 AI 花在取数上的 token。需要判断的工作（条目归属、一条拆几条、React 与 Vue 的名字对照、测试是否真测到了行为、写结论）仍交给 AI。
2. 脚本可用并跑通一轮真实同步后，退役上一代追上游工具、调度脚本与对应分支。

## 依据：手工试跑

以上游 `v0.7.16` → `v0.7.17` 为区间，让代理不借助脚本，只按规约整理 Table 和 Selector 两节清单：

| 组件 | 条目 | token | 工具调用 |
|---|---|---|---|
| Table | 31 | 约 14.7 万 | 41 |
| Selector | 16 | 约 12.0 万 | 48 |

两个代理都重复做了下面 4 件事。这些事的结果都是确定的，适合交给脚本；其余步骤都需要判断：

1. 按组件名从 CHANGELOG 版本段落里挑出候选条目；
2. 对比两版 `doc.mjs` 的 `props` 和 `theming` 结构（原始 diff 约 200 行，大半是使用建议、示例和翻译文案，真正有用的不到 20 行）；
3. 列出上游区间内新增的测试标题；
4. 列出 Vue 组件现有的全部测试标题（带文件和行号）。

试跑中还确认了两件不做的事：

- **不把 CHANGELOG 条目对回提交号**：上游大量使用批量合并提交，两个代理都没能对上；规约因此改为按 CHANGELOG 版本和序号编号。
- **不解析规范文件**：规范 diff 只作参考，直接给 AI 看原文即可。

## 技术方案

运行 `node .agents/skills/upstream-sync/scripts/component-brief.mjs <组件> <起点标签> <终点标签>`，脚本会读取上游本地克隆 `../astryx-upstream`，输出一份 Markdown：

- **CHANGELOG 候选条目**：取各包 `CHANGELOG.md` 中该区间内的版本段落，列出提到该组件名（包括它的组合式函数和子组件名）的条目，每条附上规约要求的编号 `组件.cl:<包>@<版本>#<序号>` 和原文。这里只列候选，不判断归属；如果条目主语是别的组件、只拿该组件举例，由 AI 剔除或移走。
- **`doc.mjs` 结构对比**：用 `git show` 取出两个标签下的 `doc.mjs`，写入临时文件后再 `import`，只对比 `props`（名字、类型、默认值、是否必填）和 `theming`（targets、states、vars 等结构字段），输出增删改情况。
- **上游新增测试标题**：列出区间内组件目录下测试文件新增或删除的 `it(...)` / `test(...)` 标题。
- **Vue 测试标题索引**：列出 `packages/core/src/<组件>/` 下的全部测试标题，附上所在文件、行号和外层 `describe`。

约束：

- 只用 Node 自带模块和 `git`，不开浏览器，不加依赖；单文件不超过 500 行（预计约 100 行）。
- 调用 `git` 等子进程时直接执行程序本身，不经过 shell，避免本机命令改写钩子截断输出。

## 旧工具退役（脚本跑通一轮真实同步后执行）

- 删除 `scripts/upstream-ledger.mjs` 及其测试；
- 删除 `scripts/swarm/status.mjs` 及其测试，以及 `tests/fixtures/swarm-roadmap.md`；
- 删除 `scripts/upstream-sync.mjs`、`scripts/upstream-sync-checklist.mjs` 与 `scripts/upstream-sync/` 目录；
- 删除 `.github/workflows/upstream-sync.yml` 及 `upstream-sync/pending` 分支；
- 删除 `scripts/swarm/README.md` 中对应的旧章节；
- 将 `scripts/swarm/a11y-scan`、`scripts/swarm/visual-compare` 的默认输出目录从 `.agents-work/upstream-sync/` 改到系统临时目录，并同步调整 `.gitignore` 与 `eslint.config.mjs`。

## 风险与回滚

- **CHANGELOG 候选会多收或漏收**：按名字匹配会把只拿该组件举例的条目也收进来，同时可能漏掉只写"表头单元格"这类说法、没提组件名的条目；前者由 AI 剔除，后者靠关键组件的净代码 diff 和新增测试兜底。
- **`doc.mjs` 出现非纯数据写法**：动态 `import` 时可能会报错；此时脚本跳过这一段并给出提示，由 AI 改看原始 diff。
- **回滚**：把旧工具退役放在独立提交中最后执行；如果脚本有遗漏，可直接按规约手工整理清单。

## 验证

1. **样本区间**：以 `v0.7.16` → `v0.7.17` 为区间运行 `component-brief.mjs Table v0.7.16 v0.7.17`，输出应包含新增的 prop `emptyState`、`table-row` 主题的 `selected` 与 `striped` 状态，以及编号为 `Table.cl:core@0.7.17#149` 的 Invalid Date 条目。
2. **对比试跑**：用脚本的输出重跑 Table 一节，对比之前手工试跑的 token 消耗和条目数。
3. **退役后检查**：完成旧工具删除和配置调整后，确认仓库里没有残留引用，且 `scripts/swarm/a11y-scan`、`scripts/swarm/visual-compare` 默认不再向 `.agents-work/upstream-sync/` 写入文件。
