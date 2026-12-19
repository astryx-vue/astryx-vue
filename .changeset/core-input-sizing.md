---
'@astryx-vue/core': minor
---

- `DateTimeInput`、`DateRangeInput` 校验真实公历日期：非法值按空显示，非法 `min`/`max` 按无边界处理，打开弹层或底部面板不再滚动或抛错；合法日期配无效时间时保留日期并清空时间。
- `Tooltip` 与 `useTooltip` 新增 `maxWidth`（默认 `300px`），仅接受正有限像素数或无正负号、无指数的正 CSS 长度，其他值在客户端与 SSR 下一致回退到 `300px`。
- `DropdownMenu` 统一 `action`、`sub-menu`、`checkbox`、`radio` 行的 `sm`/`md`/`lg` 块向内边距，指示器保持 20/24px 且不撑高行。
- `Slider` 在非整除 `step` 下，指针拖到或点击轨道终点以及 `max` 标记时返回精确 `max`，相邻内部位置仍按原规则吸附到 `step`。
