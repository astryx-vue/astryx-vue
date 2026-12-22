/**
 * @file inputHold.ts
 * @input 浮层根元素、什么时候放开（promise 或动画句柄）、暂挡的范围
 * @output holdInput、isInHeldLayer：浮层在手指下呈现期间把输入挡在它外面，退场期间连内容一起挡住，
 *   以及打开着的菜单挡住从外面开始的按压；holdKeptInside：退场时焦点还留在里面的暂挡
 * @position 浮层运行时唯一的输入暂挡（对应上游 Layer/inputHold），手势宿主通过
 *   `gestures/touchHold` 问它某一下触摸要不要挡
 */

import type { InputHoldEnd, InputHoldScope, OutsideScope } from './inputHoldState'
import { registerTouchHold } from '../gestures/touchHold'
import { UIKIT_PAN } from '../motion/uikit/gestures.js'
import { parentAcrossShadow, shadowRootsOutward } from '../utils/flatTree'
import { isDocument, isElement, isNode } from '../utils/nodeType'
import { noteOutsideDismissal } from './dismissStack.js'
import { trackPresentation } from './inputHoldEntrance'
import { isInNestedLayer, makeContentInert, restoreContent } from './inputHoldInert'
import { pressHoldFor } from './inputHoldPress'
import { addShield, openToEarlierPresses, openToMouse, removeShield } from './inputHoldShield'
import { held, heldDocuments, isInputShield, isMouseLast, liveLayers, liveShields, outsideScopes, pressHolds } from './inputHoldState'

export { holdKeptInside } from './inputHoldKeptInside'
export type { InputHoldEnd, InputHoldScope } from './inputHoldState'
export { isInputShield } from './inputHoldState'

export interface InputHoldOptions {
  /** settle 时放开。 */
  until: InputHoldEnd
  /** 模态浮层进场用 `'viewport'`，非模态浮层进场用 `'surface'`，浮层退场用 `'layer'`。 */
  scope: InputHoldScope
  /**
   * 呈现时进场是谁，不是浮层自己的动画时传：进场的动画，或者播它的元素（浮层里菜单的表面）。
   * 点名的动画播完离开元素的动画列表后，仍给得出终点。内容里的动画不算进场。
   * @default 浮层自己
   */
  entrance?: Element | ReadonlyArray<Animation> | null
}

/**
 * 暂挡的 `'outside'` 范围，DropdownMenu 和建在它上面的菜单在触屏呈现下打开时用。从浮层、
 * 它的触发器、任何正在生效的挡板和装着浮层的任何 closed shadow root 外面开始的手指或笔的按压，
 * 被挡到它结束：它的事件到不了浮层所在文档的其余部分，那里响应 click 的控件收不到这一下。
 * 它的移动从不取消，所以平移照样滚动页面、双指照样缩放；它的 `touchstart` 也不取消，
 * 所以在触摸本身（而不是 click）上起作用的原生控件，比如滑块，照样能用。按压开始平移或抬起时
 * 通过 `onOutside` 关掉浮层。放开函数执行时这个范围结束。
 */
export interface OutsideInputHoldOptions {
  scope: 'outside'
  /** 打开浮层的控件。按在它上面的仍归它。 */
  owner?: Element | null
  /** 浮层之外还算浮层自己的元素（比如传送到别处的子菜单）：路径上有一个答是就算里面。 */
  contains?: (target: EventTarget) => boolean
  /** 关掉浮层。 */
  onOutside: () => void
  /**
   * 在 `start` 落下的外面按压到 `point` 时是不是已经开始平移。由调用方传进来，
   * 这个模块就不会把手势常量带进从不打开菜单的页面。
   */
  hasPanBegun: OutsideScope['hasPanBegun']
}

/** `target` 是否在一个被挡着的浮层里，沿扁平树往上找。 */
export function isInHeldLayer(target: Node | null): boolean {
  for (let node: Node | null = target; node != null; node = parentAcrossShadow(node)) {
    if (isElement(node) && held.has(node))
      return true
  }
  return false
}

/**
 * 手势宿主问的那一句：`target` 上这一下触摸要不要挡。落在挡板上的都挡；
 * 落在退场浮层里的，除了它里面的另一个浮层，什么指针都挡；落在进场浮层里的，
 * 除了鼠标都挡。什么都没挡时立刻答否。
 */
function holdsTouch(target: Node): boolean {
  const doc = isDocument(target) ? target : target.ownerDocument
  if (doc == null || !heldDocuments.has(doc))
    return false
  if (isInputShield(target))
    return true
  let isHeld = false
  for (let node: Node | null = target; node != null; node = parentAcrossShadow(node)) {
    const state = isElement(node) ? held.get(node) : undefined
    if (state == null)
      continue
    const isNested = state.layer > 0 && isInNestedLayer(target, node)
    if (state.layer > 0 && !isNested)
      return true
    if (!isNested || state.viewport > 0 || state.surface > 0)
      isHeld = true
  }
  return isHeld && !isMouseLast(doc)
}

let isRegistered = false

function startHolding(layer: Element): void {
  if (!isRegistered) {
    isRegistered = true
    registerTouchHold(holdsTouch)
  }
  const doc = layer.ownerDocument
  let layers = heldDocuments.get(doc)
  if (layers == null) {
    layers = new Set()
    heldDocuments.set(doc, layers)
  }
  layers.add(layer)
  pressHoldFor(doc)?.hold()
}

function stopHolding(layer: Element): void {
  if (held.has(layer) || outsideScopes.has(layer))
    return
  heldDocuments.get(layer.ownerDocument)?.delete(layer)
  liveLayers(layer.ownerDocument)
}

/**
 * 在 `until` settle 之前把输入挡在 `layer` 外面，返回提前放开的函数（重复调用无害）。
 * 同一个浮层上的几次暂挡叠在一起，最后一次放开时浮层才恢复。每个事件按它自己的
 * 指针判断，不看主指针，所以触屏上的鼠标在呈现期间照样能点。
 */
export function holdInput(layer: Element, options: InputHoldOptions | OutsideInputHoldOptions): () => void {
  if (options.scope === 'outside')
    return holdOutside(layer, options)
  const { until, scope, entrance } = options
  let state = held.get(layer)
  if (state == null) {
    state = { viewport: 0, layer: 0, surface: 0, shield: null, isShieldFull: false, pressOpenings: new Set(), inertContent: null }
    held.set(layer, state)
  }
  startHolding(layer)
  const isFull = scope !== 'surface'
  const raisesFullShield = isFull && (state.shield == null || !state.isShieldFull)
  if (state.shield != null && isFull && !state.isShieldFull) {
    // 只盖自己的挡板让位给盖满视口的。
    removeShield(state.shield)
    state.shield = null
  }
  if (state.shield == null) {
    state.isShieldFull = isFull || state.viewport > 0 || state.layer > 0
    state.shield = addShield(layer, state.isShieldFull)
    // 输入流最后一下是鼠标时，挡板一开始就让鼠标过去，鼠标停着的地方按下去照常生效。
    if (isMouseLast(layer.ownerDocument))
      state.shield.style.pointerEvents = 'none'
  }
  if (scope === 'viewport')
    state.viewport += 1
  else if (scope === 'layer')
    state.layer += 1
  else
    state.surface += 1
  if (scope === 'layer') {
    // 退场挡住每一种指针，鼠标也不让路。
    state.shield.style.pointerEvents = 'auto'
    state.shield.style.removeProperty('clip-path')
    if (state.layer === 1)
      state.inertContent = makeContentInert(layer, state.shield)
  }
  if (raisesFullShield)
    openToEarlierPresses(state, layer.ownerDocument)
  openToMouse(state, layer.ownerDocument)
  pressHolds.get(layer.ownerDocument)?.sync()
  const clock = layer.ownerDocument.defaultView?.performance
  const from = clock?.now() ?? 0

  let isReleased = false
  const endHold = (endedAt?: number): void => {
    if (isReleased)
      return
    isReleased = true
    const current = held.get(layer)
    if (current == null)
      return
    current.presentations?.delete(endHold)
    pressHolds.get(layer.ownerDocument)?.ended({ layer, scope, from, to: endedAt ?? clock?.now() ?? from })
    if (scope === 'viewport')
      current.viewport -= 1
    else if (scope === 'layer')
      current.layer -= 1
    else
      current.surface -= 1
    if (scope === 'layer' && current.layer === 0 && current.inertContent != null) {
      restoreContent(current.inertContent)
      current.inertContent = null
    }
    if (current.viewport === 0 && current.layer === 0 && current.surface === 0) {
      if (current.shield != null)
        removeShield(current.shield)
      held.delete(layer)
      stopHolding(layer)
    }
    pressHolds.get(layer.ownerDocument)?.sync()
  }
  if (scope !== 'layer')
    trackPresentation(layer, endHold, until, entrance)
  const release = (): void => {
    endHold()
  }
  const end = 'finished' in until ? until.finished : until
  void Promise.resolve(end).then(release, release)
  return release
}

/** `'outside'` 范围（见 {@link OutsideInputHoldOptions}）。 */
function holdOutside(
  layer: Element,
  { owner = null, contains, onOutside, hasPanBegun }: OutsideInputHoldOptions,
): () => void {
  const doc = layer.ownerDocument
  // 窗口把 closed shadow root 里任何地方的按压看成按在它的宿主上，根嵌套时是最外层的宿主。
  // 所以按在那里算浮层自己的。
  const closedHost = shadowRootsOutward(layer.getRootNode())
    .filter(({ root }) => root.mode === 'closed')
    .at(-1)
    ?.host ?? null
  const scope: OutsideScope = {
    isInside: path => path.some(target =>
      target === layer
      || (owner != null && target === owner)
      || (closedHost != null && target === closedHost)
      || (isNode(target) && liveShields.has(target))
      || contains?.(target) === true,
    ),
    onOutside,
    hasPanBegun,
  }
  outsideScopes.set(layer, scope)
  startHolding(layer)
  pressHolds.get(doc)?.sync()
  let isReleased = false
  return () => {
    if (isReleased)
      return
    isReleased = true
    if (outsideScopes.get(layer) === scope)
      outsideScopes.delete(layer)
    stopHolding(layer)
    pressHolds.get(doc)?.sync()
  }
}

/**
 * 在 `layer` 显示期间暂挡它外面的触摸输入，并返回释放函数。
 * `owner` 是打开它的控件，`onOutside` 负责关闭它。
 */
export type TouchOutsideHold = (
  layer: Element,
  owner: Element | null,
  onOutside: () => void,
) => () => void

/**
 * 手指或笔在菜单外面轻点时，在抬起瞬间关掉菜单，下方响应 click 的控件收不到这一下。
 * 平移仍会滚动页面；直接在 touch 事件上响应的原生控件（如 range）不受影响。
 */
export const holdMenuTouchOutside: TouchOutsideHold = (
  layer,
  owner,
  onOutside,
) => holdInput(layer, {
  scope: 'outside',
  owner,
  hasPanBegun: (start, point) => Math.max(Math.abs(point.clientX - start.x), Math.abs(point.clientY - start.y)) >= UIKIT_PAN.hysteresis.value,
  onOutside: () => {
    noteOutsideDismissal()
    onOutside()
  },
})
