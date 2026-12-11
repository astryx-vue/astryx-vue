---
'@astryx-vue/core': minor
---

`createAnimator` 和 `useAnimator` 返回的 animator 新增 `shift(offsets)`：把通道平移一段距离、原有运动照常继续。布局把元素挪了 `dy` 之后，调用 `shift({ y: -dy })` 就能让它留在原来的屏幕位置。正在弹簧上的通道保留弹簧、速度和目标接着走；惯性滑行整段平移（透明度从平移后的值接着滑，仍停在 0 或 1）；静止的通道直接挪过去并停住。
