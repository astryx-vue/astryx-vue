import type { Component, ShallowRef } from 'vue'
import { defineComponent, h, onMounted, shallowRef, watch } from 'vue'
import { createDevWarnings } from '../composables/internal/devWarnings.js'

type BottomSheetImport = () => Promise<{ default: Component }>

function importBottomSheet(): Promise<{ default: Component }> {
  return import('./BottomSheet.vue')
}

/** 已加载的 BottomSheet；没加载完是 `null`。所有按需加载的底部弹层共用这一份。 */
const loadedBottomSheet: ShallowRef<Component | null> = shallowRef(null)
const warn = createDevWarnings()
let pending: Promise<boolean> | null = null
let importSheet: BottomSheetImport = importBottomSheet

/**
 * 开始加载底部弹层模块，同时只有一次请求，返回是否加载成功。
 * 失败不会变成没人接的 Promise 拒绝，开发构建里警告一次，也不记住这次失败：下一次调用重新请求。
 */
function loadBottomSheet(): Promise<boolean> {
  if (loadedBottomSheet.value != null)
    return Promise.resolve(true)
  pending ??= importSheet().then(
    (module) => {
      loadedBottomSheet.value = module.default
      return true
    },
    () => {
      warn('BottomSheet', 'The bottom sheet could not load, so it is not shown. The next open tries again.', 'sheet-load-failed')
      return false
    },
  ).finally(() => {
    pending = null
  })
  return pending
}

/**
 * 先把模块加载好、什么都不渲染：底部弹层可能成为呈现方式时调用，打开时立刻就有。
 * 加载失败是预加载自己的结果（返回 `false`）；真正打开时会再请求一次。
 */
export function preloadBottomSheet(): Promise<boolean> {
  return loadBottomSheet()
}

/**
 * 按需加载的 BottomSheet：只在底部弹层真正进入组件树时请求，只用锚定浮层的页面
 * 不会加载它（以及它的手势）。菜单、Popover、选择器、Tokenizer 和 PowerSearch 的底部弹层呈现共用。
 *
 * 加载失败只缺这一块，页面其余部分照常：开着的弹层关回去（发出 `update:isOpen` 和 `openChange`），
 * 触发器照常能用，下一次打开重新加载；同时发出 `loadFailure`。加载时本来就关着的弹层不报告关闭。
 */
export const LazyBottomSheet = defineComponent({
  name: 'AstryxLazyBottomSheet',
  inheritAttrs: false,
  props: {
    isOpen: { type: Boolean, default: false },
  },
  emits: {
    'update:isOpen': (_isOpen: boolean) => true,
    'openChange': (_isOpen: boolean) => true,
    'loadFailure': () => true,
  },
  setup(props, { attrs, slots, emit }) {
    async function ensureLoaded(): Promise<void> {
      if (await loadBottomSheet())
        return
      emit('loadFailure')
      if (!props.isOpen)
        return
      emit('update:isOpen', false)
      emit('openChange', false)
    }

    onMounted(() => {
      void ensureLoaded()
      watch(() => props.isOpen, (open) => {
        if (open && loadedBottomSheet.value == null)
          void ensureLoaded()
      })
    })

    return () => {
      const sheet = loadedBottomSheet.value
      if (sheet == null)
        return null
      return h(sheet, {
        ...attrs,
        'isOpen': props.isOpen,
        'onUpdate:isOpen': (open: boolean) => emit('update:isOpen', open),
        'onOpenChange': (open: boolean) => emit('openChange', open),
      }, slots)
    }
  },
})

/** 只给测试用：回到没加载过的状态，可以换掉加载函数。 */
export function resetBottomSheetLoaderForTest(importer: BottomSheetImport = importBottomSheet): void {
  loadedBottomSheet.value = null
  pending = null
  importSheet = importer
}
