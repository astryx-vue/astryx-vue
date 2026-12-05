---
title: 动画与过渡
---

# 动画与过渡

界面的动效就像演员走位时的节奏感：太快了显得生硬突兀，太慢了又让人觉得卡顿拖沓。astryx-vue 的动效体系沿袭了 Astryx 的标准规范，旨在提供干脆、克制且符合物理规律的交互体验。

## 动画时长梯级（Duration）

动画时长基于 Neutral 预设的运动刻度计算而成。系统划定了三个基础参考档位：
- **快速交互（fast）：** `125ms`，适合开关、复选框点击、图标翻转等微小的即时反馈。
- **常规操作（medium）：** `300ms`，适合下拉菜单展开、卡片悬浮浮起等大多数界面过渡。
- **大型进出场（slow）：** `700ms`，适合大型全屏抽屉、模态弹窗的推入推出。

相邻档位之间按照约 0.75 的步长递增或递减，最终结果四舍五入精确到 5 毫秒，避免出现不规则的零碎时间。

## 缓动曲线（Easing）

核心是一条标准缓动曲线，另外三条各管一种场景：
- **`--astryx-ease-standard`**：`cubic-bezier(0.24, 1, 0.4, 1)`，起步快、快到终点时慢慢落定，用于状态切换。
- **`--astryx-ease-entrance`** 和 **`--astryx-ease-move`**：进场和屏幕内移动用的曲线，默认就等于标准曲线。
- **`--astryx-ease-exit`**：`cubic-bezier(0.3, 0, 0.6, 0.6)`，越走越快，用于东西离开。

收起、关闭这类退场用 `--astryx-duration-exit`，它默认指向 `--astryx-duration-fast`。

## 节奏和性格：tempo 与 character

主题的 `motion` 里有两个旋钮，不用一个个改时长就能换整体手感：

- **`tempo`**：整体快慢，范围 0.75 到 1.5，默认 1。数字越大越慢：`1.2` 表示每个时长都乘以 1.2，再取整到毫秒。超出范围的值会被夹到边界。组件里的弹簧动画（比如 `useAnimator`）也跟着这个节奏走。
- **`character`**：进场和移动的「性格」。`'crisp'` 干脆利落，`'expressive'` 带一点回弹，`'standard'`（默认）就用标准曲线。退场曲线不受影响。

```ts
const calm = defineTheme({
  name: 'calm',
  motion: { tempo: 1.2, character: 'expressive' },
})
```

几条规则：
- 写了 `fast`、`medium`、`ratio` 这组时长刻度时，刻度算出的时长优先，`tempo` 只缩放刻度没管到的那些。刻度要写就三个都写全，缺一个会直接报错，而不是悄悄丢掉。
- `tokens` 里明确写的值永远最优先。
- 子主题（`extends`）没写的旋钮沿用父主题的。自适应规则（`adaptations`）里也能写这两个旋钮，比如触屏上放慢一点。
- 不写 `motion` 的主题不会输出任何动效 token，渲染结果和以前完全一样。

## 对所有人减少动效：reducedMotion

`reducedMotion` 决定主题跟谁的「减少动态效果」设置走。`'system'`（默认）跟每个人自己的系统设置；`'always'` 让主题里的所有人都按减少动效来，不管系统里开没开：

```ts
const calm = defineTheme({
  name: 'calm',
  motion: { reducedMotion: 'always' },
})
```

`Theme` 会在自己的根元素上写 `data-astryx-reduced-motion` 标记，根主题还会写到 `<html>` 上，所以传送到 `<body>` 的对话框、菜单、Toast 也跟着走。core、lab、charts 里所有响应「减少动态效果」的组件样式都同样认这个标记，脚本里的读取方（动画器和它的弹簧、流式文字、聊天滚动、Carousel 和 BottomSheet 的滚动、按压反馈、MobileNav、TabBar、3D 图表的自动旋转等）也一样：`'always'` 下的表现和打开系统设置完全相同。旋转、滑动、开关拇指的移动立刻落定；手指操作时浮层进场按下文那样原地淡入。服务端渲染会输出这个标记，水合时不会突然动起来。嵌套主题可以再加上 `'always'`，但取消不了外层主题的：没有哪个值能放松减少动效。`reducedMotion` 是整个主题的设置：子主题通过 `extends` 继承它，自适应规则（`adaptations`）里不能写。

## 共享进出场关键帧

在 `@astryx-vue/core` 的 `styles/motion.css` 中，我们预制了一组通用的进入与退出 CSS 类名。只要你的项目引入了 `@astryx-vue/core/styles.css` 或者使用了带样式的组件，就可以在任何你自己的 HTML 元素或 Vue 过渡（`<Transition>`）中直接复用它们：

| 进场类名 / 出场类名 | 动画视觉效果 |
| --- | --- |
| `astryx-motion-fade-in` / `astryx-motion-fade-out` | 纯淡入 / 纯淡出 |
| `astryx-motion-scale-in` / `astryx-motion-scale-out` | 缩放轻微放大进场 / 缩小退场 |
| `astryx-motion-slide-in-above` / `out` | 从上方轻微滑入 / 向上滑出 |
| `astryx-motion-slide-in-below` / `out` | 从下方轻微滑入 / 向下滑出 |
| `astryx-motion-slide-in-start` / `out` | 从行起始侧（默认左侧）滑入 / 滑出 |
| `astryx-motion-slide-in-end` / `out` | 从行结束侧（默认右侧）滑入 / 滑出 |

位移距离和缩放比例分别由 `--astryx-motion-offset` 与 `--astryx-motion-scale-from` 变量控制。

## 关爱易眩晕用户：无障碍减少动效支持

如果用户在操作系统的辅助功能中开启了「减少动态效果（prefers-reduced-motion: reduce）」，astryx-vue 会自动做出安全响应：
- 所有位移距离和缩放比例自动归零。
- 透明度直接瞬间跳到最终可见状态。
- 通用共享类的过渡时间自动缩短为极微小的 `0.01ms`，彻底避免画面大幅晃动对晕动症或光敏感用户造成身体不适。
- 浮层（Popover、Tooltip、HoverCard、菜单、Selector 的列表）和 Dialog 的进场不再移动和缩放：主指针是粗略指针（手指）时原地淡入，200ms、缓入缓出；用鼠标时直接出现。

**注意：** 为了保证关键交互状态不发生破坏性错位，组件自身特定的内部时长 token 保持原值，无障碍规则主要通过限制大幅位移与缩放来保障体验。

## 在自己的 CSS 里用动效 token

动效 token 都是 CSS 自定义属性，普通 CSS 直接用 `var()` 读。用 Web Animations API 时，先用 `getComputedStyle` 读出 token 的值。动画的时长用 `--astryx-duration-*`，缓动用 `--astryx-ease-*`，这样它会跟着主题的动效走。开启「减少动态效果」时，保留状态变化，去掉位移：不移动、不缩放、不裁切。鼠标和触控板下变化立即发生；手指下只做透明度的交叉淡入，不超过 200ms。

```css
.panel {
  transition:
    transform var(--astryx-duration-medium) var(--astryx-ease-entrance),
    opacity var(--astryx-duration-medium) var(--astryx-ease-entrance);
}
.panel[data-hidden] {
  transform: translateY(16px);
  opacity: 0;
  /* 离开时用退场 token。 */
  transition:
    transform var(--astryx-duration-exit) var(--astryx-ease-exit),
    opacity var(--astryx-duration-exit) var(--astryx-ease-exit);
}

@media (prefers-reduced-motion: reduce) {
  /* 不位移：面板直接出现在最终位置。 */
  .panel,
  .panel[data-hidden] {
    transform: none;
    transition: none;
  }
}

@media (prefers-reduced-motion: reduce) and (pointer: coarse) {
  /* 手指下改成一小段交叉淡入，进出都一样。 */
  .panel,
  .panel[data-hidden] {
    transition: opacity 200ms linear;
  }
}
```

## 手指下的进场和退场

在手机、平板这类主指针是手指的设备上，模态浮层进场的那一小段时间里，点哪里都不算：

- Dialog、Drawer、MobileNav 打开后，进场动画播完之前，手指和笔的点击、拖动都到不了页面和浮层（MobileNav 最多挡 300ms）。键盘和读屏软件不受影响，进场一结束就恢复。
- 主指针是鼠标的设备（包括带触屏的笔记本）上什么都不挡。触屏上接着的鼠标照样能点：鼠标停着不动时，它所在的那一点也能直接按下去。
- 进场开始前就按在屏幕上的手指，抬起时照常落到它下面的东西上，会被轻触关闭的浮层照样关。
- BottomSheet 关闭滑出期间，页面照常可点。焦点还留在抽屉里时（打开前没有焦点可还），抽屉内容不藏起来，但只有 Tab 能用；焦点一离开，抽屉整个变成不可操作，直到滑出结束。

## 动态效果预览

点击下方的重播按钮，可以实时观察不同动画档位的过渡节奏（如果你在系统设置里开启了减少动态效果，方块会直接停留在最终位置）：

<TokenReference locale="zh" motion :sections="['duration', 'ease']" />
