---
'@astryx-vue/core': patch
---

EmptyState 在 live 容器里时不再读取可见性，少一次强制样式计算。
