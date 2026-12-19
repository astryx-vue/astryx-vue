---
'@astryx-vue/cli': patch
---

`doctor` 新增 `page-color-scheme` 启发式检查：应用加载 `reset.css`，自己却画固定浅色或用 `.dark` 换色、又没有声明页面 `color-scheme` 时，会提示对应的 Vue 修复写法；无法可靠判断的 Tailwind 类、Sass 和构建后 CSS 保持安静。`composable`、`component`、`docs`、`template` 和未知命令的近名建议现在能把 `createAnimator`、`createDragToSnapPoints`、`createPanGesture` 导向对应的 `use…` 组合式函数文档。
