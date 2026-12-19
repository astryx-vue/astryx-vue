---
name: upstream-sync
description: 把 astryx-vue 跟进到上游 meta/astryx 的指定版本。用在「追上游」「同步 v0.x.y」「处理待更新清单」「派代理移植上游改动」这类任务上。
---

# 追上游操作手册

看什么、清单怎么写、怎么判断见 `.agents/specs/upstream-sync/README.md`，本手册只写执行步骤。

## 1. 整理清单

1. 起点取根目录 `package.json` 的 `upstream.syncedTo`，选一个上游稳定标签作终点，一轮做完前不换。
2. 准备上游克隆：`../astryx-upstream` 不存在时运行 `git clone --filter=blob:none --no-checkout https://github.com/meta/astryx.git ../astryx-upstream`；已存在时运行 `git -C ../astryx-upstream fetch --tags origin`。
3. 读区间内各包 `CHANGELOG.md` 的版本段落，再用 `git diff --stat` 看净改动集中在哪，尤其是没写更新日志的 `lab`。把同一件事的条目合并，按组件写下最终意图、Vue 版怎么跟、上游与本仓库的精确代码坐标以及具体测试要点，写进 `upstream-sync/<起点>..<终点>.md`。
4. 若是接续中断的一轮，先检查已有本地分支和未合入的阶段性提交，从实际剩余差距继续推进，不要从头重来。

## 2. 派发移植

- **零冲突拆片与小任务合车**：按清单分节分组，同时运行的子代理控制在 `4～5` 个，互相不改同一批文件。跨多文件的大模块拆成「只新建纯算法与单元测试文件」和「原有组件接线」两路并行推进，互不冲突直接合入；零碎小改动或只差收尾的任务打包给同一个子代理顺次处理，减少代理数量、提示词和消息广播开销。
- **按职责分级选模型**：主调度与验收使用强推理模型，负责把关差距甄别（排除 React 专属改动）、公开接口契约与最终审查；具体代码移植、补单元测试、同步中英文档属性表等实现工作优先使用高性价比、高吞吐模型（如 Helium 级别），降低多代理并发撞上滚动额度上限的风险。额度耗尽中断时保留工作树（git worktree）里的提交，恢复或切换模型后在原提交上继续。
- **子代理只跑定向窄检查，禁碰共享生成物**：并行子代理在各自工作树只跑本批改动文件的 ESLint（代码检查工具）、单文件行数检查（`node ./scripts/check-line-limit.mjs`）、涉及单包的 TypeScript 类型检查和对应目录或文件的 Vitest（单元测试框架）测试；不各自跑 `pnpm --filter @astryx-vue/cli generate`（重新生成命令行工具目录）、全量 `pnpm check` 或整站文档构建（专门修改生成脚本或主题汇总逻辑的除外），也不改总清单文件，避免重复耗时和生成物冲突。
- **双工作流与提交纪律**：支持在单集成分支 `feat/sync-<终点>` 上本地合流，也支持为每个任务拉基于 `origin/main` 的独立分支 `feat/sync-<任务名>` 开代码合并请求（PR）。每个代理拿到负责的分节、清单路径和别人正在改的共享文件（如组件目录、`apps/docs/styles/global.css`）。代理写代码、补测试与中英文档，并遵守 `.agents/rules/code-and-pr.md` 与 `.agents/rules/docs.md`；独立分支流程下由代理勾选清单、写上 PR 号并开 PR，不自行合并。提交时逐个写出文件名 `git add`，禁用 `git add .` 和 `git stash`（所有工作树共用一个暂存栈，需要暂存时做临时提交）。结果迟迟不出、工作树文件长时间没变时，先发消息问进度。

## 3. 验收与合并

1. **审查与返工闭环**：验收代理只审查改动差异与公开导出（重点核对 `core`、`lab` 的 `index.ts` 新增导出，防止误增公开接口），确认真的做到清单写的效果且有测试测到这件事；验收代理不直接修改作者分支，发现语义或功能缺口时，把具体文件路径和行号反馈给原实现代理做精准修复。
2. **生成物与重门禁统一跑一次**：各切片合入后，统一跑一次 `pnpm sync`（同步导出、样式与文档索引）和 `pnpm --filter @astryx-vue/cli generate`；生成物遇到冲突一律重新生成，绝不手工合并，`packages/cli/src/generated/catalog.json` 有变化时确保 `.changeset/*.md` 包含 `'@astryx-vue/cli': patch`。随后集中跑一次完整检查：`pnpm check`、`pnpm vitest run packages/core/src/ssr-smoke.test.ts`（服务端渲染冒烟测试）和 `pnpm --filter @astryx-vue/docs build`（文档站构建与死链检查）。
   - 走独立分支开 PR 流程时，在专用工作树把分支与最新 `main` 合起来跑验证脚本（`vitest` 路径写到具体目录或文件）：
     ```bash
     .agents/skills/upstream-sync/scripts/verify-merged.sh <分支> <vitest 路径…>
     ```
     满负载下个别测试超时、单独重跑能过的不算失败，断言失败必须查清。输出末尾的 `regen:` 不为空时，说明合入后要重新生成 `catalog.json` 或 `core` 的 `index.ts`；多个 PR 都改了 `catalog.json` 时逐个合并，每合一个，下一个重新生成并重验。
3. 独立分支流程在持续集成（CI）全绿后执行压缩合并（squash merge）并清理工作树：
   ```bash
   gh api -X PUT repos/astryx-vue/astryx-vue/pulls/<N>/merge -f merge_method=squash
   git -C <wt> checkout -q --detach origin/main && git worktree remove -f -f <wt>
   ```
   GitHub 回 405 表示还在计算能否合并，等几秒重试。改 PR 正文用 `gh api -X PATCH repos/astryx-vue/astryx-vue/pulls/<N> -F body=@file`。

## 4. 收尾

清单上该跟的都合入后，把 `package.json` 的 `upstream.syncedTo` 改成终点标签，汇总发版说明，删除本轮清单文件。耗时命令放后台，靠完成通知继续，不要轮询。
