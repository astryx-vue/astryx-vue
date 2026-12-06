# 样式约束

核心原则：使用原生 CSS（层叠样式表）变量与分层控制样式，不用 `!important` 强行提权，确保使用者能用常规选择器覆盖组件外观。

## 1. 禁止使用 `!important`

组件库和主题中一处 `!important` 都不用，优先级全部依靠 `@layer` 顺序和选择器权重解决。

- 为什么：保留使用者在自己样式表里自由覆盖组件样式的能力。
- 拦截脚本：`scripts/check-no-important.mjs`（包含在 `pnpm check` 中）。

```css
/* ❌ 用 !important 强行提权 */
.astryx-button { color: var(--color) !important; }

/* ✅ 依靠 @layer 顺序与常规选择器解决优先级 */
.astryx-button { color: var(--color); }
```

## 2. CSS 变量与样式分层

样式使用 CSS 变量和 CSS 分层，不把 UnoCSS 或 StyleX 作为使用组件的前提。层顺序与各包样式结构见 `.agents/specs/packages/README.md`。

- 为什么：使用者无需接入特定原子化样式框架，即可直接引入并定制组件样式。

## 3. 动效变量与关键帧复用

动效的时长、缓动曲线由主题 CSS 变量提供，组件 CSS 只读取变量。动画关键帧（`@keyframes`）里，共用的进场、退场放在 `packages/core/styles/motion.css`，只给某个组件用的写在该组件自己的 CSS 里；名字统一带 `astryx-` 前缀，同一个关键帧不重复定义，其他包不再定义 core 已有的关键帧（细则见 `.agents/specs/porting-principles/README.md`）。

- 为什么：让主题能够统一调节全库动效手感，避免分散定义造成维护遗漏。

## 4. `lab` 覆盖 `core` 样式的优先级与审计

`lab` 和 `core` 同处 `@layer astryx.components`。文档站在 `lab` 之后会再次引入一次 `core` 的整包样式，靠“写在后面”的同级覆盖会悄然失效。

1. 先对照上游确认这条覆盖本来就该有；上游没有的直接删掉。
2. 确认需要保留的覆盖，把 `core` 的 class 连写进选择器里提一级优先级。

- 为什么：保证覆盖效果稳定，不依赖整包样式在页面中的引入先后顺序。
- 验证脚本：动过 `lab` 样式后运行 `node scripts/lab-cascade-audit.mjs --base http://localhost:<端口>`（约 3 分钟）。

```css
/* ❌ 只写 lab 自身类名，会被后引入的 core 样式盖回 */
.astryx-media-playback-rate-button { /* ... */ }

/* ✅ 连写 core 的类名，稳定提升一级优先级 */
.astryx-button.astryx-media-playback-rate-button { /* ... */ }
```

## 5. 文档示例的盒子尺寸

文档示例的外层盒子必须贴合内容（`width: fit-content`），不要写死 `zoom` 或固定宽度去“凑”居中。总览卡片由 `apps/docs/components/demo-infra/cardFit.ts` 自动缩放居中，详情页展示区由 `stageCenter.ts` 居中。

- 为什么：写死缩放比例或固定宽度会干扰自动缩放与居中计算，导致窄屏或卡片内偏移。

- ❌ 外层容器写死固定宽度或 `zoom` 硬凑居中
- ✅ 设置 `width: fit-content`，把缩放和居中交给展示容器脚本处理
