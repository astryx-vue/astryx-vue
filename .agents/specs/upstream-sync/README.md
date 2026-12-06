# 追上游流程规约

## 背景与目标

上游 `meta/astryx` 迭代速度极快，从 `v0.7.1` 到 `v0.7.17` 五周内有 `5242` 个提交，高峰期一天超过 `200` 个。如果逐个提交判断是否移植，工作量会和上游提交次数绑死，其中约 `57%` 的提交最终判为不适用，大量算力会耗在确认"不用做"上；而且逐条审完提交只代表"每个提交有了结论"，不代表 Vue 版整体和上游一致，维护者无法判断做完没、做对没。

本规约采用**按组件对比两个时间点上游终态**的方式，生成一份人能读懂的"待更新清单"，使工作量只取决于实际有多少变化条目要核对，而不是提交次数。由于上游已把变化写进结构化文件与组件规范，清单主要由脚本提取生成，AI 只负责最后一步判断："这一条 Vue 版现在有没有"。

## 清单数据来源

生成清单时只从上游仓库中能直接反映终态或用户可见行为的材料取材：

| 想知道的 | 上游仓库来源 | 说明 |
|---|---|---|
| 属性、事件、主题挂点 | 起点与终点标签下的 `packages/*/src/**/*.doc.mjs` | 纯数据文件，可直接导入对比 `props`、`theming`；一个文件可能包含多个组件 |
| UI 交互与行为 | `docs/specs/components/<组件>/*.spec.md` 里的 `FR` / `AR` 条款 | 每条是一句组件行为描述，带稳定编号（如 `FR24`），可对比新增、改写与删除 |
| 没写进规范的修复与新功能 | 区间内 `feat` / `fix` 提交的标题 | 上游提交标题本身写成用户能看见的行为 |
| 文案 | `packages/core/locales/*.json` 的键 | 对比新增、删除、改动的键 |
| 视觉 | `.github/visual-baseline/manifest.json` | 标出哪些故事（story）的标准截图发生变化（上游有时整批重拍，需对比画面排除假警报） |
| 核对证据 | 新增、删除的测试标题（`it(...)` / `test(...)`） | 每条测试标题是一句行为描述，作为核对线索 |

## 组件分档

| 档位 | 包含范围 | 对齐频率 | 清单展示粒度 |
|---|---|---|---|
| 关键 | `Dialog`、`AlertDialog`、`Popover`、`Tooltip`、`DropdownMenu`、`BottomSheet`、`List`、`Table`、`DateInput`、`Lightbox`、`Chat`、`Toast`、`Selector`（维护者可增减） | 每一轮都对齐 | 列出全部条目，并附新增测试标题作为证据 |
| 普通 | 其余组件 | 只在上游次版本号变化时（如 `0.7` → `0.8`）对齐一次，补丁版本不追 | 只列 API 和规范条款 |

普通组件中若出现影响无障碍或会导致用户出错的 bug 修复，可单独提出来做。

## 待更新清单格式

一轮同步对应一个清单文件，存放在仓库根目录的 `upstream-sync/<起点标签>..<终点标签>.md`。本轮全部完成并更新根目录 `package.json` 的 `upstream.syncedTo` 后删除该文件，结果体现在已合并的 PR 中。

### 1. 文件头

使用 YAML 元数据说明比对范围与基准版本：

```markdown
---
upstream: { from: v0.7.17 (0b48882d), to: v0.7.20 (xxxxxxxx) }
ours: { base: main@c9b21d46, syncedTo: v0.7.17 }
generated: 2026-12-06 · scripts/upstream-diff.mjs
---
```

- **起点默认来源**：取根目录 `package.json` 的 `upstream.syncedTo`（代表"已完成代码对齐的上游标签"，不是"已看过的标签"）；人工指定的起点与之对不上时，脚本给出警告。
- **我方基准**：`ours.base` 记录生成清单时 `main` 的提交号（不好确定时取 `main` 最新），整轮判断"Vue 版有没有"均以此版本为准。
- **终点冻结**：终点标签一旦定下，一轮做完前不更换；期间上游的新版本留给下一轮。

### 2. 总览表

紧跟文件头，按组件汇总各维度待核对条数与当前进度：

```markdown
| 组件 | 档位 | API | 行为 | 文案 | 视觉 | 进度 |
|---|---|---|---|---|---|---|
| Table | 关键 | 2 | 4 | 0 | 3 张 | 0/6 |
| Switch | 普通 | 2 | 0 | 0 | — | 0/2 |
```

### 3. 组件小节与条目写法

每个组件占一节，每条对应一件要核对的事：

```markdown
## Table

### API
- [ ] `Table.prop.emptyState` 新增 `emptyState: ReactNode | false`，默认 `<EmptyState title="No data" isCompact />`
      → Vue：prop 或 #empty 插槽
- [ ] `Table.theme.row-selected` TableRow 新增 selected 主题状态 · b36275ed0

### 行为
- [ ] `Table.FR24` 不换行模式下，每列按内容取宽度，单元格不在词中间折断 · spec
- [ ] `Table.FR25` null、undefined、Invalid Date 都按空值显示；排序时排在最后 · spec · 7 条新测试
- [ ] `Table.c37db386f` 表头太窄时标签截断，排序和筛选按钮留在格子里 · #12312
- [ ] `Table.cab67aa1e` 表头被截断时，键盘聚焦会弹出完整标题的提示 · #12175

<details><summary>来源：25 个提交（其中 17 个只改测试、文档、规范）</summary>…</details>
```

编写与更新条目需遵守以下约束：

- **固定条目编号**：格式依次为 `组件.prop.名字`、`组件.event.名字`、`组件.theme.名字`、`组件.FR24`（对应规范条款编号）、`组件.c<9位提交号>`、`组件.locale.键名`。固定编号是为了重新生成清单时能按编号保留已写好的结论。
- **去重与折叠**：同时修改了规范和代码的提交挂到对应条款下，不再单独占一条；只改测试、文档或上游内部工具的提交只计数，折叠放进 `<details>`，避免无关细节淹没核心变化。
- **React → Vue 自动提示**：脚本会自动附带转换提示——`onX` 回调提示对应 Vue 事件 `x`；`ReactNode` 类型提示对应插槽或 prop；`ref` 直接忽略。
- **五种固定结论**：结论写在条目下一行（缩进两个空格），除 `待做` 外，复选框随之改为 `[x]`：
  - `已有：<依据，文件加机制>`
  - `已做 #<PR号>：<一句话>`
  - `不适用：<具体理由>`
  - `暂缓：<缺什么设施>`
  - `待做`

写法示例：

- ❌ `- [x] \`Table.FR25\` ...` 下一行写 `已做 #<PR号>：先改了日期解析，Table 组件还没接`（只做了一半不能判已做，容易漏掉收尾）
- ✅ `- [x] \`Table.FR25\` ...` 下一行写 `暂缓：日期解析已支持，待 Table 排序空值逻辑接入`
- ❌ `- [x] \`Table.FR24\` ...` 下一行写 `不适用：Vue 版没有这个行为`（缺具体理由，且"没有"不是不适用）
- ✅ `- [x] \`Table.FR24\` ...` 下一行写 `已做 #<PR号>：Table 列宽改按内容计算并禁止单词内折行`

## 一轮同步流程与验收标准

1. **定终点并冻结**：选定目标标签，一轮结束前不换。
2. **生成清单**：运行 `scripts/upstream-diff.mjs`（方案见 `.agents/engineering/001-upstream-diff-generator/README.md`）；脚本就绪前，由代理按本规约的格式与取材范围手工整理。
3. **按组件分工推进**：一个任务负责一个或几个同族组件，逐条核对 Vue 实现并补齐代码、测试与中英文档，完成后在清单中写下结论。
4. **验收与抽查**：检查结论依据是否站得住、`已做` 条目是否有对应的 PR 和测试；维护者每轮随机抽查 10～20 条亲自核对或交给另一位不知原结论的代理重判，用出错率判断信任度。
5. **收尾**：全部条目均有结论后，将根目录 `package.json` 的 `upstream.syncedTo` 改为终点标签，汇总发版说明，删除本轮清单文件。

**怎样算对**：

- **做完没**：清单每一条都有非 `待做` 的结论，且对应复选框已勾上。
- **做对没**：标为 `已做` 的条目均有已合入的 PR 和对应测试，抽查出错率低，用户看到的外观和交互手感与上游一致。

## 核对判断准则

- **重表现、不照抄代码**：目标是用户看到的样子、用起来的手感和上游一致，实现时用 Vue 的 props、事件、插槽、`v-model`、组合式函数。
- **动效与手势不直接判不适用**："Vue 版没有这个动画"不是 `不适用` 的理由；缺动效或手势设施本身的判 `暂缓` 并写清缺什么，不缺设施的直接移植。动效还原要求见 `.agents/specs/porting-principles/README.md`。
- **触屏呈现直接移植**：presentation、presentation hold 及进场输入遮挡设施已经就位（`packages/core/src/composables/internal/presentation.ts`、`packages/core/src/layer/presentationHold.ts`），这类改动直接移植；仅当缺少其他具体设施时才判 `暂缓` 并写明缺什么。
- **主题挂点与 token 行为要移植**：Vue 版具备组件部位主题挂点机制（`defineTheme({ components })`、元素上的 `astryx-<target>` 类和 `data-*` 属性，见 `packages/core/src/Theme/componentStyles.ts`），上游新增 theme target 时要跟进；由主题 token 驱动的行为（如按反色底决定文字深浅）通过 `useTheme` 读取 tokens 与 `Theme/contrast.ts` 的 `parseColor` 实现。
- **做了一半不能判已做**：例如内核已改但组件未接入，必须判 `暂缓` 并写清剩余工作，避免遗漏。
- **文档、文案与改名**：只改文档的条目需检查 `apps/docs/` 下的中英两套 Vue 文档是否需要同步补充；`packages/core/locales/*.json` 对应 Vue 版的 `packages/core/locales/*.json` 与 `packages/core/src/locale/`（可用 `pnpm check:i18n-catalog` 核对）；上游改名或合并组件时，文档标题与示例归属跟着调整，公开 API 不直接删（破坏性变更单独决定）。
- **`lab` 使用 `core` 内部工具**：不把上游内部工具做成 `core` 的正式公开导出，以免扩大破坏性变更面。触屏与动效内部设施放在 `@astryx-vue/core/internal/touch`（`packages/core/src/internal/touch.ts`）；其他零散内部工具按 `packages/core/src/List/index.ts` 的约定以 `unstable_` 前缀导出、加一行说明注释、不写文档，`core` 的 changeset 记 patch。
- **CLI 范围**：`@astryx-vue/cli`（`packages/cli`）面向代理提供组件、文档、模板、主题查询与检查；对 Vue 用户有意义的能力按用户可见行为移植，上游模板对应移植为 Vue SFC 模板，仅服务 React 生态或源码拷贝（swizzle）的能力判 `不适用`。
- **严控 `不适用` 范围**：只有与 React 渲染时机、StyleX（CSS-in-JS 方案）写法、React Native、上游内部工具链与 CI（持续集成）、上游独有的包（`build`、`vega`）有关的改动，才判 `不适用` 并写出具体理由。

常见误判对比：

- ❌ 把上游新增的进退场动效判为 `不适用：Vue 版目前没有动画`
- ✅ 判为 `暂缓：缺少布局滑动插值设施`（若设施已存在则直接移植并标 `已做`）
- ❌ 上游把 `core` 内部辅助函数暴露给 `lab`，直接从 `packages/core/src/index.ts` 正式导出
- ✅ 按 `unstable_` 约定导出并加单行注释，不写用户文档，`core` 记 patch changeset
