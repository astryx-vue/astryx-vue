---
name: upstream-sync
description: 把 astryx-vue 跟进到上游 meta/astryx 的指定版本。用在「追上游」「同步 v0.x.y」「处理待更新清单」「派代理移植上游改动」这类任务上。
---

# 追上游操作手册

看什么、清单怎么写、怎么判断见 `.agents/specs/upstream-sync/README.md`，本手册只写执行步骤。

## 1. 整理清单

1. 起点取根目录 `package.json` 的 `upstream.syncedTo`，选一个上游稳定标签作终点，一轮做完前不换。
2. 准备上游克隆：`../astryx-upstream` 不存在时运行 `git clone --filter=blob:none --no-checkout https://github.com/meta/astryx.git ../astryx-upstream`；已存在时运行 `git -C ../astryx-upstream fetch --tags origin`。
3. 读区间内各包 `CHANGELOG.md` 的版本段落，再用 `git diff --stat` 看净改动集中在哪，尤其是没写更新日志的 `lab`。把同一件事的条目合并，按组件写下最终意图和 Vue 版怎么跟，写进 `upstream-sync/<起点>..<终点>.md`。

## 2. 派发移植

- 按清单的分节分组，同时运行的代理不超过 `4～5` 个，互相不改同一批文件。每个代理拿到：负责的分节、清单路径、基于 `origin/main` 的独立分支 `feat/sync-<任务名>`，以及别人正在改的共享文件（如组件目录、`apps/docs/styles/global.css`）。
- 动效、手势、焦点、弹层定位等复杂交互用能力强的模型；文档、CLI、模板、主题文案用便宜的模型。
- 代理只写代码、补测试与中英文档、在清单里勾选并写上 PR 号、开 PR（遵守 `.agents/rules/code-and-pr.md` 与 `.agents/rules/docs.md`）；不合并 PR，不用 `git stash`（所有 worktree 共用一个 stash 栈，需要暂存时做临时提交）。
- 代理因额度耗尽停下时，恢复后让原代理接着做；结果迟迟不出、worktree 文件长时间没变时，先发消息问进度。

## 3. 验收与合并

1. 看一眼 PR 是否真的做到清单写的效果、有没有测到这件事的测试；查看 `core`、`lab` 的 `index.ts` 新增导出，防止误增公开 API。
2. 在专用 worktree 把分支与最新 `main` 合起来跑检查（`vitest` 路径要写到具体目录或文件）：
   ```bash
   .agents/skills/upstream-sync/scripts/verify-merged.sh <分支> <vitest 路径…>
   ```
   - 满负载下个别测试超时、单独重跑能过的不算失败；断言失败必须查清。
   - 输出末尾的 `regen:` 不为空，说明合入后要重新生成 `catalog.json` 或 `core` 的 `index.ts`：让分支合入 `main`、重新生成并推送后再验。多个 PR 都改了 `catalog.json` 时逐个合并，每合一个，下一个重新验。
3. CI 全绿后 squash 合并并清理 worktree：
   ```bash
   gh api -X PUT repos/astryx-vue/astryx-vue/pulls/<N>/merge -f merge_method=squash
   git -C <wt> checkout -q --detach origin/main && git worktree remove -f -f <wt>
   ```
   GitHub 回 405 表示还在计算能否合并，等几秒重试。改 PR 正文用 `gh api -X PATCH repos/astryx-vue/astryx-vue/pulls/<N> -F body=@file`。

## 4. 收尾

清单上该跟的都合入后，把 `package.json` 的 `upstream.syncedTo` 改成终点标签，汇总发版说明，删除本轮清单文件。耗时命令放后台，靠完成通知继续，不要轮询。
