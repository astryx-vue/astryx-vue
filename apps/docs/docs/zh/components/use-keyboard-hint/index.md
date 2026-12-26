---
layout: component-docs
title: useKeyboardHint
outline: false
footer: false
---

<script setup lang="ts">
import { Badge } from '@astryx-vue/core/Badge'
import { useKeyboardHintStarRating } from '../../../../components/demos/use-keyboard-hint'
</script>

## 使用方法

一组靠方向键移动的控件，第一次被键盘点进来时，在当前项旁边提示一句「用方向键移动」。这是给看得见键盘用户的：告诉他方向键在这个组里能走。提示里的方向键用 `Kbd` 画，用 `fixed` 定位在当前项下方、起始边和它对齐（放不下时挪回视口），所以不会被滚动容器裁掉，并且是 `aria-hidden`。它会一直停留，直到按下方向键、按下 Escape（只关提示，焦点不动）或焦点离开这个组；关掉之后这个实例就不再提示。自己搭 roving-tabindex 控件时才会直接用到这个 hook；`SegmentedControl` 已自动挂载（工具栏外提示四向箭头，工具栏内提示左右箭头），`Toolbar` 和 `TabList` 不会替你挂。

hook 返回的 `Hint` 组件要放在这一组容器里面，作为最后一个子元素。

```ts
import { useKeyboardHint } from '@astryx-vue/core'
```

## 建议

| 指引 | 实践 |
| --- | --- |
| <Badge variant="success">推荐</Badge> | 返回的 `onFocus` 和 `onKeyDown` 要和你自己的处理函数叠加，不要替换：先调 `onKeyDown`（它只负责收起提示，不会拦截），再调你的导航处理。 |
| <Badge variant="success">推荐</Badge> | `Hint` 渲染成这一组容器的最后一个子元素；它是 `fixed` 定位且 `aria-hidden`，所以不影响布局，也不进无障碍树。 |
| <Badge variant="success">推荐</Badge> | `orientation` 要和控件真正响应的方向一致，提示才会画对图标。 |
| <Badge variant="error">避免</Badge> | 用在单个控件，或者没有 roving-tabindex 导航的控件上；只有「方向键在一组里移动焦点」时这个提示才有意义。 |

## 示例

<DemoExample
  :demo="useKeyboardHintStarRating"
  description="一个只有一个 Tab 停靠点的自制五星评分，直接调用 useKeyboardHint：Tab 进来时出现「← → 切换」提示，第一次按方向键它就消失，再 Tab 回来也不会再出现。"
  locale="zh"
  title="useKeyboardHint — 方向键提示"
/>
