/**
 * @file useDiffFolds.ts
 * @output useDiffFolds、renderedAnnotation、isRenderableAnnotation
 * @position CodeDiff 内部折叠状态管理：超长文件与整块替换 hunk 默认折叠，含批注时自动展开
 */

import type { ComputedRef, Ref, VNodeChild } from 'vue'
import type { DiffFile } from './diffTypes.js'
import type { CodeDiffLineRef } from './types.js'
import { Comment, computed, Fragment, isVNode, shallowRef, Text } from 'vue'
import { lineRef, MAX_UNFOLDED_CHANGED_LINES, refKey } from './rows.js'

/** 判断批注返回值是否有可渲染内容；排除 null、undefined、布尔值、空字符串、注释节点及空片段。 */
export function renderedAnnotation(note: VNodeChild): VNodeChild | null {
  if (note == null || typeof note === 'boolean' || note === '')
    return null
  if (Array.isArray(note)) {
    const hasContent = note.some(item => renderedAnnotation(item) != null)
    return hasContent ? note : null
  }
  if (isVNode(note)) {
    if (note.type === Comment)
      return null
    if (note.type === Text)
      return renderedAnnotation(note.children as VNodeChild)
    if (note.type === Fragment)
      return renderedAnnotation(note.children as VNodeChild)
  }
  return note
}

export function collectAnnotations(
  file: DiffFile,
  annotate: ((ref: CodeDiffLineRef) => VNodeChild) | undefined,
): ReadonlyMap<string, VNodeChild> {
  const notes = new Map<string, VNodeChild>()
  if (annotate == null)
    return notes
  for (const hunk of file.hunks) {
    for (const line of hunk.lines) {
      const ref = lineRef(line)
      if (ref != null) {
        const note = renderedAnnotation(annotate(ref))
        if (note != null)
          notes.set(refKey(ref), note)
      }
    }
  }
  return notes
}

function findAnnotatedHunks(
  file: DiffFile,
  notes: ReadonlyMap<string, VNodeChild>,
): Set<number> {
  const hunks = new Set<number>()
  if (notes.size === 0)
    return hunks
  file.hunks.forEach((hunk, hunkIndex) => {
    const isAnnotated = hunk.lines.some((line) => {
      // 整块替换折叠时上下文行依然可见。
      if (hunk.isReplacedBlock === true && line.kind === 'context')
        return false
      const ref = lineRef(line)
      return ref != null && notes.has(refKey(ref))
    })
    if (isAnnotated)
      hunks.add(hunkIndex)
  })
  return hunks
}

export interface DiffFolds {
  unfoldedChangedLines: ComputedRef<number>
  isLargeFile: ComputedRef<boolean>
  isFileFolded: ComputedRef<boolean>
  toggleFile: () => void
  expandedBlocks: ComputedRef<ReadonlySet<number>>
  toggleBlock: (hunkIndex: number) => void
  notes: ComputedRef<ReadonlyMap<string, VNodeChild>>
}

export function useDiffFolds(
  file: Ref<DiffFile>,
  annotate: () => ((ref: CodeDiffLineRef) => VNodeChild) | undefined,
): DiffFolds {
  const counts = computed(() => {
    let changed = 0
    let hasReplacedBlock = false
    for (const hunk of file.value.hunks) {
      if (hunk.isReplacedBlock === true) {
        hasReplacedBlock = true
        continue
      }
      for (const line of hunk.lines) {
        if (line.kind !== 'context')
          changed++
      }
    }
    return { changed, hasReplacedBlock }
  })
  const unfoldedChangedLines = computed(() => counts.value.changed)
  const isLargeFile = computed(() => counts.value.changed > MAX_UNFOLDED_CHANGED_LINES)
  const notes = computed(() => collectAnnotations(file.value, annotate()))
  const annotatedHunks = computed(() => isLargeFile.value || counts.value.hasReplacedBlock
    ? findAnnotatedHunks(file.value, notes.value)
    : new Set<number>())

  const fileToggle = shallowRef<{ file: DiffFile, isExpanded: boolean } | null>(null)
  const isFileFolded = computed(() => {
    if (!isLargeFile.value)
      return false
    const toggle = fileToggle.value
    const isExpanded = toggle?.file === file.value ? toggle.isExpanded : annotatedHunks.value.size > 0
    return !isExpanded
  })

  const blockToggles = shallowRef<{ file: DiffFile, isExpanded: ReadonlyMap<number, boolean> } | null>(null)
  function isBlockExpanded(hunkIndex: number): boolean {
    const toggles = blockToggles.value?.file === file.value ? blockToggles.value.isExpanded : null
    return toggles?.get(hunkIndex) ?? annotatedHunks.value.has(hunkIndex)
  }

  let lastKey = ''
  let lastSet: ReadonlySet<number> = new Set()
  const expandedBlocks = computed<ReadonlySet<number>>(() => {
    const open = file.value.hunks.flatMap((hunk, hunkIndex) =>
      hunk.isReplacedBlock === true && isBlockExpanded(hunkIndex) ? [hunkIndex] : [])
    const key = open.join(',')
    if (key !== lastKey) {
      lastKey = key
      lastSet = new Set(open)
    }
    return lastSet
  })

  return {
    unfoldedChangedLines,
    isLargeFile,
    isFileFolded,
    toggleFile: () => {
      fileToggle.value = { file: file.value, isExpanded: isFileFolded.value }
    },
    expandedBlocks,
    toggleBlock: (hunkIndex) => {
      const previous = blockToggles.value?.file === file.value ? blockToggles.value.isExpanded : null
      const next = new Map(previous)
      next.set(hunkIndex, !isBlockExpanded(hunkIndex))
      blockToggles.value = { file: file.value, isExpanded: next }
    },
    notes,
  }
}
