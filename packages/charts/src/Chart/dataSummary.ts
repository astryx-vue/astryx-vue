import type { ChartValueFormat } from '../types.js'

export interface DataTableColumn {
  /** 数据列字段名，也是表头文本。 */
  readonly key: string
  readonly format: ChartValueFormat | undefined
}

/** 单列统计结果；极值记录首次出现的数据行下标。 */
export interface ColumnSummary {
  readonly key: string
  readonly points: number
  readonly missing: number
  readonly minIndex: number | null
  readonly maxIndex: number | null
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

/**
 * 在单次遍历中统计每列的总点数、缺失数以及最小/最大值所在首行下标。
 * 只有有限数值参与极值比较，其余值计入缺失；并列极值保留数据顺序中的第一行。
 */
export function summarizeColumns(
  data: readonly Record<string, unknown>[],
  keys: readonly string[],
): ColumnSummary[] {
  const missing = keys.map(() => 0)
  const minIndex: (number | null)[] = keys.map(() => null)
  const maxIndex: (number | null)[] = keys.map(() => null)
  for (let i = 0; i < data.length; i++) {
    const row = data[i]!
    for (let k = 0; k < keys.length; k++) {
      const value = row[keys[k]!]
      if (!isFiniteNumber(value)) {
        missing[k]!++
        continue
      }
      const low = minIndex[k]
      if (low == null || value < (data[low]![keys[k]!] as number))
        minIndex[k] = i
      const high = maxIndex[k]
      if (high == null || value > (data[high]![keys[k]!] as number))
        maxIndex[k] = i
    }
  }
  return keys.map((key, k) => ({
    key,
    points: data.length,
    missing: missing[k]!,
    minIndex: minIndex[k]!,
    maxIndex: maxIndex[k]!,
  }))
}
