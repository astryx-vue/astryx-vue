/**
 * @file childrenStatus.ts
 * @input 一行子行的加载状态、文字和重试动作
 * @output ChildrenStatus：子行加载中或失败时跟在这一行下面的状态行内容
 * @position lab 内部，useTableTreeDataSource 用。不从 lab 入口导出。
 */

import type { PropType } from 'vue'
import { Banner, Button } from '@astryx-vue/core'
import { defineComponent, h } from 'vue'
import { loadingMessage } from '../internal/loadingMessage'
import { useStatusAnnouncement } from '../internal/statusAnnouncement'

/** 树形展开按钮：不是菜单触发器，也不是行展开详情的开关。 */
const TREE_EXPANDER = 'button[aria-expanded]:not([aria-haspopup]):not(.astryx-table__expander--column)'

export const ChildrenStatus = defineComponent({
  name: 'AstryxTableTreeChildrenStatus',
  props: {
    isFailed: { type: Boolean, required: true },
    loadingLabel: { type: String, required: true },
    errorLabel: { type: String, required: true },
    retryLabel: { type: String, required: true },
    /** 父行的 `<tr>`，重试时焦点回到它的展开按钮。 */
    parentRow: { type: Function as PropType<() => HTMLTableRowElement | null>, required: true },
    onRetry: { type: Function as PropType<() => void>, required: true },
  },
  setup(props) {
    // 这一行只在父行显示时挂着，所以收起的父行下面什么都不念。
    useStatusAnnouncement(
      () => (props.isFailed ? props.errorLabel : props.loadingLabel),
      () => (props.isFailed ? 'assertive' : 'polite'),
    )

    function retry(): void {
      // 子行到了这一行就没了，焦点先回到父行的展开按钮。
      props.parentRow()?.querySelector<HTMLElement>(TREE_EXPANDER)?.focus()
      props.onRetry()
    }

    return () => h('div', {
      'class': 'astryx-table-tree-status',
      'aria-busy': props.isFailed ? undefined : 'true',
    }, [
      props.isFailed
        ? h(Banner, { status: 'error', title: props.errorLabel }, {
            end: () => [h(Button, { label: props.retryLabel, size: 'sm', onClick: retry })],
          })
        : loadingMessage(props.loadingLabel, 'sm'),
    ])
  },
})
