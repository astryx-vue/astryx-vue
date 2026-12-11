import { sharedWeakMap } from '../utils/sharedRealm'

/**
 * 动画器每段动画的曲线在动效时钟上哪一刻走完，以及每个句柄的曲线（知道起点之后）哪一刻走完。
 * 动画效果会在曲线走完后继续保持终值一段，所以它自己的时长说不准曲线的终点。
 * 输入暂挡（layer/inputHold）读它，不用引入动画器。
 */
export const curveEnds = sharedWeakMap<object, number>('motion/curve-ends/curve-ends', 1)
