/** 图表文档里所有示例共用的数据。 */

export const monthly = [
  { month: 'Jan', revenue: 120, cost: 80, profit: 40 },
  { month: 'Feb', revenue: 150, cost: 95, profit: 55 },
  { month: 'Mar', revenue: 135, cost: 100, profit: 35 },
  { month: 'Apr', revenue: 180, cost: 110, profit: 70 },
  { month: 'May', revenue: 210, cost: 130, profit: 80 },
  { month: 'Jun', revenue: 190, cost: 125, profit: 65 },
]

export const forecast = [
  { week: 1, actual: 52, low: 44, high: 60 },
  { week: 2, actual: 58, low: 49, high: 67 },
  { week: 3, actual: 55, low: 45, high: 66 },
  { week: 4, actual: 63, low: 52, high: 74 },
  { week: 5, actual: 68, low: 55, high: 81 },
  { week: 6, actual: 66, low: 51, high: 82 },
  { week: 7, actual: 74, low: 57, high: 91 },
]

export const experiments = [
  { group: 'A', control: 42, controlLo: 36, controlHi: 49, test: 47, testLo: 42, testHi: 53 },
  { group: 'B', control: 55, controlLo: 50, controlHi: 61, test: 58, testLo: 51, testHi: 64 },
  { group: 'C', control: 48, controlLo: 38, controlHi: 58, test: 54, testLo: 47, testHi: 60 },
  { group: 'D', control: 61, controlLo: 57, controlHi: 66, test: 63, testLo: 59, testHi: 68 },
]

export const prices = [
  { day: 'Mon', open: 100, high: 108, low: 97, close: 105 },
  { day: 'Tue', open: 105, high: 110, low: 101, close: 102 },
  { day: 'Wed', open: 102, high: 107, low: 99, close: 106 },
  { day: 'Thu', open: 106, high: 113, low: 104, close: 111 },
  { day: 'Fri', open: 111, high: 112, low: 103, close: 105 },
]

export const samples = [
  { size: 10, score: 31, other: 22, scoreTrend: 31.9 },
  { size: 20, score: 44, other: 35, scoreTrend: 38.5 },
  { size: 30, score: 38, other: 41, scoreTrend: 45.2 },
  { size: 40, score: 57, other: 36, scoreTrend: 51.8 },
  { size: 50, score: 52, other: 49, scoreTrend: 58.5 },
  { size: 60, score: 69, other: 58, scoreTrend: 65.1 },
]
