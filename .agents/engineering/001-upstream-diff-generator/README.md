# 001 待更新清单生成脚本

- 关联规格：`.agents/specs/upstream-sync/README.md`
- 状态：未开始

## 目标与范围

1. 编写 `scripts/upstream-diff.mjs`，接收上游起点标签、终点标签和上游本地克隆路径，输出符合 `.agents/specs/upstream-sync/README.md` 格式的待更新清单 `upstream-sync/<起点标签>..<终点标签>.md`。
2. 支持对同一区间重复运行脚本：重新生成时按固定条目编号保留清单里已写好的结论与勾选状态。
3. 在新脚本验证可用后，清理退役上一代追上游同步工具、任务调度脚本与对应分支。

## 工程全貌

- **前提条件**：`.agents/specs/upstream-sync/README.md` 已明确清单格式、固定条目编号规则与组件分档名单；上游本地克隆（如 `../astryx-upstream`）及现有组件归属规则可直接使用。
- **实施阶段**：
  1. 抽取组件归属与提交解析共享模块，实现 `scripts/upstream-diff.mjs` 核心对比与清单渲染、结论保留逻辑。
  2. 使用实际标签区间验证生成结果与重复生成保留效果。
  3. 退役旧同步工具、工作流与分支，并同步清理配置与默认临时目录。

## 技术方案

### 1. 复用组件归属与提交解析

将现有 `scripts/upstream-ledger/rules.mjs` 中的"路径 → 组件族"映射规则与 `scripts/upstream-ledger/commits.mjs` 中的提交解析逻辑抽成独立模块，供 `scripts/upstream-diff.mjs` 直接复用，避免维护两套路径归属规则。

### 2. 分维度提取与对比

- **属性、事件与主题挂点**：两个标签下的 `packages/*/src/**/*.doc.mjs` 为纯数据文件，分别通过 `git show` 写入临时文件后直接 `import`，按组件名对比 `props`（`name`、`type`、`default`、`required`）与 `theming`；自动附带 React → Vue 提示（`onX` 回调提示 Vue 事件 `x`，`ReactNode` 提示插槽或 prop，忽略 `ref`）。
- **交互与行为规范**：读取 `docs/specs/components/<组件>/*.spec.md`，按 `FR` / `AR` 条款编号对比条款的新增、改写与删除。
- **兜底提交与去重**：区间内只取 `feat` / `fix` 提交并按改动路径归到组件；同时修改了规范与代码的提交挂到对应条款下，不再单独列条目；只改测试、文档或上游内部工具的提交只计数并折叠进 `<details>`。
- **文案与测试线索**：对比 `packages/core/locales/*.json` 的键增删改；提取区间内新增和删除的测试标题（`it(...)` / `test(...)`）附在关键组件条目上。
- **视觉基线**：先对比起点与终点 `.github/visual-baseline/manifest.json` 中各故事的截图指纹；仅对指纹变化的故事继续对比新旧 PNG 像素，过滤上游整批重拍造成的假警报。

### 3. 档位裁剪、校验与结论保留

- 按 `.agents/specs/upstream-sync/README.md` 的组件分档输出：关键组件列全量条目与新增测试标题，普通组件只列 API 与规范条款。
- 若人工传入的起点标签与根目录 `package.json` 的 `upstream.syncedTo` 不一致，输出警告。
- 若目标路径 `upstream-sync/<起点标签>..<终点标签>.md` 已存在，先解析已有条目的固定编号与缩进结论行，生成新清单时按编号原样回填结论与 `[x]` 状态。

### 4. 旧工具退役（脚本验证可用后执行）

- 删除 `scripts/upstream-ledger.mjs` 及其测试；
- 删除 `scripts/swarm/status.mjs` 及其测试，以及 `tests/fixtures/swarm-roadmap.md`；
- 删除 `scripts/upstream-sync.mjs`、`scripts/upstream-sync-checklist.mjs` 与 `scripts/upstream-sync/` 目录；
- 删除 `.github/workflows/upstream-sync.yml` 及 `upstream-sync/pending` 分支；
- 删除 `scripts/swarm/README.md` 中对应的旧章节；
- 将 `scripts/swarm/a11y-scan`、`scripts/swarm/visual-compare` 的默认输出目录从 `.agents-work/upstream-sync/` 改到系统临时目录，并同步调整 `.gitignore` 与 `eslint.config.mjs`。

## 风险与回滚

- **已知能力不足**：
  - 不是每个上游组件都有规范文件（上游约 `226` 份），缺少规范的组件靠提交标题兜底，颗粒度较粗；
  - 上游 `doc.mjs` 偶尔漏写源码里实际存在的 `props`，首版暂不解析源码做补全。
- **实施风险**：若 `doc.mjs` 出现非纯数据写法可能导致动态 `import` 报错；若在脚本未验证前就清理旧分支和工具，会让同步工作暂时断档。
- **回滚方案**：旧工具退役安排在独立提交中最后执行；如果新脚本生成有遗漏，在退役前可直接按 `.agents/specs/upstream-sync/README.md` 手工整理清单，或回退退役提交恢复旧工具。

## 验证

1. **样本区间对比**：以 `v0.7.16` 为起点、`v0.7.17` 为终点运行 `scripts/upstream-diff.mjs`，检查输出清单的 `Table` 一节包含新增 prop `emptyState`、`FR24`、`FR25` 及对应测试与折叠来源计数。
2. **重生成保留结论**：在生成的清单中为部分条目填写结论并勾上复选框，再次运行 `scripts/upstream-diff.mjs` 覆盖生成，确认已填结论与勾选状态按条目编号完整保留。
3. **退役后检查**：完成旧工具删除及配置调整后，确认仓库无残留引用，且 `scripts/swarm/a11y-scan`、`scripts/swarm/visual-compare` 默认不再向 `.agents-work/upstream-sync/` 写入文件。
