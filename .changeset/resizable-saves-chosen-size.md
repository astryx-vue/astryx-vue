---
'@astryx-vue/core': patch
'@astryx-vue/cli': patch
---

useResizable 的 autoSaveId 只保存人选过的尺寸：在分隔条上按一下没挪动、把区域调到它已有的尺寸都不再写入存储。
