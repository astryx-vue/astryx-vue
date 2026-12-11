import type { InjectionKey, Ref } from 'vue'

/**
 * 选择器有一次改动还在提交时为 true：列表的增删、全部添加和清空都还能聚焦，但标成忙碌，
 * 不改值也不播报。没有提供方时列表永远不忙。包不导出它，两个组件的公开 props 不变。
 */
export const transferListBusyKey: InjectionKey<Readonly<Ref<boolean>>> = Symbol('AstryxTransferListBusy')
