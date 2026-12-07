---
name: upstream-sync
description: 把 astryx-vue 跟进到上游 meta/astryx 的指定版本。用在「追上游」「同步 v0.x.y」「处理待更新清单」「派代理移植上游改动」这类任务上。
---

# 追上游操作手册

清单格式、组件分档与判断准则见 `.agents/specs/upstream-sync/README.md`，本手册只写执行步骤。

## 1. 准备与生成清单

1. 查看根目录 `package.json` 的 `upstream.syncedTo` 确定起点标签，选定上游稳定标签作终点并冻结，一轮完成前不更换。
2. 按规约整理 `upstream-sync/<起点标签>..<终点标签>.md`：先取上游各包 `CHANGELOG.md` 中区间内的版本段落作主干，关键组件再看 `doc.mjs` 对比、净代码 diff 和新增测试。每个关键组件可交给一个代理单独整理。取数先跑：
   ```bash
   node .agents/skills/upstream-sync/scripts/component-brief.mjs <组件> <起点标签> <终点标签>
   ```
   一次输出该组件的 CHANGELOG 候选条目（已带规约编号）、`doc.mjs` 的 props 与 theming 对比、上游源码改动规模、上游新增与删除的测试标题，以及 Vue 版现有测试标题索引。候选条目按名字匹配，归属仍要自己判断；Vue 目录名和上游不同时加 `--vue-dir <目录名>`。
3. 查阅上游代码使用本地克隆 `../astryx-upstream`（partial clone，按需拉取，稍慢正常）：
   - 读终态文件：`git -C ../astryx-upstream show <终点标签>:<路径>`
   - 看单次提交：`git -C ../astryx-upstream show <hash>`

## 2. 按组件派发移植任务

- **控制并发与范围**：同时运行的代理不超过 `4～5` 个，彼此不修改同一批文件；派发时必须注明各自负责的组件、清单文件路径、基于 `origin/main` 的独立分支名 `feat/sync-<任务名>`（互不叠放），以及别的代理正在改动的共享文件（如组件目录、`apps/docs/styles/global.css`）。
- **模型分工**：动效、手势、焦点、弹层定位等复杂交互使用能力强的模型；文档、CLI、模板、主题文案使用便宜的模型。
- **代理操作边界**：代理只负责写代码、补测试与中英文档、记录清单结论并开 PR（遵守 `.agents/rules/code-and-pr.md` 与 `.agents/rules/docs.md`）；**不合并 PR、不改清单结论以外的内容、不使用 `git stash`**（所有 worktree 共用同一个 stash 栈，容易误弹出他人改动；需暂存时做临时提交）。
- **异常处理**：代理因额度耗尽中途停下时，恢复后让原代理接着做，不要重新派；发现结果迟迟不出且 worktree 文件修改时间长期不变，先发消息询问进度。

## 3. 验收与合并

1. **审核结论与公开导出**：核对每条结论的依据是否站得住（对照 `.agents/specs/upstream-sync/README.md`），确认 `已做` 条目都有对应的 PR 与测试；查看 `core`、`lab` 的 `index.ts` 新增导出，防止误增公开 API。
2. **合并态验证**：用本目录脚本在专用 worktree（`.claude/worktrees/verify-tmp`）把分支与最新 `main` 合起来跑检查（`vitest` 路径需写到具体目录或文件）：
   ```bash
   .agents/skills/upstream-sync/scripts/verify-merged.sh <分支> <vitest 路径…>
   ```
   - 满负载下个别已知测试超时（报 `Test timed out` 且单独重跑可通过）不算失败；断言失败必须查清。
   - 输出末尾的 `regen:` 不为空时，说明合入后需要重新生成 `catalog.json` 或 `core` 的 `index.ts`，让分支合入 `main`、重新生成并推送后再验。
   - 多个 PR 都改了 `catalog.json` 时必须逐个合并，每合入一个，下一个重新跑 `verify-merged.sh`。
   - 若代理交了互相叠放的 PR，把 `main` 合进最上层分支、重新生成并验证通过后只合并最上层 PR，中间 PR 留言说明后关闭。
3. **Squash 合并与清理**：等 CI（持续集成）全绿且 `mergeable_state` 不是 `unknown` 后执行合并（GitHub 偶尔回 405 表示正在计算可合并性，等几秒重试；改 PR 正文用 `gh api -X PATCH repos/astryx-vue/astryx-vue/pulls/<N> -F body=@file`，不用 `gh pr edit`）：
   ```bash
   gh api -X PUT repos/astryx-vue/astryx-vue/pulls/<N>/merge -f merge_method=squash
   git -C <wt> checkout -q --detach origin/main && git worktree remove -f -f <wt>
   ```

## 4. 抽查与收尾

- **随机抽查**：每轮由维护者随机抽 `10～20` 条（至少一半是 `已有`）亲自核对，或交给另一位不知原结论的代理重判。
- **结束本轮**：清单全部条目都有结论、且没有 `待做` 和 `待补测试` 后，把 `package.json` 的 `upstream.syncedTo` 改成终点标签，汇总发版说明，删除本轮的 `upstream-sync/<起点标签>..<终点标签>.md`。
- **运行习惯**：耗时命令放后台，靠完成通知继续，不要轮询；汇报前确认自己启动的后台命令均已结束。
