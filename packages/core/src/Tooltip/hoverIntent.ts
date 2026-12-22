import { realmValue, sharedKey } from '../utils/sharedRealm.js'

/** 悬停何时打开与关闭浮层。 */
export interface HoverIntent {
  /** 从进入触发器到显示的延迟（毫秒），用来过滤路过的指针。 */
  enterMs: number
  /** 从离开触发器到隐藏的延迟（毫秒），给指针留出移进浮层的时间。 */
  exitMs: number
  /**
   * 同类浮层共享的组名。同一文档内已有同组成员因悬停打开时，
   * 移入另一成员会立即打开它并关闭前一个。
   */
  group?: string
}

/** 识别器向宿主读取状态与执行的回调。 */
export interface HoverOwner {
  /** 此刻不允许显示（例如已禁用）时返回 false。 */
  canShow: () => boolean
  /** 不参与同组立即切换（例如受控或已固定）时返回 false。 */
  joinsGroup: () => boolean
  /** 浮层此刻是否已打开。 */
  isOpen: () => boolean
  show: () => void
  hide: () => void
}

interface GroupMember {
  recognizer: HoverGestureRecognizer
  owner: HoverOwner
}

/** 每个文档下各组当前悬停打开的成员。 */
const openMembers = realmValue(
  sharedKey('gestures/hover-groups', 1),
  () => new WeakMap<Document, Map<string, GroupMember>>(),
  value => value instanceof WeakMap,
)

function groupsOf(document: Document): Map<string, GroupMember> {
  let groups = openMembers.get(document)
  if (groups == null) {
    groups = new Map()
    openMembers.set(document, groups)
  }
  return groups
}

/** 单个浮层的悬停延时与同组免延迟切换计时器（不含触摸逻辑）。 */
export class HoverGestureRecognizer {
  readonly kind = 'hover'
  private enterTimer: ReturnType<typeof setTimeout> | null = null
  private exitTimer: ReturnType<typeof setTimeout> | null = null
  private membership: { document: Document, group: string } | null = null

  /**
   * 鼠标或笔进入触发器：若同文档已有同组悬停成员打开，立即接手并关闭对方；
   * 否则等待 `enterMs` 后显示。
   */
  enter(document: Document, intent: HoverIntent, owner: HoverOwner): void {
    this.cancel()
    // 已经因聚焦等原因打开的浮层不入组：只有悬停打开的才参与交接。
    if (!owner.canShow() || owner.isOpen())
      return
    const { group } = intent
    if (group != null && owner.joinsGroup()) {
      const groups = groupsOf(document)
      const open = groups.get(group)
      if (open != null && open.recognizer !== this && open.owner.isOpen()) {
        open.recognizer.handOff()
        open.owner.hide()
        this.showAsMember(document, group, owner)
        return
      }
    }
    this.enterTimer = setTimeout(() => {
      this.enterTimer = null
      if (!owner.canShow() || owner.isOpen())
        return
      if (group != null && owner.joinsGroup())
        this.showAsMember(document, group, owner)
      else
        owner.show()
    }, intent.enterMs)
  }

  /** 指针离开触发器与浮层，等待 `exitMs` 后退组并隐藏。 */
  leave(intent: HoverIntent, hide: () => void): void {
    this.cancel()
    this.exitTimer = setTimeout(() => {
      this.exitTimer = null
      this.leaveGroup()
      hide()
    }, intent.exitMs)
  }

  /** 取消挂起的显示（例如落笔按压触发器时）。 */
  cancelEnter(): void {
    if (this.enterTimer != null) {
      clearTimeout(this.enterTimer)
      this.enterTimer = null
    }
  }

  /** 取消挂起的隐藏（例如指针移进浮层表面时）。 */
  cancelExit(): void {
    if (this.exitTimer != null) {
      clearTimeout(this.exitTimer)
      this.exitTimer = null
    }
  }

  /** 取消显示与隐藏计时器。 */
  cancel(): void {
    this.cancelEnter()
    this.cancelExit()
  }

  /** 宿主因键盘聚焦、按压、Escape 等非悬停原因开关时调用，退出当前悬停组。 */
  closed(): void {
    this.leaveGroup()
  }

  private showAsMember(document: Document, group: string, owner: HoverOwner): void {
    groupsOf(document).set(group, { recognizer: this, owner })
    this.membership = { document, group }
    owner.show()
  }

  private handOff(): void {
    this.cancel()
    this.leaveGroup()
  }

  private leaveGroup(): void {
    const membership = this.membership
    if (membership == null)
      return
    this.membership = null
    const groups = groupsOf(membership.document)
    if (groups.get(membership.group)?.recognizer === this)
      groups.delete(membership.group)
  }
}
