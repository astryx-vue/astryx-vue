# 追上游规约

## 目标

上游 `meta/astryx` 是 React 组件库，提交非常多，其中很多和 Vue 版无关（React 渲染时机、StyleX、内部工具链、上游独有的包等）。追上游**不逐个看提交**，只看一个版本区间里上游最终改成了什么样，弄清每处改动想达到什么效果，再让 Vue 版在**语义、功能和交互方式**上跟上去。

做法只有三步：按版本区间整理改动意图 → 判断 Vue 版要不要跟、怎么跟 → 移植并合入。不维护条目编号、结论分类或抽查台账。

## 版本区间

- **起点**：根目录 `package.json` 的 `upstream.syncedTo`，表示 Vue 版已经对齐到的上游标签。
- **终点**：选一个上游稳定标签，这一轮做完前不再换；期间上游的新版本留给下一轮。
- **收尾**：该跟的都合入后，把 `upstream.syncedTo` 改成终点标签，删除本轮清单文件。

## 看什么

| 想知道的 | 去哪看 |
|---|---|
| 改动意图（主干） | 上游各包 `packages/*/CHANGELOG.md` 中区间内的版本段落；上游已经把零碎提交合并成用户能感知到的描述 |
| 更新日志没写的改动 | 区间净 diff：`git -C ../astryx-upstream diff --stat <起点> <终点> -- packages/<包>/src`，排除测试、文档、示例后看改动集中在哪；需要时看相关提交标题和新增测试标题 |
| 新增或改名的属性、主题挂点 | 两个标签下组件的 `*.doc.mjs`，只看 `props` 和 `theming` |
| 没有更新日志的包 | 上游 `lab` 通常不写更新日志，直接看 `packages/lab/src/index.ts` 的导出变化和净 diff |
| 文案 | `packages/core/locales/*.json`，用 `node scripts/vendor-astryx-locales.mjs <终点提交号>` 拉取，`pnpm check:i18n-catalog` 核对 |

上游代码用本地克隆 `../astryx-upstream`（`git clone --filter=blob:none`，按需拉取）。读终态文件用 `git -C ../astryx-upstream show <标签>:<路径>`。

## 清单

每一轮在仓库根目录写一份 `upstream-sync/<起点>..<终点>.md`，按组件或主题分节，每节用几句话写清：

- **上游改了什么、为什么改**：合并同一件事的多条更新日志和提交，写最终效果，不照抄原文；
- **Vue 版怎么跟**：要做的事、对应的 Vue 写法（prop、事件、插槽、`v-model`、组合式函数），或者为什么不用跟；
- **代码坐标**：整理清单时写明上游文件路径（或 `git -C ../astryx-upstream diff <起点>..<终点> -- <路径>` 范围），以及本仓库对应的 Vue 源码、样式、测试和中英双语文档路径；小改动顺手写出关键函数名，让后续负责移植的代理直接上手修改，不必把两个仓库重新搜一遍；
- **进度**：用复选框标记，做完后在后面写上代码合并请求（PR）号或合并提交号。

清单开头写上区间、两端的提交号和整理日期。整理清单时先排除无关改动，无关的内容在末尾用一两行带过，说明为什么无关即可。

## 判断准则

- **重效果，不照抄代码**：目标是用户看到的样子和用起来的手感与上游一致，实现按 Vue 习惯来。先读 Vue 组件的类型定义，弄清命名对应关系（如上游 `onChange` 对应 Vue `update:modelValue`），再去核对。
- **什么算无关**：React 渲染时机（Effect、`flushSync`、提交时机）、StyleX 写法与编译问题、React Native、上游内部工具链与 CI、上游独有的包（`build`、`vega`、`native`），以及只服务 React 生态或源码拷贝的 CLI 能力。上游修的问题在 Vue 版的设计下根本不会出现时，也算无关，要写出 Vue 版对应的机制。"Vue 版还没有这个效果"不算无关。
- **缺设施先记下**：上游改进的是 Vue 版还没有的功能或设施时，在清单里写明缺什么，由维护者决定补不补，不要假装做完。
- **动效、手势、触屏呈现照样移植**：presentation、进场遮挡等设施已就位（`packages/core/src/composables/internal/presentation.ts`、`packages/core/src/layer/presentationHold.ts`），动效还原要求见 `.agents/specs/porting-principles/README.md`。
- **主题挂点跟进**：上游新增 theme target 要同步（`defineTheme({ components })`、`astryx-<target>` 类与 `data-*` 属性，见 `packages/core/src/Theme/componentStyles.ts`）；由 token 决定的行为通过 `useTheme` 与 `Theme/contrast.ts` 实现。
- **公开 API 慎重**：上游改名时，Vue 版加上新名字，旧名字保留并标记弃用；破坏性变更单独决定。上游把组件从 lab 升进 core 时，Vue 版同样把组件挪到 core，lab 不再导出（按 `.agents/rules/generated-files.md` 的新增组件目录约定）。
- **内部工具不扩大公开面**：上游把 core 内部工具给 lab 用时，触屏与动效设施放在 `@astryx-vue/core/internal/touch`；其他零散工具按 `packages/core/src/List/index.ts` 的约定以 `unstable_` 前缀导出、加一行说明注释、不写文档，core 的 changeset 记 patch。
- **CLI 范围**：`@astryx-vue/cli` 面向代理提供组件、文档、模板、主题的查询与检查。对 Vue 用户有意义的能力按用户可见行为移植，模板对应写成 Vue SFC；Vue 版没有的命令不跟。
- **做完要有测试**：移植的行为要有测试真正测到它，文档改动要同时改中英文两套页面。
