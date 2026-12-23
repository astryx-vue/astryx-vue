---
'@astryx-vue/core': patch
---

修复 `Layout` 在动态插槽（如 `<template v-if="hasRail" #start>`）随响应式状态或视口断点切换时因缓存非响应式 `useSlots()` 导致侧栏区域不更新的问题。
