---
layout: component-docs
title: 批注锚点
outline: false
footer: false
---

<script setup lang="ts">
import { Badge } from '@astryx-vue/core/Badge'
import { commentPinPlacement } from '../../../../components/demos/comment-pin'
</script>

## 使用方法

`CommentPin` 是一个以头像为主的按钮，用来打开一条锚定的批注线程，或者宿主归到一起的一组线程。单线程的图钉显示领头的参与者；分组图钉最多显示三个头像圆（超过三人时显示两个加一个省略号），再显示线程总数。只要其中有未读线程，总数后面就会跟一个强调色圆点。

图钉自己不保存评论、不保存打开状态，也不算坐标。在 `@click` 里打开它批注的区域，再把这个区域的打开状态传给 `isHighlighted`。线程放在弹层里时，再把弹层触发器的 `aria-expanded` 绑到图钉上。

```vue
<script setup lang="ts">
import { CommentPin } from '@astryx-vue/core/CommentPin'
import { ref } from 'vue'

const isOpen = ref(false)
</script>

<template>
  <CommentPin
    label="打开 Ada Lovelace 的批注"
    :participants="[{ id: 'ada', name: 'Ada Lovelace', src: '/ada.jpg' }]"
    :is-highlighted="isOpen"
    :aria-expanded="isOpen"
    @click="isOpen = !isOpen"
  />
</template>
```

把锚点对准图钉逻辑上的「下-起始」角，不要对准中心。放在页边时，让图钉的起始边贴着锚点，再往上移一整个图钉的高度。叠在图片这类不跟着镜像的媒体上时，用物理方向的 `left` 和 `top` 定位；从右到左的排版里，还要再往回移一个图钉的宽度。

图钉不会自己消失。哪些讨论要显示，就只渲染哪些图钉；想藏起已解决的线程，就别再渲染它们的图钉。要移除一个正拿着焦点的图钉时，先把焦点移到评论列表里这条线程的位置、下一个图钉，或者被批注的内容上。

<ComponentAnatomy />

## 最佳实践

| 指引 | 实践 |
| --- | --- |
| <Badge variant="success">推荐</Badge> | 领头的评论者放第一个。分组时把所有不重复的参与者都传进来；图钉最多显示三个圆，其余的用省略号概括。 |
| <Badge variant="success">推荐</Badge> | `label` 写完整，比如「打开 Ada 和 Lin 的 4 条分组批注，其中 2 条未读」。头像、总数和未读点都只是装饰。 |
| <Badge variant="success">推荐</Badge> | 坐标、碰撞处理、分组，以及哪条线程打开着，都由宿主管。 |
| <Badge variant="error">避免</Badge> | 用序号当图钉的身份。批注一增删、一分组，序号就会变。 |
| <Badge variant="error">避免</Badge> | 在图钉里放链接或按钮。图钉本身就是唯一的操作。 |
| <Badge variant="error">避免</Badge> | 自己截短 `participants` 来控制省略号。 |

## 示例

<DemoExample :demo="commentPinPlacement" description="一个分组图钉叠在图片上，一个图钉在页边。点一下图钉就高亮，再点一下取消高亮。" locale="zh" title="宿主负责放置" />
