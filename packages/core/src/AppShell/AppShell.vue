<script setup lang="ts">
import type { StyleValue } from 'vue'
import type { AppShellEmits, AppShellProps, AppShellSlots } from './types.js'
import { computed, getCurrentInstance, inject, onMounted, provide, reactive, ref, useAttrs, useId, useSlots, useTemplateRef, watch } from 'vue'
import { isDevBuild } from '../composables/internal/devBuild.js'
import { createDevWarnings } from '../composables/internal/devWarnings.js'
import { focusForLastInputTemporarily } from '../composables/internal/focusReturn.js'
import { observeMainOverflow } from '../composables/internal/mainOverflow.js'
import { isModifiedClick } from '../composables/internal/menuActivation.js'
import { attachScrollKeyboardDelegation } from '../composables/internal/scrollKeyboardDelegation.js'
import { appShellMobileKey } from '../composables/useAppShellMobile.js'
import { emptyLayoutSlots, layoutAreaKey, layoutContainerKey, layoutDividerKey, layoutSlotsKey } from '../Layout/context.js'
import Layout from '../Layout/Layout.vue'
import LayoutContent from '../Layout/LayoutContent.vue'
import LayoutHeader from '../Layout/LayoutHeader.vue'
import LayoutPanel from '../Layout/LayoutPanel.vue'
import { useComponentMessages } from '../locale/context.js'
import { layoutMessages } from '../locale/messages/layout.js'
import { navMessages } from '../locale/messages/nav.js'
import MobileNavDrawer from '../MobileNav/MobileNavDrawer.vue'
import MobileNavToggle from '../MobileNav/MobileNavToggle.vue'
import { sideNavShellKey } from '../SideNav/context.js'
import SideNavRenderMode from '../SideNav/SideNavRenderMode.vue'
import { DEFAULT_WIDTH_BREAKPOINTS } from '../Theme/adaptationTypes.js'
import { themeContextKey } from '../Theme/context.js'
import { topNavHasDrawerItems } from '../TopNav/topNavDrawerItems.js'
import { topNavMobileContentKey } from '../TopNav/TopNavMobileContentContext.js'
import { deepActiveElement } from '../utils/flatTree.js'
import { appShellDrawerFocusKey } from './appShellDrawerFocus.js'
import { provideAppShellNesting, useAppShellMainId } from './useAppShellMainId.js'
import { useAppShellRail } from './useAppShellRail.js'
import { useHiddenRegionMotion } from './useHiddenRegionMotion.js'
import '../../styles/app-shell.css'

defineOptions({
  name: 'AstryxAppShell',
  inheritAttrs: false,
})

const props = withDefaults(defineProps<AppShellProps>(), {
  variant: 'elevated',
  height: 'fill',
  mobileNav: undefined,
  hiddenRegions: undefined,
})

const emit = defineEmits<AppShellEmits>()
defineSlots<AppShellSlots>()

const attrs = useAttrs()
const slots = useSlots()
const warn = createDevWarnings()
const messages = useComponentMessages({ layout: layoutMessages, nav: navMessages })
const root = useTemplateRef<HTMLDivElement>('root')
const topNavRegion = useTemplateRef<HTMLDivElement>('topNavRegion')
const mobileBar = useTemplateRef<HTMLDivElement>('mobileBar')
const { mainId } = useAppShellMainId()
provideAppShellNesting()
// AppShell 是布局的根：外层 Layout 传下来的区域、槽位和分隔线默认值到此为止。
provide(layoutAreaKey, computed(() => null))
provide(layoutSlotsKey, emptyLayoutSlots)
provide(layoutDividerKey, computed(() => undefined))
provide(layoutContainerKey, null)
const mobileNavId = `astryx-app-shell-${useId()}`
const uncontrolledOpen = defineModel<boolean>('mobileNavOpen', { default: false })

defineExpose({ element: root })

const theme = inject(themeContextKey, null)

const breakpoint = computed(() => (typeof props.mobileNav === 'object' ? props.mobileNav.breakpoint : undefined) ?? 'md')
/** 断点的像素宽度：主题改过宽度点就跟主题走，否则用标准值。`none` 没有断点。 */
const breakpointWidth = computed(() => {
  if (breakpoint.value === 'none')
    return null
  return theme?.value.theme.adaptations?.widthBreakpoints[breakpoint.value] ?? DEFAULT_WIDTH_BREAKPOINTS[breakpoint.value]
})
const query = computed(() => `(width < ${breakpointWidth.value ?? 0}px)`)

/** 正在接管服务端 HTML 时，先按服务端给的提示渲染，挂载后再换成读到的窗口宽度，不让内容重新渲染。 */
const isHydrating = getCurrentInstance()?.vnode.el != null
const serverIsMobile = computed(() => breakpointWidth.value != null && typeof props.mobileNav === 'object' && props.mobileNav.defaultIsMobile === true)
const measuredBelow = ref(false)
const hasReadWindow = ref(!isHydrating && typeof window !== 'undefined')
/** 脚本读到窗口之前为 false：服务端渲染出来的整条顶栏和侧栏可能正显示在手机上。 */
const windowRead = ref(false)
const isBelow = computed(() => hasReadWindow.value ? measuredBelow.value : serverIsMobile.value)
onMounted(() => {
  windowRead.value = true
  hasReadWindow.value = true
})

const requestedOpen = computed(() =>
  typeof props.mobileNav === 'object' && props.mobileNav.isOpen != null ? props.mobileNav.isOpen : uncontrolledOpen.value,
)

const hasTopNav = computed(() => slots.topNav != null)
const hasSideNav = computed(() => slots.sideNav != null)
const hasCustomDrawer = computed(() => slots.mobileNav != null)

watch(() => props.hiddenRegions, (regions) => {
  if (!isDevBuild() || !regions)
    return
  for (const region of regions) {
    if (region !== 'topNav' && region !== 'sideNav')
      warn('AppShell', `hiddenRegions ignores "${String(region)}": only 'topNav' and 'sideNav' can be hidden.`, `hiddenRegions.${String(region)}`)
  }
}, { immediate: true })

const isTopNavHidden = computed(() => hasTopNav.value && props.hiddenRegions?.includes('topNav') === true)
const isSideNavHidden = computed(() => hasSideNav.value && props.hiddenRegions?.includes('sideNav') === true)
const showsTopNav = computed(() => hasTopNav.value && !isTopNavHidden.value)
const showsSideNav = computed(() => hasSideNav.value && !isSideNavHidden.value)

// 隐藏区域时，手机抽屉排除隐藏项；若没有可显示内容，则关闭并禁用菜单按钮（不改写调用方的 open 状态）。
const drawerHasContent = computed(() =>
  !(isTopNavHidden.value || isSideNavHidden.value)
  || hasCustomDrawer.value
  || showsSideNav.value
  || (showsTopNav.value && topNavHasDrawerItems(slots.topNav?.())),
)

// 抽屉打开时若某区域变为隐藏，保持抽屉关闭直到应用再次主动打开；重新显示区域不会自动重开。
const isDrawerHeldShut = ref(false)
watch([isTopNavHidden, isSideNavHidden], ([topH, sideH], [prevTopH, prevSideH]) => {
  const newlyHidden = (topH && !prevTopH) || (sideH && !prevSideH)
  if (newlyHidden && requestedOpen.value)
    isDrawerHeldShut.value = true
})
watch([requestedOpen, drawerHasContent], ([reqOpen, hasContent]) => {
  if (!reqOpen)
    isDrawerHeldShut.value = false
  else if (!hasContent)
    isDrawerHeldShut.value = true
}, { immediate: true })

const open = computed({
  get: () => requestedOpen.value && drawerHasContent.value && !isDrawerHeldShut.value,
  set: (next: boolean) => {
    if (next)
      isDrawerHeldShut.value = false
    uncontrolledOpen.value = next
    emit('mobileNavOpenChange', next)
  },
})

const mobileShellActive = computed(() => props.mobileNav !== false && (hasTopNav.value || hasSideNav.value) && !hasCustomDrawer.value)
const mobileEnabled = computed(() => mobileShellActive.value && drawerHasContent.value)
/** 读到窗口之前，标准断点下的顶栏用 CSS 先把起始和中间内容在手机上藏起来，和读完窗口后的手机条一致。 */
const unreadBreakpoint = computed(() => {
  if (windowRead.value || !mobileEnabled.value || breakpoint.value === 'none' || breakpointWidth.value !== DEFAULT_WIDTH_BREAKPOINTS[breakpoint.value])
    return undefined
  return breakpoint.value
})
const hasAutoToggle = computed(() => (typeof props.mobileNav !== 'object' || props.mobileNav.hasToggle !== false) && !hasCustomDrawer.value)
const showSideInline = computed(() => hasSideNav.value && !(isBelow.value && mobileShellActive.value))
const elevate = computed(() => props.variant === 'elevated' && showsTopNav.value && showsSideNav.value && !(isBelow.value && mobileShellActive.value))
const showMobileBar = computed(() => isBelow.value && mobileShellActive.value && hasAutoToggle.value && hasSideNav.value && !hasTopNav.value)

provide(topNavMobileContentKey, computed(() => ({
  isOwnContentHidden: isTopNavHidden.value,
  isContentHidden: isSideNavHidden.value,
  isShellActive: isBelow.value && mobileShellActive.value,
})))

watch(query, (value, _previous, onCleanup) => {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function')
    return
  const media = window.matchMedia(value)
  const update = () => {
    measuredBelow.value = media.matches
  }
  update()
  media.addEventListener('change', update)
  onCleanup(() => media.removeEventListener('change', update))
}, { immediate: true })

const mobileState = reactive({
  get isMobile() {
    return isBelow.value
  },
  get isMobileNavOpen() {
    return open.value
  },
  mobileNavId,
  get isMobileNavEnabled() {
    return mobileEnabled.value
  },
  get hasAutoToggle() {
    return hasAutoToggle.value
  },
  get hasSideNav() {
    return hasSideNav.value
  },
  toggleMobileNav: () => {
    if (mobileEnabled.value)
      open.value = !open.value
  },
  openMobileNav: () => {
    if (mobileEnabled.value)
      open.value = true
  },
  closeMobileNav: () => {
    open.value = false
  },
})

provide(appShellMobileKey, mobileState)

const forwardedAttrs = computed(() => Object.fromEntries(
  Object.entries(attrs).filter(([key]) => key !== 'class' && key !== 'style'),
))
const rootClass = computed(() => ['astryx-app-shell', attrs.class])
const rootStyle = computed<StyleValue>(() => attrs.style as StyleValue)

/**
 * `height="fill"` 时主区域自己是页面的滚动容器。内容溢出期间，键盘必须够得到它，
 * 哪怕里面没有可聚焦的东西：它进入 Tab 顺序，Tab 进来时如果里面有链接或按钮就直接交给第一个。
 * 内容放得下、或者 `height="auto"` 时它仍是 `tabindex="-1"`，只给跳转链接用。
 */
const content = useTemplateRef<{ element: HTMLElement | null }>('content')
const isMainOverflowing = ref(false)
const isMainScrollRegion = computed(() => props.height === 'fill' && isMainOverflowing.value)
/** 跳转链接或脚本把焦点放上来时不画焦点环；只有 Tab 到主区域才画。 */
const isMainProgrammaticFocus = ref(false)

watch(
  [() => content.value?.element ?? null, () => props.height === 'fill'],
  ([main, isFill], _previous, onCleanup) => {
    isMainOverflowing.value = false
    if (main == null || !isFill)
      return
    onCleanup(observeMainOverflow(main, (overflows) => {
      isMainOverflowing.value = overflows
    }))
  },
  { flush: 'post', immediate: true },
)

watch(
  [() => content.value?.element ?? null, isMainScrollRegion],
  ([main, isRegion], _previous, onCleanup) => {
    if (main == null || !isRegion)
      return
    onCleanup(attachScrollKeyboardDelegation(main, main))
  },
  { flush: 'post', immediate: true },
)

// 内联侧栏收起、展开时，内容区跟着侧栏一起动（见 useAppShellRail）。
const rail = useTemplateRef<{ element: HTMLElement | null }>('rail')
const backdrop = useTemplateRef<HTMLElement>('backdrop')
provide(sideNavShellKey, useAppShellRail({
  root: computed(() => root.value),
  rail: computed(() => rail.value?.element ?? null),
  main: computed(() => content.value?.element ?? null),
  backdrop: computed(() => backdrop.value),
}))

provide(appShellDrawerFocusKey, {
  main: () => content.value?.element ?? null,
  isDrawerEmpty: () => !drawerHasContent.value,
})

useHiddenRegionMotion({
  root: computed(() => root.value),
  topNavRegion: computed(() => topNavRegion.value),
  mobileBar: computed(() => mobileBar.value),
  sideNav: computed(() => rail.value?.element ?? null),
  isTopNavHidden,
  isSideNavHidden,
})

// 焦点位于刚刚被隐藏的区域内时，把焦点交给主内容区。
function handFocusToMainIfInside(region: HTMLElement | null | undefined): void {
  const main = content.value?.element
  if (region == null || main == null)
    return
  const active = deepActiveElement(region.ownerDocument)
  if (active != null && region.contains(active))
    focusForLastInputTemporarily(main)
}

watch(isTopNavHidden, (hidden, prev) => {
  if (hidden && !prev)
    handFocusToMainIfInside(topNavRegion.value)
}, { flush: 'pre' })

watch(isSideNavHidden, (hidden, prev) => {
  if (hidden && !prev) {
    handFocusToMainIfInside(rail.value?.element)
    handFocusToMainIfInside(mobileBar.value)
  }
}, { flush: 'pre' })

/**
 * 只靠锚点跳转并不是每个浏览器都会移动焦点，所以跳过链接自己聚焦主区域（它有 tabindex=-1）。
 * 普通的激活不跟随 href：哈希路由会把新的哈希当成路由，离开当前页面。href 留给没有脚本的页面，
 * 带修饰键或非主键的点击照浏览器自己的意思处理。
 */
function focusMain(event: MouseEvent) {
  if (!isModifiedClick(event))
    event.preventDefault()
  const main = root.value?.ownerDocument.getElementById(mainId.value)
  if (main == null)
    return
  isMainProgrammaticFocus.value = true
  main.focus()
}

function onMainFocusOut(event: FocusEvent) {
  if (event.target === event.currentTarget)
    isMainProgrammaticFocus.value = false
}
</script>

<template>
  <div
    ref="root"
    v-bind="forwardedAttrs"
    :class="rootClass"
    :style="rootStyle"
    :data-variant="variant"
    :data-height="height"
    :data-mobile-unread="unreadBreakpoint"
  >
    <a class="astryx-app-shell__skip" :href="`#${mainId}`" @click="focusMain">
      {{ messages.layout.skipToContent }}
    </a>
    <Layout :height="height" :padding="0">
      <template v-if="hasTopNav || slots.banner || showMobileBar" #header>
        <div
          v-if="hasTopNav || slots.banner"
          class="astryx-app-shell__header"
          :role="showsTopNav || slots.banner ? 'banner' : undefined"
          :data-variant="variant"
        >
          <LayoutHeader :padding="0" :has-divider="variant === 'section' && showsTopNav">
            <div v-if="slots.banner" class="astryx-app-shell__banner">
              <slot name="banner" />
            </div>
            <div
              v-if="hasTopNav"
              ref="topNavRegion"
              class="astryx-app-shell__top-nav-region"
              :data-hidden="isTopNavHidden || undefined"
              :inert="isTopNavHidden || undefined"
            >
              <slot name="topNav" />
            </div>
          </LayoutHeader>
        </div>
        <div
          v-if="showMobileBar"
          ref="mobileBar"
          class="astryx-app-shell__mobile-bar"
          :role="isSideNavHidden ? undefined : 'banner'"
          :data-variant="variant"
          :data-hidden="isSideNavHidden || undefined"
          :inert="isSideNavHidden || undefined"
        >
          <nav class="astryx-app-shell__mobile-nav" :aria-label="messages.layout.mobileNavigation">
            <SideNavRenderMode mode="topbar">
              <slot name="sideNav" />
            </SideNavRenderMode>
            <MobileNavToggle :label="messages.nav.openNavigation" :is-open="open" :controls="mobileNavId" @update:is-open="open = $event" />
          </nav>
        </div>
      </template>
      <template v-if="showSideInline" #start>
        <LayoutPanel
          ref="rail"
          class="astryx-app-shell__sidenav"
          :padding="0"
          :has-divider="variant === 'section' && !isSideNavHidden"
          :is-scrollable="height === 'fill'"
          :data-variant="variant"
          :data-hidden="isSideNavHidden || undefined"
        >
          <div class="astryx-app-shell__sidenav-content" :inert="isSideNavHidden || undefined">
            <slot name="sideNav" />
          </div>
        </LayoutPanel>
      </template>
      <div class="astryx-app-shell__main" :data-elevated="elevate || undefined">
        <div v-if="elevate" ref="backdrop" class="astryx-app-shell__backdrop" />
        <LayoutContent
          :id="mainId"
          ref="content"
          class="astryx-app-shell__content"
          role="main"
          :tabindex="isMainScrollRegion ? 0 : -1"
          :data-scroll-region="isMainScrollRegion || undefined"
          :data-programmatic-focus="isMainProgrammaticFocus || undefined"
          :padding="contentPadding ?? 0"
          :is-scrollable="height === 'fill'"
          :data-variant="variant"
          :data-corner="elevate || undefined"
          @focusout="onMainFocusOut"
        >
          <slot />
        </LayoutContent>
      </div>
    </Layout>
    <slot v-if="hasCustomDrawer" name="mobileNav" />
    <MobileNavDrawer
      v-else-if="isBelow && mobileShellActive"
      :id="mobileNavId"
      v-model:is-open="open"
      :label="messages.layout.mobileNavigation"
    >
      <div
        :id="`${mobileNavId}-items`"
        :class="{ 'astryx-app-shell__drawer-content--hidden': isTopNavHidden }"
        :inert="isTopNavHidden || undefined"
      />
      <div
        class="astryx-app-shell__drawer-content"
        :class="{ 'astryx-app-shell__drawer-content--hidden': isSideNavHidden }"
        :inert="isSideNavHidden || undefined"
      >
        <SideNavRenderMode mode="drawer-content">
          <slot name="sideNav" />
        </SideNavRenderMode>
      </div>
    </MobileNavDrawer>
  </div>
</template>
