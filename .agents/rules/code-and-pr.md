# 代码、提交、PR 与合并约束

核心原则：保持单文件短小精炼、测试有效、工作区干净，并在推送与发起 PR（代码合并请求）前跑通完整本地检查。

## 1. 代码规模与注释

- **单文件不超过 500 行**：单个源码文件不超过 500 行（测试、文档、CSS、生成物除外）；要超了就拆成职责单一的小模块，不要把新逻辑追加到大文件末尾。
  - 为什么：防止大文件堆积逻辑，降低阅读与修改风险。
  - 拦截脚本：`scripts/check-line-limit.mjs`（包含在 `pnpm check` 中）。
- **注释只写现状和用途**：代码注释只说明当前代码在做什么、为什么这样写，不写变更历史。
  - 为什么：沿革属于 Git 提交记录，代码里写历史信息容易与后续改动矛盾。

```ts
// ❌ 写变更历史
// 这里由方案 A 改成了方案 B，以后注意不要回退

// ✅ 写现状和用途
// 取消待执行的自动聚焦帧，防止浮层已关闭后仍抢走焦点
```

## 2. 测试与变更记录（changeset）

- **源码旁放测试**：测试和源码放在一起（`*.test.ts`）。每条新测试先确认“去掉修复会失败，加上修复会通过”。为什么：确保测试真正覆盖修复逻辑，避免无效断言。
- **添加 changeset**：每个面向用户的 PR 在 `.changeset/*.md` 加一句中文、面向用户的说明：bug 修复记 `patch`，新增公开 API（对外接口）记 `minor`；只改测试、文档站、脚本的可以不加。只要 `packages/cli/src/generated/catalog.json` 变了，changeset 里必须带上 `'@astryx-vue/cli': patch`。
  - 为什么：保证发版说明面向用户且 CLI（命令行工具）目录变更随包发布。
  - 检查脚本：`node ./scripts/check-cli-catalog-release.mjs origin/main HEAD`。

## 3. Git 提交与分支协作

- **中文提交与 PR**：提交信息用中文，形如 `fix(core): Token 的移除按钮不再盖住旁边的文字`；PR 标题和正文也用中文。
- **精准暂存**：提交时逐个写出文件名再 `git add`，不用 `git add -A` 或 `git add .`；提交前看一眼 `git status`。为什么：避免误把本地缓存、临时目录提交进仓库。
- **不用 `git stash`**：`git stash` 的暂存栈所有工作树共用，会弹出别人的东西；需要暂存就做一个临时提交。
- **冲突合并**：和 `main` 冲突时执行 `git fetch origin && git merge origin/main`，不 rebase（变基），不 force push（强制推送）。为什么：避免改写共享历史或丢失他人的提交。

- ❌ `git add .`、`git stash`、`git push --force`
- ✅ `git add <具体文件>`、做临时提交暂存、`git fetch origin && git merge origin/main`

## 4. 推送前本地检查

区分并行开发时的局部验证与合入后的统一门禁：

- **并行子代理局部验证**：在独立工作树里开发时，只跑本批改动文件的 ESLint（代码检查工具）、单文件行数检查（`node ./scripts/check-line-limit.mjs`）、涉及单包的 TypeScript 类型检查和对应的 Vitest（单元测试框架）测试文件；不要在每个子工作树里重复跑全量 `pnpm check` 或整站文档构建。
- **集成分支或推送前统一门禁**：各切片合入集成分支并统一重新生成文件后（或单分支准备推送前），集中跑一次完整检查：
  - 基础必跑：`pnpm check:packages`、`node ./scripts/check-cli-catalog-release.mjs origin/main HEAD`、`pnpm lint`、`pnpm typecheck`、相关的 Vitest 测试；能跑就跑全量 `pnpm test`。
  - 动到 `core` 组件加跑：`pnpm vitest run packages/core/src/ssr-smoke.test.ts`。
  - 改了文档或 `catalog.json` 加跑：`pnpm vitest run packages/cli`。
  - 动到 `apps/docs` 加跑：`pnpm --filter @astryx-vue/docs build`（会检查死链）。
- 为什么：既避免多代理重复跑重型检查拖慢吞吐，又把包边界、类型、死链和服务端渲染（SSR）回归拦截在本地，减少持续集成（CI）返工。

## 5. PR 正文修改与视觉对照图

- **修改 PR 正文**：不用 `gh pr edit`（会报 Projects classic 的 GraphQL 错误），改用 `gh api -X PATCH repos/astryx-vue/astryx-vue/pulls/N -F body=@file`（`gh` 为 GitHub 命令行工具）。
- **附对照图**：涉及组件、样式或交互的 PR，按 `.github/pull_request_template.md` 附左原版、右 `astryx-vue` 的对照图（覆盖桌面端与 `390px` 窄屏、浅色与深色）。为什么：让评审无需逐行读码即可直观核对外观与交互还原度。
